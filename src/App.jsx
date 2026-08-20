import { useCallback, useEffect, useRef, useState } from 'react';
import SpeechEngine from './services/SpeechEngine';
import { labelCharacter, toCharacters, wordAt } from './utils/textProcessor';
import ReadingProgress from './components/ReadingProgress';
import HighlightedText from './components/HighlightedText';
import SpeechControls from './components/SpeechControls';
import VoiceSettings from './components/VoiceSettings';

const stored = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };

export default function App() {
  const [text, setText] = useState('Hello, welcome to Character Voice Reader!');
  const [index, setIndex] = useState(0); const [status, setStatus] = useState('ready'); const [notice, setNotice] = useState('');
  const [voices, setVoices] = useState([]); const [selectedVoice, setSelectedVoice] = useState(null);
  const [rate, setRate] = useState(() => stored('cvr-rate', 1)); const [pitch, setPitch] = useState(() => stored('cvr-pitch', 1)); const [volume, setVolume] = useState(() => stored('cvr-volume', 1));
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const engine = useRef(null); const previewCurrent = useRef(null); const characters = toCharacters(text);
  useEffect(() => { if (!supported) return; engine.current = new SpeechEngine({ onIndex: setIndex, onState: setStatus, onFinish: () => setNotice('You reached the end of the text.'), onError: setNotice }); engine.current.setText(text); return () => engine.current?.destroy(); }, [supported]);
  useEffect(() => { engine.current?.setSettings({ voice: selectedVoice, rate, pitch, volume }); localStorage.setItem('cvr-rate', JSON.stringify(rate)); localStorage.setItem('cvr-pitch', JSON.stringify(pitch)); localStorage.setItem('cvr-volume', JSON.stringify(volume)); }, [selectedVoice, rate, pitch, volume]);
  useEffect(() => { previewCurrent.current?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); }, [index]);
  useEffect(() => { if (!supported) return; const load = () => { const list = window.speechSynthesis.getVoices(); setVoices(list); const saved = localStorage.getItem('cvr-voice'); setSelectedVoice(list.find(v => v.voiceURI === saved) || list.find(v => v.default) || list[0] || null); }; load(); window.speechSynthesis.addEventListener('voiceschanged', load); return () => window.speechSynthesis.removeEventListener('voiceschanged', load); }, [supported]);
  useEffect(() => { if (selectedVoice) localStorage.setItem('cvr-voice', selectedVoice.voiceURI); }, [selectedVoice]);
  const updateText = useCallback((value) => { setText(value); setNotice(''); engine.current?.setText(value); }, []);
  useEffect(() => { const keyHandler = (event) => { if (event.target.matches('textarea, select, input')) return; if (event.code === 'Space') { event.preventDefault(); ['preview', 'character'].includes(status) ? engine.current?.pause() : engine.current?.play(); } else if (event.key === 'ArrowLeft') engine.current?.previous(); else if (event.key === 'ArrowRight') engine.current?.next(); else if (event.key === 'Home') engine.current?.jump(0); else if (event.key === 'End') engine.current?.jump(characters.length - 1); else if (event.key.toLowerCase() === 'r') engine.current?.restart(); }; window.addEventListener('keydown', keyHandler); return () => window.removeEventListener('keydown', keyHandler); }, [status, characters.length]);
  const disabled = !supported || !characters.length;
  return <main><header><div className="brand-mark">◌</div><div><p className="eyebrow">Welcome To</p><h1>Character Voice Reader</h1>
    
    {/* <p className="subtitle">Read text character-by-character using your browser’s built-in voice engine.</p> */}
  
  
  
  </div><div className="shortcut">⌨ <span>Space to play or pause</span></div></header>
    {!supported && <div className="alert">Speech Synthesis is unavailable in this browser. Try a current version of Chrome, Edge, Safari, or Firefox.</div>}
    {notice && <div className="notice" role="status">{notice}<button onClick={() => setNotice('')} aria-label="Dismiss">×</button></div>}
    <div className="layout"><section className="reader-card"><div className="section-head"><div><span className="eyebrow">Your text</span><h2>What would you like to hear?</h2></div><button className="clear" onClick={() => updateText('')} disabled={!text}>Clear text</button></div><textarea value={text} onChange={e => updateText(e.target.value)} placeholder="Type or paste your text here…" aria-label="Text to read" />
      <div className="editor-foot"><span>{characters.length.toLocaleString()} characters</span><span>Current: <b>{labelCharacter(characters[index])}</b></span></div>
      <ReadingProgress index={index} total={characters.length} word={wordAt(characters, index)} status={status} />
      <SpeechControls status={status} disabled={disabled} onPrevious={() => engine.current?.previous()} onPlay={() => engine.current?.play()} onPause={() => engine.current?.pause()} onNext={() => engine.current?.next()} onStop={() => engine.current?.stop()} onRestart={() => engine.current?.restart()} onSkipPreview={() => engine.current?.skipPreview()} />
      <div className="preview-wrap"><span className="eyebrow">{status === 'preview' ? 'Word pronunciation in progress' : 'Live character preview'}</span><HighlightedText characters={characters} index={status === 'preview' ? -1 : index} scrollRef={previewCurrent} /></div>
    </section><VoiceSettings voices={voices} selectedVoice={selectedVoice} setSelectedVoice={setSelectedVoice} rate={rate} setRate={setRate} pitch={pitch} setPitch={setPitch} volume={volume} setVolume={setVolume} unsupported={!supported} /></div>
    <footer>Developed By CSE -14 ( ISU ) </footer>
  </main>;
}
