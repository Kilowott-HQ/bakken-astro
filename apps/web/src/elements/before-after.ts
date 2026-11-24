/**
 * <before-after>: wraps two stacked images and an <input type="range"> (0-100, step 5).
 * The range value drives the CSS custom property --pos on the element; CSS clips the "before"
 * image to the left of --pos. Arrow keys move by the native step (5).
 */
export class BeforeAfter extends HTMLElement {
  #input: HTMLInputElement | null = null;
  #onInput = () => this.#sync();

  connectedCallback() {
    this.#input = this.querySelector<HTMLInputElement>('input[type="range"]');
    if (!this.#input) return;
    this.#input.addEventListener('input', this.#onInput);
    this.#sync();
    this.setAttribute('ready', '');
  }

  disconnectedCallback() {
    this.#input?.removeEventListener('input', this.#onInput);
  }

  #sync() {
    if (!this.#input) return;
    const value = Math.min(100, Math.max(0, Number(this.#input.value) || 0));
    this.style.setProperty('--pos', `${value}%`);
    this.#input.setAttribute('aria-valuetext', `${value}% before, ${100 - value}% after`);
  }
}

if (!customElements.get('before-after')) customElements.define('before-after', BeforeAfter);
