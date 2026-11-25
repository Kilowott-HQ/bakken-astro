/**
 * <nav-dropdown>: disclosure menu for the header "Services" item.
 * Click / Enter / Space toggles; Esc and outside clicks close and return focus.
 * Hover opening on desktop is handled in CSS (:hover / :focus-within).
 */
class NavDropdown extends HTMLElement {
  #ac?: AbortController;

  connectedCallback() {
    const button = this.querySelector<HTMLButtonElement>('[data-dropdown-toggle]');
    const menu = this.querySelector<HTMLElement>('[data-dropdown-menu]');
    if (!button || !menu) return;
    this.#ac = new AbortController();
    const { signal } = this.#ac;

    const set = (open: boolean) => {
      button.setAttribute('aria-expanded', String(open));
      this.toggleAttribute('data-open', open);
    };

    button.addEventListener('click', () => set(button.getAttribute('aria-expanded') !== 'true'), { signal });
    this.addEventListener(
      'keydown',
      (e) => {
        if (e.key === 'Escape' && this.hasAttribute('data-open')) {
          set(false);
          button.focus();
        }
      },
      { signal },
    );
    document.addEventListener('click', (e) => {
      if (!this.contains(e.target as Node)) set(false);
    }, { signal });
    this.addEventListener('focusout', (e) => {
      if (!this.contains(e.relatedTarget as Node)) set(false);
    }, { signal });
  }

  disconnectedCallback() {
    this.#ac?.abort();
  }
}

if (!customElements.get('nav-dropdown')) customElements.define('nav-dropdown', NavDropdown);
