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

    // Country-code select: keep the visible dial prefix in step with the selection.
    const dial = form.querySelector<HTMLSelectElement>('[data-dial]');
    const dialLabel = form.querySelector<HTMLElement>('[data-dial-label]');
    dial?.addEventListener('change', () => {
      if (dialLabel) dialLabel.textContent = dial.value;
    });

    const q = new URLSearchParams(location.search);
    if (q.has('sent')) this.#showSuccess(form);
    else if (q.has('error')) this.#show('error');

    if (this.dataset.sitekey) this.#lazyTurnstile();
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
    // Send the number with its country code (unless the visitor already typed a leading +).
    const dialCode = form.querySelector<HTMLSelectElement>('[data-dial]')?.value;
    const typed = String(body.phone ?? '').trim();
    if (dialCode && typed && !typed.startsWith('+')) body.phone = `${dialCode} ${typed}`;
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
