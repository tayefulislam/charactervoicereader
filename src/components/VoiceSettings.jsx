export default function VoiceSettings({ voices, selectedVoice, setSelectedVoice, rate, setRate, pitch, setPitch, volume, setVolume, unsupported }) {
  const control = (label, value, onChange, min, max, step, display) => <label className="range"><span>{label}<b>{display}</b></span><input type="range" value={value} onChange={e => onChange(Number(e.target.value))} min={min} max={max} step={step} /></label>;
  return <aside className="settings-card"><div><span className="eyebrow">Voice settings</span><h2>Make it sound right</h2></div>
    <label className="voice-select">Voice<select disabled={unsupported || !voices.length} value={selectedVoice?.voiceURI || ''} onChange={e => setSelectedVoice(voices.find(v => v.voiceURI === e.target.value) || null)}><option value="">{voices.length ? 'Default system voice' : 'No voices available'}</option>{voices.map(voice => <option value={voice.voiceURI} key={voice.voiceURI}>{voice.name} · {voice.lang}{voice.default ? ' · Default' : ''}</option>)}</select></label>
    {control('Speed', rate, setRate, .5, 2, .1, `${rate.toFixed(1)}x`)}
    {control('Pitch', pitch, setPitch, .5, 2, .1, pitch.toFixed(1))}
    {control('Volume', volume, setVolume, 0, 1, .05, `${Math.round(volume * 100)}%`)}
  </aside>;
}
