export function applyCursorA11y(cursorEl) {
  cursorEl.setAttribute('aria-hidden', 'true');
  cursorEl.setAttribute('role', 'presentation');
  // Cursor is non-interactive; screen readers skip it
}