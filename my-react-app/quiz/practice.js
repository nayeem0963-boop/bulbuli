import { COMMAND_PRACTICE, checkCommandAnswer } from '../src/courses/git/practice/commands.js'
import {
  createSimulatorState,
  runSimulatedCommand,
} from '../src/courses/git/practice/terminal.js'

const CHALLENGE_SECONDS = 45
const DECISION_SECONDS = 60
const DECISION_MODES = {
  repair: {
    title: 'Error Repair',
    description: 'Diagnose realistic development problems before choosing a correction. Facts and possible causes are kept separate.',
    itemLabel: 'troubleshooting cases',
    loadItems: async () => (await import('../src/courses/git/practice/troubleshooting.js')).TROUBLESHOOTING_CASES,
  },
  workflow: {
    title: 'Workflow Challenge',
    description: 'Practice safe, ordered steps for common independent-developer workflows.',
    itemLabel: 'workflow challenges',
    loadItems: async () => (await import('../src/courses/git/practice/workflows.js')).WORKFLOW_CHALLENGES,
  },
  mission: {
    title: 'Developer Missions',
    description: 'Work through resettable fictional project scenarios. Every choice and repository state is simulated.',
    itemLabel: 'developer missions',
    loadItems: async () => (await import('../src/courses/git/practice/missions.js')).DEVELOPER_MISSIONS,
  },
}

export function mountPracticeView(root, onBack, {
  onCommandAttempt = () => {},
  getCommandOrder = () => [],
} = {}) {
  const title = root.querySelector('#practice-title')
  const description = root.querySelector('#practice-description')
  const content = root.querySelector('#practice-content')
  const backButton = root.querySelector('#practice-back')
  let commandTimer = null
  let simulator = null
  let scenario = 'starter'
  let commandRun = null
  let handbookLoadId = 0
  let decisionRun = null
  let decisionTimer = null
  let decisionMode = null
  let decisionTimed = false
  let decisionLoadId = 0
  const decisionItemSets = Object.create(null)

  function stopCommandTimer() {
    clearInterval(commandTimer)
    commandTimer = null
  }

  function stopDecisionTimer() {
    clearInterval(decisionTimer)
    decisionTimer = null
  }

  function escapeText(text) {
    return String(text).replace(/[&<>"']/g, (character) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    })[character])
  }

  function writeTerminalLine(text, kind = 'output', classification = 'Read-only inspection') {
    const output = content.querySelector('#terminal-output')
    if (!output) return
    for (const lineText of String(text).split('\n')) {
      const line = document.createElement('div')
      line.className = kind === 'command'
        ? 'terminal-line-command'
        : kind === 'error'
          ? 'terminal-line-error'
          : 'terminal-line-output'
      line.textContent = kind === 'command'
        ? `[SIMULATED INPUT] > ${lineText}`
        : `[SIMULATED · ${classification}] ${lineText}`
      output.appendChild(line)
    }
    while (output.childElementCount > 120) output.firstElementChild.remove()
    output.scrollTop = output.scrollHeight
  }

  function updateCommandTimer() {
    const timer = content.querySelector('#command-timer')
    if (timer && commandRun?.timed) timer.textContent = `${commandRun.secondsLeft}s left`
  }

  function showCommandDetails(prompt) {
    const details = content.querySelector('#command-details')
    details.hidden = false
    content.querySelector('#accepted-command').textContent = prompt.accepted.join('  OR  ')
    content.querySelector('#command-explanation').textContent = prompt.explanation
    content.querySelector('#command-prerequisites').textContent = prompt.prerequisites
    content.querySelector('#command-consequence').textContent = prompt.consequence
    content.querySelector('#command-classification').textContent = prompt.classification
    content.querySelector('#command-next').hidden = false
    content.querySelector('#command-form').querySelector('button').disabled = true
  }

  function finishCommandQuestion(correct, message) {
    if (!commandRun || commandRun.locked) return
    commandRun.locked = true
    commandRun.correct = correct
    commandRun.completed += 1
    if (correct) commandRun.score += 1
    onCommandAttempt(commandRun.items[commandRun.index], correct)
    stopCommandTimer()
    const feedback = content.querySelector('#command-feedback')
    feedback.className = `practice-feedback ${correct ? 'is-correct' : 'is-wrong'}`
    feedback.textContent = message
    content.querySelector('#command-hint').hidden = false
    showCommandDetails(COMMAND_PRACTICE[commandRun.index])
  }

  function startCommandTimer() {
    stopCommandTimer()
    if (!commandRun.timed) return
    commandRun.secondsLeft = CHALLENGE_SECONDS
    updateCommandTimer()
    commandTimer = setInterval(() => {
      commandRun.secondsLeft -= 1
      updateCommandTimer()
      if (commandRun.secondsLeft <= 0) finishCommandQuestion(false, 'Time is up. Read the explanation, then continue.')
    }, 1000)
  }

  function renderCommandQuestion() {
    const prompt = commandRun.items[commandRun.index]
    if (!prompt) {
      content.innerHTML = `
        <section class="practice-card practice-completion" aria-live="polite">
          <h2>Command practice complete</h2>
          <p>You solved ${commandRun.score} of ${commandRun.completed} commands in this run.</p>
          <div class="practice-toolbar practice-spaced">
            <button class="btn btn-primary" type="button" data-practice-action="restart-commands">Practice again</button>
            <button class="btn btn-secondary" type="button" data-practice-action="back">Course roadmap</button>
          </div>
        </section>`
      return
    }
    content.innerHTML = `
      <section class="practice-card" aria-labelledby="command-prompt">
        <div class="practice-toolbar">
          <span class="practice-muted">Command ${commandRun.index + 1} of ${commandRun.items.length} · ${prompt.skill}</span>
          <button class="btn btn-small ${commandRun.timed ? 'btn-secondary' : 'btn-primary'}" type="button" data-command-mode="learning" aria-pressed="${!commandRun.timed}">Learning · untimed</button>
          <button class="btn btn-small ${commandRun.timed ? 'btn-primary' : 'btn-secondary'}" type="button" data-command-mode="challenge" aria-pressed="${commandRun.timed}">Challenge · timed</button>
          <span id="command-timer" class="practice-timer" aria-live="off"></span>
        </div>
        <h2 id="command-prompt" class="practice-spaced">${prompt.prompt}</h2>
        <p class="practice-muted">Type one complete command from memory. It will be checked against explicitly supported forms; it will never run.</p>
        <form class="practice-command-form" id="command-form">
          <label class="sr-only" for="command-input">Your command</label>
          <input id="command-input" name="command" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Type a command…" required />
          <button class="btn btn-primary" type="submit">Check command</button>
        </form>
        <p class="practice-feedback" id="command-feedback" role="status" aria-live="polite"></p>
        <p class="practice-muted" id="command-hint" ${commandRun.timed ? 'hidden' : ''}>Hint: ${prompt.hint}</p>
        <div class="practice-details" id="command-details" hidden>
          <p><strong>Accepted form:</strong> <code id="accepted-command"></code></p>
          <p><strong>Why it works:</strong> <span id="command-explanation"></span></p>
          <p><strong>Prerequisites:</strong> <span id="command-prerequisites"></span></p>
          <p><strong>Consequence:</strong> <span id="command-consequence"></span></p>
          <p><strong>Classification:</strong> <span id="command-classification"></span></p>
        </div>
        <div class="practice-toolbar practice-spaced">
          <button class="btn btn-secondary" id="command-next" type="button" data-practice-action="next-command" hidden>Next command</button>
        </div>
      </section>`
    content.querySelector('#command-form').addEventListener('submit', (event) => {
      event.preventDefault()
      if (commandRun.locked) return
      const answer = content.querySelector('#command-input').value
      const result = checkCommandAnswer(prompt, answer)
      const feedback = content.querySelector('#command-feedback')
      if (result.correct) {
        finishCommandQuestion(true, 'Correct. Review the prerequisites and consequence before continuing.')
        return
      }
      if (commandRun.timed) {
        finishCommandQuestion(false, 'Not accepted. Compare your command with the exact supported form.')
        return
      }
      onCommandAttempt(prompt, false)
      feedback.className = 'practice-feedback is-wrong'
      feedback.textContent = 'Not quite. Use the hint, check the command name and path, then try again.'
      content.querySelector('#command-hint').textContent = `Hint: ${prompt.hint}`
      content.querySelector('#command-input').focus()
    })
    startCommandTimer()
    content.querySelector('#command-input').focus()
  }

  function resetCommandRun(timed = false, orderedIds = null) {
    stopCommandTimer()
    const order = orderedIds ?? COMMAND_PRACTICE.map((prompt) => prompt.id)
    const promptsById = new Map(COMMAND_PRACTICE.map((prompt) => [prompt.id, prompt]))
    const items = [...new Set(order)].map((id) => promptsById.get(id)).filter(Boolean)
    for (const prompt of COMMAND_PRACTICE) {
      if (!items.includes(prompt)) items.push(prompt)
    }
    commandRun = {
      items,
      orderedIds: items.map((prompt) => prompt.id),
      index: 0,
      timed,
      secondsLeft: CHALLENGE_SECONDS,
      score: 0,
      completed: 0,
      locked: false,
      correct: false,
    }
    renderCommandQuestion()
  }

  function renderHandbook(items) {
    content.innerHTML = `
      <section class="practice-card" aria-labelledby="handbook-heading">
        <h2 id="handbook-heading">Searchable Command Handbook</h2>
        <p class="practice-muted">Commands are reference examples, not executed here. Confirm your shell, repository, branch, and working tree before changing anything.</p>
        <div class="handbook-filters">
          <label for="handbook-search">Search commands</label>
          <input id="handbook-search" type="search" autocomplete="off" placeholder="Try “PowerShell”, “push”, or “staged”" />
          <label for="handbook-classification">Safety category</label>
          <select id="handbook-classification">
            <option value="">All categories</option>
          </select>
        </div>
        <p class="practice-muted" id="handbook-count" role="status" aria-live="polite"></p>
        <div class="handbook-list" id="handbook-results"></div>
      </section>`

    const search = content.querySelector('#handbook-search')
    const classification = content.querySelector('#handbook-classification')
    const results = content.querySelector('#handbook-results')
    const count = content.querySelector('#handbook-count')
    const categories = [...new Set(items.map((item) => item.classification))]
    categories.forEach((category) => {
      const option = document.createElement('option')
      option.value = category
      option.textContent = category
      classification.appendChild(option)
    })

    function updateResults() {
      const query = search.value.trim().toLocaleLowerCase()
      const category = classification.value
      const filtered = items.filter((item) => {
        const searchable = [
          item.command, item.platform, item.classification, item.explanation,
          item.prerequisites, item.consequence, item.safety,
        ].join(' ').toLocaleLowerCase()
        return (!query || searchable.includes(query))
          && (!category || item.classification === category)
      })
      count.textContent = `${filtered.length} of ${items.length} commands`
      results.replaceChildren()
      filtered.forEach((item) => {
        const card = document.createElement('article')
        card.className = 'handbook-entry'
        const heading = document.createElement('h3')
        heading.textContent = item.command
        const platform = document.createElement('p')
        platform.className = 'practice-muted'
        platform.textContent = item.platform
        const safetyLabel = document.createElement('p')
        safetyLabel.className = 'handbook-classification'
        safetyLabel.textContent = item.classification
        card.append(heading, platform, safetyLabel)
        for (const [label, value] of [
          ['Why it works', item.explanation],
          ['Prerequisites', item.prerequisites],
          ['Consequence', item.consequence],
          ['Safety note', item.safety],
        ]) {
          const detail = document.createElement('p')
          const strong = document.createElement('strong')
          strong.textContent = `${label}: `
          detail.append(strong, document.createTextNode(value))
          card.appendChild(detail)
        }
        results.appendChild(card)
      })
      if (!filtered.length) {
        const empty = document.createElement('p')
        empty.className = 'practice-muted'
        empty.textContent = 'No commands match. Try a different word or safety category.'
        results.appendChild(empty)
      }
    }
    search.addEventListener('input', updateResults)
    classification.addEventListener('change', updateResults)
    updateResults()
    search.focus()
  }

  async function openHandbook() {
    const loadId = ++handbookLoadId
    title.textContent = 'Command Handbook'
    description.textContent = 'Search practical Git and terminal commands, with shell differences and safety guidance.'
    content.innerHTML = '<p class="practice-muted" role="status">Loading the command handbook…</p>'
    try {
      const { COMMAND_HANDBOOK } = await import('../src/courses/git/practice/handbook.js')
      if (loadId !== handbookLoadId) return
      renderHandbook(COMMAND_HANDBOOK)
    } catch (error) {
      if (loadId !== handbookLoadId) return
      console.error('Could not load the Pro Coder command handbook:', error)
      content.innerHTML = '<p class="practice-load-status" role="alert">The command handbook could not load. Return to the course roadmap and try again.</p>'
    }
  }

  function renderTerminal() {
    simulator = createSimulatorState(scenario)
    content.innerHTML = `
      <section class="practice-card" aria-labelledby="terminal-heading">
        <div class="practice-toolbar">
          <span class="simulated-label">SIMULATION ONLY</span>
          <span class="practice-muted" id="terminal-scenario-label"></span>
        </div>
        <h2 id="terminal-heading" class="practice-spaced">Simulated Git terminal</h2>
        <p class="practice-muted">This controlled simulator never starts a shell, reads your files, contacts a repository, or changes a project. Only supported commands affect this resettable fictional repository.</p>
        <div class="terminal-scenarios" role="group" aria-label="Reset simulator exercise">
          <button class="btn btn-small btn-secondary" type="button" data-scenario="starter">Reset: starter repo</button>
          <button class="btn btn-small btn-secondary" type="button" data-scenario="preview">Reset: remote preview</button>
          <button class="btn btn-small btn-secondary" type="button" data-scenario="conflict">Reset: merge conflict</button>
        </div>
        <div class="terminal-output" id="terminal-output" role="log" aria-label="Simulated terminal output" aria-live="polite" aria-relevant="additions"></div>
        <div class="terminal-scenarios" role="group" aria-label="Insert a common inspection command">
          <button class="btn btn-small btn-secondary" type="button" data-prefill="git status">git status</button>
          <button class="btn btn-small btn-secondary" type="button" data-prefill="git diff">git diff</button>
          <button class="btn btn-small btn-secondary" type="button" data-prefill="git log --oneline">git log --oneline</button>
          <button class="btn btn-small btn-secondary" type="button" data-prefill="git branch">git branch</button>
        </div>
        <form class="practice-command-form terminal-command-form" id="terminal-form">
          <label class="sr-only" for="terminal-input">Simulated terminal command</label>
          <input id="terminal-input" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Try git status" />
          <button class="btn btn-primary" type="submit">Run simulation</button>
        </form>
        <p class="practice-muted practice-spaced-small">Type one command at a time. Shell operators, scripts, pipes, redirection, and arbitrary commands are rejected.</p>
      </section>`
    const scenarioName = {
      starter: 'Starter repository with staged/unstaged work, ignored files, and a branch ahead of origin.',
      preview: 'The remote preview branch exists but has not been fetched locally.',
      conflict: 'Two branches changed the same file and need a simulated merge resolution.',
    }[scenario]
    content.querySelector('#terminal-scenario-label').textContent = scenarioName
    writeTerminalLine('A fictional Flower App repository is ready. Try git status first.')
    writeTerminalLine('Every command and output here is simulated; no system command is executed.')
    content.querySelector('#terminal-form').addEventListener('submit', (event) => {
      event.preventDefault()
      const input = content.querySelector('#terminal-input')
      const command = input.value.trim()
      if (!command) return
      writeTerminalLine(command, 'command')
      const result = runSimulatedCommand(simulator, command)
      writeTerminalLine(result.output, result.ok ? 'output' : 'error', result.classification)
      input.value = ''
      input.focus()
    })
    content.querySelector('#terminal-input').focus()
  }

  function appendTextBlock(container, label, text) {
    const paragraph = document.createElement('p')
    const strong = document.createElement('strong')
    strong.textContent = `${label}: `
    paragraph.append(strong, document.createTextNode(text))
    container.appendChild(paragraph)
  }

  function appendBulletList(container, label, entries) {
    const heading = document.createElement('p')
    const strong = document.createElement('strong')
    strong.textContent = label
    heading.appendChild(strong)
    container.appendChild(heading)
    const list = document.createElement('ul')
    for (const entry of entries) {
      const item = document.createElement('li')
      item.textContent = entry
      list.appendChild(item)
    }
    container.appendChild(list)
  }

  function renderDecisionCatalog(mode) {
    stopDecisionTimer()
    decisionRun = null
    decisionMode = mode
    const config = DECISION_MODES[mode]
    const items = decisionItemSets[mode] ?? []
    content.innerHTML = `
      <section class="practice-card" aria-labelledby="decision-catalog-heading">
        <div class="practice-toolbar">
          <span class="practice-muted">Practice timing</span>
          <button class="btn btn-small ${decisionTimed ? 'btn-secondary' : 'btn-primary'}" type="button" data-decision-mode="learning" aria-pressed="${!decisionTimed}">Learning · untimed</button>
          <button class="btn btn-small ${decisionTimed ? 'btn-primary' : 'btn-secondary'}" type="button" data-decision-mode="challenge" aria-pressed="${decisionTimed}">Challenge · timed</button>
        </div>
        <h2 id="decision-catalog-heading" class="practice-spaced" tabindex="-1">${escapeText(config.title)} scenarios</h2>
        <p class="practice-muted">${escapeText(items.length)} ${escapeText(config.itemLabel)}. Choose one to begin; each run can be reset.</p>
        <div class="practice-mode-grid decision-catalog" id="decision-catalog"></div>
      </section>`
    const catalog = content.querySelector('#decision-catalog')
    for (const item of items) {
      const button = document.createElement('button')
      button.type = 'button'
      button.className = 'practice-mode-card'
      button.dataset.decisionItem = item.id
      const titleText = document.createElement('strong')
      titleText.textContent = item.title
      const summaryText = document.createElement('span')
      summaryText.textContent = mode === 'repair'
        ? item.symptom
        : mode === 'mission'
          ? `${item.repository} · ${item.objective}`
          : item.objective
      button.append(titleText, summaryText)
      catalog.appendChild(button)
    }
    content.querySelector('#decision-catalog-heading').focus()
  }

  function renderDecisionBackground(item, run) {
    const background = content.querySelector('#decision-background')
    if (run.mode === 'repair') {
      appendTextBlock(background, 'Symptom', item.symptom)
      appendBulletList(background, 'Confirmed facts', item.facts)
      appendBulletList(background, 'Possible causes to verify', item.possibleCauses)
      return
    }
    if (run.mode === 'workflow') {
      appendTextBlock(background, 'Starting state', item.startingState)
      appendTextBlock(background, 'Objective', item.objective)
      appendTextBlock(background, 'Success criteria', item.successCriteria)
      return
    }
    const state = item.initialState
    appendTextBlock(background, 'Fictional repository', item.repository)
    appendTextBlock(background, 'Starting branch', state.branch)
    appendTextBlock(background, 'Starting worktree', state.workingTree)
    appendTextBlock(background, 'Remote state', state.remote)
    appendBulletList(background, 'Relevant files', state.files)
    appendTextBlock(background, 'Objective', item.objective)
    appendTextBlock(background, 'Current simulated checkpoint', run.stateDescription)
    appendTextBlock(background, 'Success criteria', item.successCriteria)
  }

  function updateDecisionTimer() {
    const timer = content.querySelector('#decision-timer')
    if (timer && decisionRun?.timed) timer.textContent = `${decisionRun.secondsLeft}s left`
  }

  function revealBestDecision(step) {
    const explanation = content.querySelector('#decision-explanation')
    explanation.hidden = false
    explanation.textContent = `Best response: ${step.options.find((option) => option.correct).text}`
  }

  function lockDecisionStep(message, correct) {
    if (!decisionRun || decisionRun.locked) return
    decisionRun.locked = true
    stopDecisionTimer()
    const feedback = content.querySelector('#decision-feedback')
    feedback.className = `practice-feedback ${correct ? 'is-correct' : 'is-wrong'}`
    feedback.textContent = message
    revealBestDecision(decisionRun.item.checkpoints[decisionRun.stepIndex])
    const next = content.querySelector('#decision-next')
    next.hidden = false
    next.textContent = decisionRun.stepIndex === decisionRun.item.checkpoints.length - 1
      ? 'View completion summary'
      : 'Next checkpoint'
    for (const button of content.querySelectorAll('[data-decision-option]')) button.disabled = true
    next.focus()
  }

  function startDecisionTimer() {
    stopDecisionTimer()
    if (!decisionRun?.timed) return
    decisionRun.secondsLeft = DECISION_SECONDS
    updateDecisionTimer()
    decisionTimer = setInterval(() => {
      if (document.hidden) return
      decisionRun.secondsLeft -= 1
      updateDecisionTimer()
      if (decisionRun.secondsLeft <= 0) {
        lockDecisionStep('Time is up. Review the safe response before continuing.', false)
      }
    }, 1000)
  }

  function renderDecisionCompletion() {
    stopDecisionTimer()
    const { item, mode, score } = decisionRun
    const passed = score === item.checkpoints.length
    const heading = mode === 'mission'
      ? passed ? 'Mission complete' : 'Mission challenge complete'
      : mode === 'workflow'
        ? 'Workflow challenge complete'
        : 'Troubleshooting case complete'
    content.innerHTML = `
      <section class="practice-card practice-completion" aria-live="polite">
        <span class="simulated-label">SIMULATED PRACTICE</span>
        <h2 class="practice-spaced" tabindex="-1">${escapeText(heading)}</h2>
        <p>You selected the safest response on ${score} of ${item.checkpoints.length} checkpoints.</p>
        <p class="practice-spaced-small">${escapeText(mode === 'mission' || mode === 'workflow' ? item.successCriteria : 'Use the confirmed facts to guide diagnosis before making a correction.')}</p>
        <p class="practice-muted practice-spaced-small">${escapeText(item.summary)}</p>
        <div class="practice-toolbar practice-spaced">
          <button class="btn btn-primary" type="button" data-decision-action="reset">Reset and try again</button>
          <button class="btn btn-secondary" type="button" data-decision-action="catalog">Choose another</button>
          <button class="btn btn-secondary" type="button" data-practice-action="back">Course roadmap</button>
        </div>
      </section>`
    content.querySelector('h2').focus()
  }

  function renderDecisionStep() {
    const { item, stepIndex, timed } = decisionRun
    const step = item.checkpoints[stepIndex]
    if (!step) {
      renderDecisionCompletion()
      return
    }
    content.innerHTML = `
      <section class="practice-card" aria-labelledby="decision-heading">
        <div class="practice-toolbar">
          <span class="practice-muted" id="decision-progress"></span>
          <button class="btn btn-small ${timed ? 'btn-secondary' : 'btn-primary'}" type="button" data-decision-mode="learning" aria-pressed="${!timed}">Learning · untimed</button>
          <button class="btn btn-small ${timed ? 'btn-primary' : 'btn-secondary'}" type="button" data-decision-mode="challenge" aria-pressed="${timed}">Challenge · ${DECISION_SECONDS}s per checkpoint</button>
          <span class="practice-timer" id="decision-timer" aria-live="off"></span>
        </div>
        <h2 class="practice-spaced" id="decision-heading" tabindex="-1"></h2>
        <div class="practice-details" id="decision-background"></div>
        <p class="practice-spaced" id="decision-question"></p>
        <div class="decision-options" id="decision-options" role="group" aria-label="Choose the safest next action"></div>
        <div class="practice-toolbar practice-spaced-small">
          <button class="btn btn-small btn-secondary" type="button" data-decision-action="hint">Show hint</button>
          <button class="btn btn-small btn-secondary" type="button" data-decision-action="reset">Reset this exercise</button>
          <button class="btn btn-small btn-secondary" type="button" data-decision-action="catalog">Choose another</button>
        </div>
        <p class="practice-muted practice-spaced-small" id="decision-hint" hidden></p>
        <p class="practice-feedback" id="decision-feedback" role="status" aria-live="polite"></p>
        <div class="practice-details" id="decision-explanation" hidden></div>
        <div class="practice-toolbar practice-spaced">
          <button class="btn btn-primary" type="button" id="decision-next" data-decision-action="next" hidden></button>
        </div>
      </section>`
    content.querySelector('#decision-progress').textContent =
      `${item.title} · Checkpoint ${stepIndex + 1} of ${item.checkpoints.length}`
    content.querySelector('#decision-heading').textContent = step.title ?? `Checkpoint ${stepIndex + 1}`
    content.querySelector('#decision-question').textContent = step.question
    content.querySelector('#decision-hint').textContent = `Hint: ${step.hint}`
    renderDecisionBackground(item, decisionRun)
    const options = content.querySelector('#decision-options')
    for (const [index, option] of step.options.entries()) {
      const button = document.createElement('button')
      button.type = 'button'
      button.className = 'decision-option'
      button.dataset.decisionOption = String(index)
      const text = document.createElement('span')
      text.textContent = option.text
      button.appendChild(text)
      options.appendChild(button)
    }
    content.querySelector('#decision-heading').focus()
    startDecisionTimer()
  }

  function startDecisionRun(mode, itemId, timed = decisionTimed) {
    stopDecisionTimer()
    const item = decisionItemSets[mode]?.find((entry) => entry.id === itemId)
    if (!item) throw new Error(`Unknown ${mode} exercise: ${itemId}`)
    decisionTimed = timed
    decisionRun = {
      mode,
      item,
      stepIndex: 0,
      score: 0,
      timed,
      secondsLeft: DECISION_SECONDS,
      locked: false,
      stateDescription: mode === 'mission'
        ? `Starting state: ${item.initialState.branch}; ${item.initialState.workingTree}`
        : '',
    }
    renderDecisionStep()
  }

  async function openDecisionMode(mode, loadId) {
    stopCommandTimer()
    decisionMode = mode
    decisionTimed = false
    const config = DECISION_MODES[mode]
    title.textContent = config.title
    description.textContent = config.description
    content.innerHTML = '<p class="practice-muted" role="status">Loading practice scenarios…</p>'
    try {
      decisionItemSets[mode] = await config.loadItems()
      if (loadId !== decisionLoadId || decisionMode !== mode) return
      renderDecisionCatalog(mode)
    } catch (error) {
      if (loadId !== decisionLoadId || decisionMode !== mode) return
      console.error(`Could not load ${config.title} scenarios:`, error)
      content.innerHTML = '<p class="practice-load-status" role="alert">These scenarios could not load. Return to the course roadmap and try again.</p>'
    }
  }

  function open(mode, options = {}) {
    decisionLoadId += 1
    handbookLoadId += 1
    stopCommandTimer()
    stopDecisionTimer()
    decisionRun = null
    if (DECISION_MODES[mode]) {
      openDecisionMode(mode, decisionLoadId)
      return
    }
    if (mode === 'command') {
      title.textContent = 'Command Practice'
      description.textContent = 'Recall Git commands from memory. Learning mode is untimed; Challenge mode adds a short timer.'
      resetCommandRun(false, options.prioritize ? getCommandOrder() : null)
      return
    }
    if (mode === 'terminal') {
      title.textContent = 'Terminal Simulator'
      description.textContent = 'Practice against deterministic fictional repository state. All output is labeled simulated.'
      renderTerminal()
      return
    }
    if (mode === 'handbook') openHandbook()
  }

  function leavePractice() {
    decisionLoadId += 1
    handbookLoadId += 1
    stopCommandTimer()
    stopDecisionTimer()
    onBack()
  }

  content.addEventListener('click', (event) => {
    const target = event.target.closest('button')
    if (!target) return
    if (target.dataset.decisionMode) {
      if (decisionRun) {
        startDecisionRun(decisionMode, decisionRun.item.id, target.dataset.decisionMode === 'challenge')
      } else {
        decisionTimed = target.dataset.decisionMode === 'challenge'
        renderDecisionCatalog(decisionMode)
      }
      return
    }
    if (target.dataset.decisionItem) {
      startDecisionRun(decisionMode, target.dataset.decisionItem)
      return
    }
    if (target.dataset.decisionOption !== undefined) {
      if (!decisionRun || decisionRun.locked) return
      const step = decisionRun.item.checkpoints[decisionRun.stepIndex]
      const option = step.options[Number(target.dataset.decisionOption)]
      if (!option) return
      if (option.correct) {
        decisionRun.score += 1
        if (decisionRun.mode === 'mission') decisionRun.stateDescription = step.after
        lockDecisionStep(option.feedback, true)
      } else if (decisionRun.timed) {
        lockDecisionStep(option.feedback, false)
      } else {
        const feedback = content.querySelector('#decision-feedback')
        feedback.className = 'practice-feedback is-wrong'
        feedback.textContent = `${option.feedback} Try another response or open the hint.`
      }
      return
    }
    if (target.dataset.decisionAction === 'hint') {
      const hint = content.querySelector('#decision-hint')
      hint.hidden = !hint.hidden
      target.textContent = hint.hidden ? 'Show hint' : 'Hide hint'
      return
    }
    if (target.dataset.decisionAction === 'reset') {
      startDecisionRun(decisionMode, decisionRun.item.id, decisionTimed)
      return
    }
    if (target.dataset.decisionAction === 'catalog') {
      renderDecisionCatalog(decisionMode)
      return
    }
    if (target.dataset.decisionAction === 'next') {
      decisionRun.stepIndex += 1
      decisionRun.locked = false
      renderDecisionStep()
      return
    }
    if (target.dataset.commandMode) {
      resetCommandRun(target.dataset.commandMode === 'challenge', commandRun.orderedIds)
      return
    }
    if (target.dataset.scenario) {
      scenario = target.dataset.scenario
      renderTerminal()
      return
    }
    if (target.dataset.prefill) {
      const input = content.querySelector('#terminal-input')
      input.value = target.dataset.prefill
      input.focus()
      return
    }
    if (target.dataset.practiceAction === 'next-command') {
      commandRun.index += 1
      commandRun.locked = false
      renderCommandQuestion()
      return
    }
    if (target.dataset.practiceAction === 'restart-commands') {
      resetCommandRun(commandRun.timed, commandRun.orderedIds)
      return
    }
    if (target.dataset.practiceAction === 'back') leavePractice()
  })

  backButton.addEventListener('click', leavePractice)

  return {
    open,
    back: leavePractice,
  }
}
