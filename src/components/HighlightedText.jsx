import { labelCharacter } from '../utils/textProcessor';

export default function HighlightedText({ characters, index, scrollRef }) {
  if (!characters.length) return <div className="preview empty">Your live reading preview will appear here.</div>;
  return <div className="preview" aria-label="Current character preview">
    {characters.map((char, charIndex) => <span key={charIndex} ref={charIndex === index ? scrollRef : null} className={charIndex === index ? 'active-char' : ''} title={charIndex === index ? labelCharacter(char) : undefined}>{char}</span>)}
  </div>;
}
