/**
 * <quote-form>: enhances the quote <form>.
 * - validates client-side, linking per-field errors via aria-describedby/aria-invalid
 * - submits JSON to the form action; the button is disabled while pending (no double submit)
 * - lazy-loads Cloudflare Turnstile when the form nears the viewport (only with data-sitekey)
 * - on 200 replaces the form with the success message; otherwise shows the error message
 * - reads ?sent=1 / ?error=1 from the no-JS redirect
 */
const TURNSTILE_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

interface TurnstileApi {
  render(el: HTMLElement, opts: { sitekey: string }): string;
  reset(id?: string): void;
}
const turnstile = () => (window as unknown as { turnstile?: TurnstileApi }).turnstile;

export class QuoteForm extends HTMLElement {
  #pending = false;
  #widget: string | undefined;

  connectedCallback() {
    const form = this.querySelector('form');
    if (!form) return;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      void this.#submit(form);
    });

    this.#initPhone(form);

    const q = new URLSearchParams(location.search);
    if (q.has('sent')) this.#showSuccess(form);
    else if (q.has('error')) this.#show('error');

    if (this.dataset.sitekey) this.#lazyTurnstile();
  }

  /** Phone field: "IN ▼" button opens a searchable country list; choosing one swaps the +code at the start of the number. */
  #initPhone(form: HTMLFormElement) {
    const root = form.querySelector<HTMLElement>('[data-phone]');
    const button = root?.querySelector<HTMLButtonElement>('[data-cc-button]');
    const panel = root?.querySelector<HTMLElement>('[data-cc-panel]');
    const search = root?.querySelector<HTMLInputElement>('[data-cc-search]');
    const iso = root?.querySelector<HTMLElement>('[data-cc-iso]');
    const number = root?.querySelector<HTMLInputElement>('input[name="phone"]');
    if (!root || !button || !panel || !search || !iso || !number) return;
    const items = [...panel.querySelectorAll<HTMLButtonElement>('.qf__ccitem')];

    const close = (focusButton = false) => {
      if (panel.hidden) return;
      panel.hidden = true;
      button.setAttribute('aria-expanded', 'false');
      if (focusButton) button.focus();
    };
    const open = () => {
      panel.hidden = false;
      button.setAttribute('aria-expanded', 'true');
      search.value = '';
      items.forEach((i) => (i.parentElement!.hidden = false));
      search.focus();
      panel.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
    };
    const choose = (item: HTMLButtonElement) => {
      items.forEach((i) => i.removeAttribute('aria-selected'));
      item.setAttribute('aria-selected', 'true');
      iso.textContent = item.dataset.iso ?? '';
      number.value = number.value.replace(/^\+\d*\s*/, '').replace(/^/, `+${item.dataset.dial} `);
      close(true);
      number.focus();
      number.setSelectionRange(number.value.length, number.value.length);
    };
    // While the box holds only the +code, keep the caret after it so typing continues the number.
    number.addEventListener('focus', () => {
      if (/^\+\d+\s*$/.test(number.value)) requestAnimationFrame(() => number.setSelectionRange(number.value.length, number.value.length));
    });

    items.find((i) => i.dataset.iso === iso.textContent)?.setAttribute('aria-selected', 'true');
    button.addEventListener('click', () => (panel.hidden ? open() : close()));
    items.forEach((i) => i.addEventListener('click', () => choose(i)));
    search.addEventListener('input', () => {
      const t = search.value.trim().toLowerCase().replace(/^\+/, '');
      items.forEach((i) => {
        const hit = !t || i.dataset.name!.includes(t) || i.dataset.iso!.toLowerCase() === t || i.dataset.dial!.startsWith(t);
        i.parentElement!.hidden = !hit;
      });
    });
    search.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        const first = items.find((i) => !i.parentElement!.hidden);
        if (first) choose(first);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        items.find((i) => !i.parentElement!.hidden)?.focus();
      }
    });
    panel.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        close(true);
      }
    });
    document.addEventListener('click', (e) => {
      if (!root.contains(e.target as Node)) close();
    });
  }

  #lazyTurnstile() {
    const load = () => {
      if (document.querySelector(`script[src="${TURNSTILE_SRC}"]`)) return this.#renderWidget();
      const s = document.createElement('script');
      s.src = TURNSTILE_SRC;
      s.async = true;
      s.onload = () => this.#renderWidget();
      document.head.append(s);
    };
    if (!('IntersectionObserver' in window)) return load();
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          load();
        }
      },
      { rootMargin: '400px' },
    );
    io.observe(this);
  }

  #renderWidget() {
    const ts = turnstile();
    const host = this.querySelector<HTMLElement>('[data-turnstile]');
    if (ts && host && !this.#widget) this.#widget = ts.render(host, { sitekey: this.dataset.sitekey! });
  }

  #show(kind: 'error' | 'success', text?: string) {
    const el = this.querySelector<HTMLElement>('[data-status]');
    if (!el) return;
    el.dataset.kind = kind;
    el.textContent = text ?? (kind === 'error' ? this.dataset.error : this.dataset.success) ?? '';
  }

  #showSuccess(form: HTMLFormElement) {
    form.hidden = true;
    this.#show('success');
    this.querySelector<HTMLElement>('[data-status]')?.focus();
  }

  #validate(form: HTMLFormElement): boolean {
    let first: HTMLInputElement | null = null;
    for (const name of ['fullName', 'phone', 'email']) {
      const input = form.elements.namedItem(name) as HTMLInputElement;
      const err = document.getElementById(input.getAttribute('aria-describedby') ?? '');
      const v = input.value.trim();
      const ok =
        name === 'email'
          ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
          : name === 'phone'
            ? v.replace(/\D/g, '').length >= 7
            : v.length > 0;
      input.setAttribute('aria-invalid', String(!ok));
      if (err) err.hidden = ok;
      if (!ok) first ??= input;
    }
    first?.focus();
    return !first;
  }

  async #submit(form: HTMLFormElement) {
    if (this.#pending || !this.#validate(form)) return;
    this.#pending = true;
    const btn = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
    btn.disabled = true;
    this.#show('success', '');
    const body = Object.fromEntries(new FormData(form).entries());
    body.pageUri = location.href;
    try {
      const res = await fetch(form.action, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (res.ok) return this.#showSuccess(form);
      this.#show('error');
    } catch {
      this.#show('error');
    } finally {
      this.#pending = false;
      btn.disabled = false;
      const ts = turnstile();
      if (this.#widget && ts) ts.reset(this.#widget); // tokens are single-use
    }
  }
}

if (!customElements.get('quote-form')) customElements.define('quote-form', QuoteForm);
