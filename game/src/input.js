// input.js — turns raw keyboard and mouse events into game verbs and hands
// them to whoever attaches. It knows nothing about the rules: main.js
// decides what a letter, a bank or a click means on each screen.

export function attachInput(canvas, handlers) {
  window.addEventListener('keydown', (event) => {
    if (event.repeat) {
      if (event.key === 'Backspace') event.preventDefault();
      return;
    }
    const key = event.key;
    if (/^[a-zA-Z]$/.test(key)) {
      handlers.onLetter(key.toUpperCase());
    } else if (key === 'Enter') {
      handlers.onBank();
    } else if (key === 'Backspace') {
      event.preventDefault();
      handlers.onBackspace();
    } else if (key === ' ') {
      event.preventDefault();
      handlers.onBank();
    } else if (key === 'Escape') {
      handlers.onClearTray();
    } else if (key.toLowerCase() === 'p') {
      handlers.onPause();
    } else if (key.toLowerCase() === 'm') {
      handlers.onMute();
    }
    handlers.onAnyKey();
  });

  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((event.clientY - rect.top) / rect.height) * canvas.height;
    handlers.onPointer(x, y);
  });
}
