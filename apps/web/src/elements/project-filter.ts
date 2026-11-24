/**
 * <project-filter>: tab buttons (aria-pressed) that filter [data-project-card] items by data-category.
 * Without JS the tab bar stays hidden and every project shows. `?category=<slug>` preselects a tab.
 */
export class ProjectFilter extends HTMLElement {
  #buttons: HTMLButtonElement[] = [];
  #onClick = (e: Event) => {
    const btn = (e.target as Element).closest<HTMLButtonElement>('button[data-category]');
    if (btn && this.contains(btn)) this.#select(btn.dataset.category ?? '', true);
  };

  connectedCallback() {
    this.#buttons = Array.from(this.querySelectorAll<HTMLButtonElement>('button[data-category]'));
    if (this.#buttons.length === 0) return;
    this.addEventListener('click', this.#onClick);
    const wanted = new URLSearchParams(location.search).get('category') ?? '';
    const known = this.#buttons.some((b) => b.dataset.category === wanted);
    this.#select(known ? wanted : '', false);
    this.querySelector<HTMLElement>('[data-filter-tabs]')?.removeAttribute('hidden');
    this.setAttribute('ready', '');
  }

  disconnectedCallback() {
    this.removeEventListener('click', this.#onClick);
  }

  #select(category: string, updateUrl: boolean) {
    for (const b of this.#buttons) b.setAttribute('aria-pressed', String((b.dataset.category ?? '') === category));
    for (const card of this.querySelectorAll<HTMLElement>('[data-project-card]')) {
      const show = !category || card.dataset.category === category;
      (card.closest('li') ?? card).toggleAttribute('hidden', !show);
    }
    if (updateUrl) {
      const url = new URL(location.href);
      if (category) url.searchParams.set('category', category);
      else url.searchParams.delete('category');
      history.replaceState(null, '', url);
    }
  }
}

if (!customElements.get('project-filter')) customElements.define('project-filter', ProjectFilter);
