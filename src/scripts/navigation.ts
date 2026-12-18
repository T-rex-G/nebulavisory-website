// Native disclosure works before hydration. No overlay focus trap or scroll lock.
const menu = document.querySelector<HTMLDetailsElement>('details.menu');
if (menu) {
  const summary = menu.querySelector('summary');
  const close = () => {
    menu.open = false;
  };
  const desktop = matchMedia('(min-width:921px)');
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menu.open) {
      close();
      summary?.focus({ preventScroll: true });
    }
  });
  const outside = (event: Event) => {
    if (menu.open && event.target instanceof Node && !menu.contains(event.target)) close();
  };
  document.addEventListener('click', outside);
  document.addEventListener('focusin', outside);
  menu.querySelector('nav')?.addEventListener('click', close);
  desktop.addEventListener('change', close);
  window.addEventListener('pagehide', close);
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) close();
  });
}
