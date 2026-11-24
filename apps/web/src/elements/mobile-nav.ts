/**
 * <mobile-nav>: disclosure drawer for the primary navigation under 1024px.
 * Markup contract: a `button[aria-controls]` inside the element pointing at the panel id.
 * - click toggles, aria-expanded mirrors state
 * - Esc closes and returns focus to the button
 * - a link click, an outside click, or growing past the desktop breakpoint closes it
 */
export class MobileNav extends HTMLElement {
  #button: HTMLButtonElement | null = null;
  #panel: HTMLElement | null = null;
  #abort = new AbortController();

  connectedCallback() {
    this.#button = this.querySelector<HTMLButtonElement>('button[aria-controls]');
    const id = this.#button?.getAttribute('aria-controls');
    this.#panel = id ? document.getElementById(id) : null;
    if (!this.#button || !this.#panel) return;
    const { signal } = this.#abort;

    this.#button.addEventListener('click', () => (this.isOpen ? this.close() : this.open()), { signal });
    this.#panel.addEventListener(
      'click',
      (e) => {
        if ((e.target as Element).closest('a')) this.close();
      },
      { signal },
    );
    document.addEventListener(
      'keydown',
      (e) => {
        if (e.key === 'Escape' && this.isOpen) {
          this.close();
          this.#button?.focus();
        }
      },
      { signal },
    );
    document.addEventListener(
      'click',
      (e) => {
        if (this.isOpen && !this.contains(e.target as Node)) this.close();
      },
      { signal },
    );
    const desktop = window.matchMedia('(min-width: 1024px)');
    desktop.addEventListener('change', (e) => e.matches && this.close(), { signal });
  }

  disconnectedCallback() {
    this.#abort.abort();
    this.#abort = new AbortController();
  }

  get isOpen() {
    return this.#button?.getAttribute('aria-expanded') === 'true';
  }

  open() {
    if (!this.#button || !this.#panel) return;
    this.#panel.hidden = false;
    this.#button.setAttribute('aria-expanded', 'true');
    this.toggleAttribute('open', true);
  }

  close() {
    if (!this.#button || !this.#panel) return;
    this.#panel.hidden = true;
    this.#button.setAttribute('aria-expanded', 'false');
    this.toggleAttribute('open', false);
  }
}

if (!customElements.get('mobile-nav')) customElements.define('mobile-nav', MobileNav);
