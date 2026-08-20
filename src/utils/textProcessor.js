export const toCharacters = (text) => Array.from(text || '');

export const isSilentCharacter = (character) => /\s/.test(character) || /^[,;:]$/.test(character);

export const pauseFor = (character) => {
  if (/\n/.test(character)) return 180;
  if (/\s/.test(character)) return 55;
  if (/^[.!?]$/.test(character)) return 260;
  if (/^[,;:]$/.test(character)) return 120;
  return 0;
};

export const labelCharacter = (character) => {
  if (character === ' ') return 'space';
  if (character === '\n') return 'new line';
  if (character === '\t') return 'tab';
  return character || '—';
};

export const wordAt = (characters, index) => {
  if (!characters.length) return '—';
  if (/\s/.test(characters[index] || '')) return 'Whitespace';
  let start = index;
  let end = index;
  while (start > 0 && !/\s/.test(characters[start - 1])) start -= 1;
  while (end < characters.length - 1 && !/\s/.test(characters[end + 1])) end += 1;
  return characters.slice(start, end + 1).join('');
};
