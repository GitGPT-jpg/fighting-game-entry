// Ember Clash — keyboard input.
// Tracks held keys and fresh presses per frame so a tap is never eaten by
// the 60fps loop, and so blocking reads cleanly while walking.

export class Keyboard {
  constructor() {
    this.held = new Set();
    this.pressed = new Set();
    this.onKeyDown = null; // (code) => void, for menus
    this._down = (e) => {
      if (e.repeat) return;
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', 'Slash', 'Comma', 'Period'].includes(e.code)) {
        e.preventDefault();
      }
      this.held.add(e.code);
      this.pressed.add(e.code);
      if (this.onKeyDown) this.onKeyDown(e.code);
    };
    this._up = (e) => {
      this.held.delete(e.code);
    };
    window.addEventListener('keydown', this._down);
    window.addEventListener('keyup', this._up);
    window.addEventListener('blur', () => this.held.clear());
  }

  isDown(code) {
    return this.held.has(code);
  }

  wasPressed(code) {
    return this.pressed.has(code);
  }

  endFrame() {
    this.pressed.clear();
  }
}
