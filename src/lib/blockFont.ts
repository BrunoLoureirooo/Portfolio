// Block-letter font — turns "Bruno Loureiro" into big figlet-style letters
// made of █ characters, like `figlet` would print in a terminal. Hand-made
// 5-row glyphs (no dependency). Used only for the hero name; the real name is
// always in the DOM as text too, so screen readers and search never see this.

// Each glyph is 5 rows; "#" = filled cell, anything else = empty.
const GLYPHS: Record<string, string[]> = {
  A: [' ### ', '#   #', '#####', '#   #', '#   #'],
  B: ['#### ', '#   #', '#### ', '#   #', '#### '],
  C: [' ####', '#    ', '#    ', '#    ', ' ####'],
  D: ['#### ', '#   #', '#   #', '#   #', '#### '],
  E: ['#####', '#    ', '#### ', '#    ', '#####'],
  F: ['#####', '#    ', '#### ', '#    ', '#    '],
  G: [' ####', '#    ', '#  ##', '#   #', ' ####'],
  H: ['#   #', '#   #', '#####', '#   #', '#   #'],
  I: ['###', ' # ', ' # ', ' # ', '###'],
  J: ['  ###', '    #', '    #', '#   #', ' ### '],
  K: ['#   #', '#  # ', '###  ', '#  # ', '#   #'],
  L: ['#    ', '#    ', '#    ', '#    ', '#####'],
  M: ['#   #', '## ##', '# # #', '#   #', '#   #'],
  N: ['#   #', '##  #', '# # #', '#  ##', '#   #'],
  O: [' ### ', '#   #', '#   #', '#   #', ' ### '],
  P: ['#### ', '#   #', '#### ', '#    ', '#    '],
  Q: [' ### ', '#   #', '# # #', '#  # ', ' ## #'],
  R: ['#### ', '#   #', '#### ', '#  # ', '#   #'],
  S: [' ####', '#    ', ' ### ', '    #', '#### '],
  T: ['#####', '  #  ', '  #  ', '  #  ', '  #  '],
  U: ['#   #', '#   #', '#   #', '#   #', ' ### '],
  V: ['#   #', '#   #', '#   #', ' # # ', '  #  '],
  W: ['#   #', '#   #', '# # #', '## ##', '#   #'],
  X: ['#   #', ' # # ', '  #  ', ' # # ', '#   #'],
  Y: ['#   #', ' # # ', '  #  ', '  #  ', '  #  '],
  Z: ['#####', '   # ', '  #  ', ' #   ', '#####'],
  '-': ['   ', '   ', '###', '   ', '   '],
};
const BLANK = ['   ', '   ', '   ', '   ', '   ']; // unknown characters

// One word → 5 strings of █ / space, one column of space between letters.
// Accents are stripped first ("É" → "E"), so Portuguese names still render.
export function blockWord(word: string): string[] {
  const letters = word
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toUpperCase()
    .split('')
    .map((c) => GLYPHS[c] ?? BLANK);
  return [0, 1, 2, 3, 4].map((row) =>
    letters.map((g) => g[row].replace(/#/g, '█').replace(/[^█]/g, ' ')).join(' '),
  );
}

// A full name → one 5-row block per word (each word on its own lines), plus
// the widest line length so CSS can size the letters to fill the pane.
export function blockName(name: string): { words: string[][]; cols: number } {
  const words = name.split(/\s+/).filter(Boolean).map(blockWord);
  const cols = Math.max(...words.flat().map((l) => l.length), 1);
  return { words, cols };
}
