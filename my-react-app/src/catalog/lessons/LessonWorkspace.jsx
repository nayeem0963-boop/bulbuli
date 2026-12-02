export default function LessonWorkspace({ model, controls, result }) {
  return (
    <div className="lesson-workspace">
      <div className="lesson-workspace-model">{model}</div>
      <div className="lesson-workspace-controls">{controls}</div>
      <div className="lesson-workspace-result" role="status">{result}</div>
    </div>
  )
}
