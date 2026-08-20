export default function ReadingProgress({ index, total, word, status }) {
  const progress = total ? Math.round((Math.min(index, total) / total) * 100) : 0;
  const phaseLabel = status === 'preview' ? `🔊 Saying “${word}” first…` : status === 'character' ? `🔊 Reading character ${Math.min(index + 1, total)} / ${total}` : status;
  return <section className="progress-card" aria-label="Reading progress">
    <div className="progress-head"><div><span className="eyebrow">Reading position</span><strong>Character {total ? Math.min(index + 1, total) : 0} <i>/</i> {total}</strong></div><span className={`status ${status}`}>{phaseLabel}</span></div>
    <div className="progress-track"><span style={{ width: `${progress}%` }} /></div>
    <div className="progress-footer"><span>Current word: <b>{word}</b></span><b>{progress}% complete</b></div>
  </section>;
}
