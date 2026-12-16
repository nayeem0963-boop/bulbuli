import { COMMAND_PRACTICE, checkCommandAnswer } from '../src/courses/git/practice/commands.js'
import {
  createSimulatorState,
  runSimulatedCommand,
} from '../src/courses/git/practice/terminal.js'

const CHALLENGE_SECONDS = 45

export function mountPracticeView(root, onBack) {
  const title = root.querySelector('#practice-title')
  const description = root.querySelector('#practice-description')
  const content = root.querySelector('#practice-content')
  const backButton = root.querySelector('#practice-back')
  let commandTimer = null
  let simulator = null
  let scenario = 'starter'
  let commandRun = null

  function stopCommandTimer() {
    clearInterval(commandTimer)
    commandTimer = null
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
    const prompt = COMMAND_PRACTICE[commandRun.index]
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
          <span class="practice-muted">Command ${commandRun.index + 1} of ${COMMAND_PRACTICE.length} · ${prompt.skill}</span>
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
      feedback.className = 'practice-feedback is-wrong'
      feedback.textContent = 'Not quite. Use the hint, check the command name and path, then try again.'
      content.querySelector('#command-hint').textContent = `Hint: ${prompt.hint}`
      content.querySelector('#command-input').focus()
    })
    startCommandTimer()
    content.querySelector('#command-input').focus()
  }

  function resetCommandRun(timed = false) {
    stopCommandTimer()
    commandRun = { index: 0, timed, secondsLeft: CHALLENGE_SECONDS, score: 0, completed: 0, locked: false, correct: false }
    renderCommandQuestion()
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

  function open(mode) {
    stopCommandTimer()
    if (mode === 'command') {
      title.textContent = 'Command Practice'
      description.textContent = 'Recall Git commands from memory. Learning mode is untimed; Challenge mode adds a short timer.'
      resetCommandRun(false)
      return
    }
    if (mode === 'terminal') {
      title.textContent = 'Terminal Simulator'
      description.textContent = 'Practice against deterministic fictional repository state. All output is labeled simulated.'
      renderTerminal()
    }
  }

  content.addEventListener('click', (event) => {
    const target = event.target.closest('button')
    if (!target) return
    if (target.dataset.commandMode) {
      resetCommandRun(target.dataset.commandMode === 'challenge')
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
      resetCommandRun(commandRun.timed)
      return
    }
    if (target.dataset.practiceAction === 'back') onBack()
  })

  backButton.addEventListener('click', onBack)

  return {
    open,
    back() {
      stopCommandTimer()
      onBack()
    },
  }
}
