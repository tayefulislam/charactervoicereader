export default function SpeechControls({ status, onPrevious, onPlay, onPause, onNext, onStop, onRestart, onSkipPreview, disabled }) {
  const paused = status === 'paused'; const playing = status === 'preview' || status === 'character';
  return <section className="controls" aria-label="Speech controls">
    <button onClick={onPrevious} disabled={disabled} title="Previous character (Left Arrow)">‹ <span>Previous</span></button>
    {playing ? <button className="primary" onClick={onPause}>❚❚ <span>Pause</span></button> : <button className="primary" onClick={onPlay} disabled={disabled}>▶ <span>{paused ? 'Resume' : 'Play'}</span></button>}
    {status === 'preview' && <button className="skip" onClick={onSkipPreview}>↷ <span>Skip preview</span></button>}
    <button onClick={onNext} disabled={disabled} title="Next character (Right Arrow)"><span>Next</span> ›</button>
    <button onClick={onStop} disabled={!playing && !paused}>■ <span>Stop</span></button>
    <button onClick={onRestart} disabled={disabled} title="Restart (R)">↺ <span>Restart</span></button>
  </section>;
}
