import { isSilentCharacter, pauseFor, toCharacters } from '../utils/textProcessor';

/** Session-guarded reader: pronounce each word, then spell its characters. */
export default class SpeechEngine {
  constructor({ onIndex, onState, onFinish, onError }) {
    this.callbacks = { onIndex, onState, onFinish, onError };
    this.characters = []; this.index = 0;
    this.settings = { voice: null, rate: 1, pitch: 1, volume: 1 };
    this.playing = false; this.paused = false; this.phase = 'idle'; this.pausedFrom = null;
    this.previewedWordStart = null; this.session = 0; this.timer = null;
  }
  setText(text) { this.stop(); this.characters = toCharacters(text); this.index = 0; this.previewedWordStart = null; this.emitIndex(); }
  setSettings(settings) { this.settings = { ...this.settings, ...settings }; }
  setIndex(index) { this.index = Math.max(0, Math.min(index, Math.max(0, this.characters.length - 1))); this.emitIndex(); }
  emitIndex() { this.callbacks.onIndex?.(this.index); }
  emitState(phase) { this.phase = phase; this.callbacks.onState?.(phase); }
  cancelNative() { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); }
  clearTimer() { if (this.timer) window.clearTimeout(this.timer); this.timer = null; }
  configure(utterance) { Object.assign(utterance, this.settings); return utterance; }
  wordRangeAt(index) {
    if (!/[\p{L}\p{N}]/u.test(this.characters[index] || '')) return null;
    let start = index; let end = index;
    while (start > 0 && /[\p{L}\p{N}]/u.test(this.characters[start - 1])) start -= 1;
    while (end < this.characters.length - 1 && /[\p{L}\p{N}]/u.test(this.characters[end + 1])) end += 1;
    return { start, text: this.characters.slice(start, end + 1).join('') };
  }
  play() {
    if (!this.characters.length) return this.callbacks.onError?.('Add some text before starting the reader.');
    if (this.paused) return this.resume();
    if (this.playing) return;
    if (this.phase === 'finished') { this.setIndex(0); this.previewedWordStart = null; }
    this.playing = true; this.startCharacterReading(++this.session);
  }
  startCharacterReading(session) {
    if (session !== this.session || !this.playing) return;
    this.emitState('character'); this.speakCurrent(session);
  }
  speakWord(word, session) {
    if (session !== this.session || !this.playing) return;
    this.emitState('preview');
    const utterance = this.configure(new SpeechSynthesisUtterance(word.text));
    utterance.onend = () => {
      if (session !== this.session || this.paused || !this.playing) return;
      this.previewedWordStart = word.start; this.startCharacterReading(session);
    };
    utterance.onerror = event => this.handleError(event, session);
    window.speechSynthesis.speak(utterance);
  }
  skipPreview() {
    if (this.phase !== 'preview') return;
    const word = this.wordRangeAt(this.index);
    this.session += 1; this.cancelNative(); this.clearTimer();
    if (word) this.previewedWordStart = word.start;
    this.playing = true; this.startCharacterReading(this.session);
  }
  pause() {
    if (!this.playing || this.paused) return;
    this.paused = true; this.pausedFrom = this.phase; this.clearTimer(); window.speechSynthesis.pause(); this.emitState('paused');
  }
  resume() {
    if (!this.paused) return this.play();
    this.paused = false; this.playing = true;
    const phase = this.pausedFrom || 'character'; this.pausedFrom = null; this.emitState(phase);
    if (window.speechSynthesis.paused) window.speechSynthesis.resume();
    else if (phase === 'preview') { const word = this.wordRangeAt(this.index); if (word) this.speakWord(word, ++this.session); }
    else this.speakCurrent(++this.session);
  }
  stop() { this.session += 1; this.clearTimer(); this.cancelNative(); this.playing = false; this.paused = false; this.pausedFrom = null; this.emitState('idle'); }
  restart() { this.stop(); this.setIndex(0); this.previewedWordStart = null; this.play(); }
  previous() { this.jump(this.index - 1); }
  next() { this.jump(this.index + 1); }
  jump(index) {
    const continueReading = this.playing && !this.paused;
    this.stop(); this.setIndex(index); this.previewedWordStart = null;
    if (continueReading) this.play();
  }
  speakCurrent(session) {
    if (session !== this.session || this.paused || !this.playing) return;
    if (this.index >= this.characters.length) return this.finish(session);
    const word = this.wordRangeAt(this.index);
    if (word && word.start !== this.previewedWordStart) return this.speakWord(word, session);
    this.emitState('character');
    const character = this.characters[this.index];
    const advance = () => {
      if (session !== this.session || this.paused || !this.playing) return;
      this.index += 1; this.emitIndex(); this.speakCurrent(session);
    };
    if (isSilentCharacter(character)) { this.timer = window.setTimeout(advance, pauseFor(character)); return; }
    const utterance = this.configure(new SpeechSynthesisUtterance(character));
    utterance.onend = advance;
    utterance.onerror = event => this.handleError(event, session);
    window.speechSynthesis.speak(utterance);
  }
  handleError(event, session) {
    if (event.error === 'canceled' || session !== this.session) return;
    this.callbacks.onError?.(`Speech error: ${event.error}`); this.stop();
  }
  finish(session) {
    if (session !== this.session) return;
    this.playing = false; this.paused = false; this.emitState('finished'); this.callbacks.onFinish?.();
  }
  destroy() { this.stop(); }
}
