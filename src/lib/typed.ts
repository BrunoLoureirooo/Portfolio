// Typewriter text that never moves the page. The whole string is always laid
// out; the part not yet typed is only hidden (visibility), and the next
// character is the caret (a reversed block, see global.css .tk). Growing the
// text itself would shift the caret and everything after it on every key.
export function setTyped(el: HTMLElement, full: string, typed: number) {
  el.textContent = full.slice(0, typed);
  if (typed >= full.length) return;
  const caret = document.createElement('span');
  caret.className = 'tk';
  caret.textContent = full[typed];
  const rest = document.createElement('span');
  rest.className = 'tr';
  rest.textContent = full.slice(typed + 1);
  el.append(caret, rest);
}
