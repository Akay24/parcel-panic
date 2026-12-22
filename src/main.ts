import { startGame } from './game';

// Prevent accidental arrow/space scrolling on desktop browsers
window.addEventListener(
  'keydown',
  (event) => {
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) {
      event.preventDefault();
    }
  },
  { passive: false }
);

const game = startGame('game-container');

// Cleanly expose destroy hook for hot reload
if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    game.destroy(true);
  });
}
