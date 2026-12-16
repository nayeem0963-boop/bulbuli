// Pro Coder: the Git course (curriculum + question bank). Played by the quiz engine in quiz/engine.js.
import versionControl from './questions/01-version-control.js'
import firstRepository from './questions/02-first-repository.js'
import branches from './questions/03-branches.js'
import githubRemotes from './questions/04-github-remotes.js'
import teamwork from './questions/05-teamwork.js'
import goodHabits from './questions/06-good-habits.js'
import terminalNavigation from './questions/07-terminal-navigation.js'
import understandingStatus from './questions/08-understanding-status.js'
import stagingCommitting from './questions/09-staging-committing.js'
import fetchPullPush from './questions/10-fetch-pull-push.js'
import branchSwitchingTracking from './questions/11-branch-switching-tracking.js'
import historyInspection from './questions/12-history-inspection.js'
import mergeConflictResolution from './questions/13-merge-conflict-resolution.js'
import undoingSafely from './questions/14-undoing-safely.js'
import ignoreSensitiveFiles from './questions/15-ignore-sensitive-files.js'
import largeFilesRepositorySize from './questions/16-large-files-repository-size.js'
import stashRestoreRecovery from './questions/17-stash-restore-recovery.js'
import gitErrorMessages from './questions/18-git-error-messages.js'
import nodeNpmDependencies from './questions/19-node-npm-dependencies.js'
import localDevelopmentDebugging from './questions/20-local-development-debugging.js'
import previewBranchTesting from './questions/21-preview-branch-testing.js'
import hostingProductionDeployment from './questions/22-hosting-production-deployment.js'
import aiCodingAssistants from './questions/23-ai-coding-assistants.js'
import independentDeveloperChallenge from './questions/24-independent-developer-challenge.js'

/** Levels in course order. `number` matches each question's `level`; `color` is any CSS colour. */
export const levels = [
  { number: 1, name: 'Version Control Basics', difficulty: 'Beginner', color: '#38bdf8', icon: '🗂️' },
  { number: 2, name: 'Your First Repository', difficulty: 'Beginner', color: '#a78bfa', icon: '📝' },
  { number: 3, name: 'Branches', difficulty: 'Beginner', color: '#f472b6', icon: '🌿' },
  { number: 4, name: 'GitHub & Remotes', difficulty: 'Intermediate', color: '#fb923c', icon: '☁️' },
  { number: 5, name: 'Pull Requests & Teamwork', difficulty: 'Intermediate', color: '#34d399', icon: '🤝' },
  { number: 6, name: 'Good Habits', difficulty: 'Intermediate', color: '#facc15', icon: '✅' },
  { number: 7, name: 'Terminal Navigation', difficulty: 'Intermediate', color: '#0ea5e9', icon: '⌨️' },
  { number: 8, name: 'Understanding Git Status', difficulty: 'Intermediate', color: '#14b8a6', icon: '🔎' },
  { number: 9, name: 'Staging and Committing', difficulty: 'Intermediate', color: '#22c55e', icon: '📦' },
  { number: 10, name: 'Fetch, Pull and Push', difficulty: 'Intermediate', color: '#3b82f6', icon: '🔄' },
  { number: 11, name: 'Branch Switching and Tracking', difficulty: 'Intermediate', color: '#8b5cf6', icon: '🌱' },
  { number: 12, name: 'Git History and Inspection', difficulty: 'Intermediate', color: '#a855f7', icon: '🧭' },
  { number: 13, name: 'Merge Conflict Resolution', difficulty: 'Advanced', color: '#f97316', icon: '🧩' },
  { number: 14, name: 'Undoing Changes Safely', difficulty: 'Advanced', color: '#ef4444', icon: '↩️' },
  { number: 15, name: 'Git Ignore and Sensitive Files', difficulty: 'Advanced', color: '#f43f5e', icon: '🔐' },
  { number: 16, name: 'Large Files and Repository Size', difficulty: 'Advanced', color: '#eab308', icon: '📁' },
  { number: 17, name: 'Stash, Restore and Recovery', difficulty: 'Advanced', color: '#06b6d4', icon: '🛟' },
  { number: 18, name: 'Understanding Git Error Messages', difficulty: 'Advanced', color: '#6366f1', icon: '🛠️' },
  { number: 19, name: 'Node.js, npm and Dependencies', difficulty: 'Intermediate', color: '#10b981', icon: '📦' },
  { number: 20, name: 'Local Development and Debugging', difficulty: 'Intermediate', color: '#2563eb', icon: '🐛' },
  { number: 21, name: 'Preview Branch Testing', difficulty: 'Advanced', color: '#7c3aed', icon: '🧪' },
  { number: 22, name: 'Hosting and Production Deployment', difficulty: 'Advanced', color: '#f59e0b', icon: '🚀' },
  { number: 23, name: 'Managing Codex and Claude Code', difficulty: 'Advanced', color: '#ec4899', icon: '🤖' },
  { number: 24, name: 'Independent Developer Challenge', difficulty: 'Advanced', color: '#0f766e', icon: '🏁' },
]

export const questions = [
  ...versionControl, ...firstRepository, ...branches, ...githubRemotes, ...teamwork, ...goodHabits,
  ...terminalNavigation, ...understandingStatus, ...stagingCommitting, ...fetchPullPush,
  ...branchSwitchingTracking, ...historyInspection, ...mergeConflictResolution, ...undoingSafely,
  ...ignoreSensitiveFiles, ...largeFilesRepositorySize, ...stashRestoreRecovery, ...gitErrorMessages,
  ...nodeNpmDependencies, ...localDevelopmentDebugging, ...previewBranchTesting,
  ...hostingProductionDeployment, ...aiCodingAssistants, ...independentDeveloperChallenge,
]

const roadmapGroups = [
  { firstLevel: 1, lastLevel: 6, title: 'Git foundations', summary: 'Repositories, branches, remotes, teamwork and habits.' },
  { firstLevel: 7, lastLevel: 12, title: 'Everyday Git', summary: 'Navigate folders, read status, commit, sync and inspect history.' },
  { firstLevel: 13, lastLevel: 18, title: 'Repair and recover', summary: 'Resolve conflicts, undo safely, protect files and diagnose errors.' },
  { firstLevel: 19, lastLevel: 24, title: 'Build, test and ship', summary: 'Run projects, test previews, deploy carefully and review AI changes.' },
]

const gitCourse = {
  id: 'git',
  title: 'Git & GitHub Course',
  subject: 'Git',
  tagline: 'Build confidence with Git, terminal commands, debugging and safer releases.',
  intro:
    'Practice the skills independent developers use every day: understand Git, work across branches, diagnose errors, review AI-generated changes and prepare safer releases. Explore 24 levels with 279 questions. Git commands work across shells; lessons call out where Git Bash and PowerShell differ. Every question includes a hint and a mini-lesson; the timer pauses while you read.',
  levels,
  questions,
  roadmapGroups,
  nextStep: 'Next on Pro Coder: the Web Basics course.',
  badges: [
    { min: 90, icon: '🏆', title: 'Git Hero', color: '#22c55e', desc: 'Outstanding! You are ready to work on a team project.' },
    { min: 70, icon: '🎓', title: 'Git Apprentice', color: '#a78bfa', desc: "Solid foundations. Review the levels below that aren't full yet to level up." },
    { min: 40, icon: '📘', title: 'Git Learner', color: '#38bdf8', desc: 'Good progress! Re-read the lessons for questions you missed and try again.' },
    { min: 0, icon: '🌱', title: 'Git Novice', color: '#f59e0b', desc: "Every developer started here. Open the lessons as you go; that's what they're for." },
  ],
}

export default gitCourse
