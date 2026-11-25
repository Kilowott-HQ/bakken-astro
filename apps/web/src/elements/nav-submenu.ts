/**
 * Disclosure sub-menus in the header (desktop dropdown and mobile drawer).
 * Markup contract: `button[data-submenu-toggle]` inside an element with `[data-submenu]`, naming
 * its list with `aria-controls` or, inside <mobile-nav> (which reserves `button[aria-controls]`
 * for its own menu toggle), with `data-submenu-target`.
 * - click toggles, aria-expanded mirrors state (the mobile list also uses `hidden`)
 * - Esc closes an open sub-menu and returns focus to its button
 * - a click outside the sub-menu's item closes it
 * On hover-capable devices the desktop dropdown also opens on hover (CSS only).
 */
const toggles = () => document.querySelectorAll<HTMLButtonElement>('button[data-submenu-toggle]');

function setOpen(button: HTMLButtonElement, open: boolean) {
  button.setAttribute('aria-expanded', String(open));
  const id = button.getAttribute('aria-controls') ?? button.getAttribute('data-submenu-target') ?? '';
  const list = document.getElementById(id);
  if (list?.hasAttribute('data-submenu-hidden')) list.hidden = !open;
}

function init() {
  for (const button of toggles()) {
    button.addEventListener('click', () => setOpen(button, button.getAttribute('aria-expanded') !== 'true'));
  }

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    for (const button of toggles()) {
      if (button.getAttribute('aria-expanded') === 'true') {
        setOpen(button, false);
        if (button.closest('[data-submenu]')?.contains(document.activeElement)) button.focus();
      }
    }
  });

  document.addEventListener('click', (e) => {
    for (const button of toggles()) {
      const item = button.closest('[data-submenu]');
      if (button.getAttribute('aria-expanded') === 'true' && item && !item.contains(e.target as Node)) {
        setOpen(button, false);
      }
    }
  });
}

init();
