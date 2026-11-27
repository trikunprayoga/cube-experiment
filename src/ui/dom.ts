export function el<T extends HTMLElement = HTMLElement>(id: string): T {
  return document.getElementById(id) as T;
}

export function button(id: string): HTMLButtonElement {
  return el<HTMLButtonElement>(id);
}

export function enable(id: string, enabled: boolean) {
  button(id).disabled = !enabled;
}

export function pressed(id: string, active: boolean) {
  button(id).setAttribute('aria-pressed', String(active));
}

export function showDialog(id: string) {
  const dialog = el<HTMLDialogElement>(id);
  if (!dialog.open) dialog.showModal();
}

export function closeDialog(id: string) {
  el<HTMLDialogElement>(id).close();
}

export function bindDialogs() {
  document.querySelectorAll<HTMLDialogElement>('dialog').forEach(dialog => {
    dialog.querySelector('[data-close]')?.addEventListener('click', () => dialog.close());
  });
}
