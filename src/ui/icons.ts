const icons = {
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.6 2.6 0 0 1 5.2 0c0 1.8-2.7 1.9-2.7 3.7m0 3.6h.01"/>',
  monitor: '<rect width="17" height="12" x="3.5" y="4.5" rx="2"/><path d="M8 20h8m-4-3v3"/>',
  cube: '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Zm0 9 8-4.5M12 12 4 7.5M12 12v9"/>',
  layers: '<path d="m12 4 8 4-8 4-8-4 8-4ZM4 12l8 4 8-4M4 16l8 4 8-4"/>',
  bolt: '<path d="M13 2 5.5 13h5L11 22l7.5-11h-5L13 2Z"/>',
  drag: '<path d="M12 3v18m-9-9h18M9 6l3-3 3 3M18 9l3 3-3 3m-3 3-3 3-3-3M6 15l-3-3 3-3"/>',
  hand: '<path d="M18 11V6a2 2 0 0 0-2-2 2 2 0 0 0-2 2v0M14 10V4a2 2 0 0 0-2-2 2 2 0 0 0-2 2v6m0 0V6a2 2 0 0 0-2-2 2 2 0 0 0-2 2v8l-1.9-1.9a2 2 0 0 0-2.8 2.8l4.9 4.9A6 6 0 0 0 12.4 22H14a6 6 0 0 0 6-6v-5a2 2 0 0 0-2-2 2 2 0 0 0-2 2"/>',
  orbit: '<ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(-25 12 12)"/><path d="M19 6.5 20.5 9l-2.6.8M5 17.5 3.5 15l2.6-.8"/><circle cx="12" cy="12" r="2.2"/>',
  net: '<rect x="8.5" y="2.5" width="5" height="5" rx="1"/><rect x="3.5" y="9.5" width="5" height="5" rx="1"/><rect x="8.5" y="9.5" width="5" height="5" rx="1"/><rect x="13.5" y="9.5" width="5" height="5" rx="1"/><rect x="18.5" y="9.5" width="3" height="5" rx=".8"/><rect x="8.5" y="16.5" width="5" height="5" rx="1"/>',
  shuffle: '<path d="M3 6h3c2 0 3 2 5 5l2 3c1.5 2.5 3 4 5 4h3m-4-3 4 3-4 3M3 18h3c2 0 3-2 4-4m3-4c1.5-2.5 3-4 5-4h3m-4-3 4 3-4 3"/>',
  repeat: '<path d="m16 3 4 4-4 4M4 11V9a2 2 0 0 1 2-2h14M8 21l-4-4 4-4m12 0v2a2 2 0 0 1-2 2H4"/>',
  undo: '<path d="M9 5 4 10l5 5m-5-5h10a5 5 0 0 1 0 10h-1"/>',
  redo: '<path d="m15 5 5 5-5 5m5-5H10a5 5 0 0 0 0 10h1"/>',
  reset: '<path d="M4 10a8 8 0 1 1 .8 6M4 5v5h5"/>',
  home: '<path d="M3 11 12 4l9 7m-2-1v9H5v-9m5 9v-5h4v5"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="m10 3-.5 2.3-2 .8-2-.9-2 2 1 2-.8 2L2 12v2l2.5.4.8 2-.9 2 2 2 2-1.1 2 .8.6 2h2.5l.6-2 2-.8 2 1 2-2-1-2 .8-2 2.1-.5v-2.5l-2.1-.5-.8-2 1-2-2-2-2 1-2-.8L13 3Z" transform="translate(.5 -.8) scale(.96)"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  eye: '<path d="M2.5 12s3.4-6 9.5-6 9.5 6 9.5 6-3.4 6-9.5 6-9.5-6-9.5-6Z"/><circle cx="12" cy="12" r="2.5"/>',
  play: '<path d="m8 5 11 7-11 7Z"/>',
  pause: '<path d="M9 5v14m6-14v14" stroke-width="2.8"/>',
  left: '<path d="m10 6-6 6 6 6m-6-6h16"/>',
  right: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
  up: '<path d="M12 20V4m-6 6 6-6 6 6"/>',
  down: '<path d="M12 4v16m-6-6 6 6 6-6"/>',
  cw: '<path d="M19.5 13.5a7.8 7.8 0 1 1-2-6.7L20 9.5"/><path d="M20.2 4.2v5.4h-5.4"/>',
  ccw: '<path d="M4.5 13.5a7.8 7.8 0 1 0 2-6.7L4 9.5"/><path d="M3.8 4.2v5.4h5.4"/>',
  half: '<path d="M4.5 15a7.2 7.2 0 0 1 14.4 0"/><path d="m15.6 12.2 3.3 3.2 2.9-3.4"/>',
  route: '<path d="M6 4v11a4 4 0 0 0 4 4h8m-4-4 4 4-4 4m-8-9a4 4 0 0 1 4-4h6"/><circle cx="6" cy="4" r="1.5"/><circle cx="17" cy="10" r="1.5"/>',
  compare: '<path d="M8 3v18m8-18v18M4 7l4-4 4 4m0 10 4 4 4-4"/>',
  volume: '<path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.8 5.8a9 9 0 0 1 0 12.4"/>',
  mute: '<path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="m22 9-6 6m0-6 6 6"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M20.4 14.8A8.5 8.5 0 0 1 9.2 3.6a8.5 8.5 0 1 0 11.2 11.2Z"/>',
  timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9.5 2h5M12 2v3"/>',
  sparkles: '<path d="m12 3 1.8 4.6L18.5 9l-4.7 1.6L12 15.2l-1.8-4.6L5.5 9l4.7-1.4L12 3Zm6.5 11 .9 2.3 2.3.9-2.3.9-.9 2.3-.9-2.3-2.3-.9 2.3-.9.9-2.3ZM6 15.5l.7 1.8 1.8.7-1.8.7L6 20.5l-.7-1.8-1.8-.7 1.8-.7.7-1.8Z"/>',
  zoomIn: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5M11 8v6m-3-3h6"/>',
  zoomOut: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5M8 11h6"/>',
  keypad: '<rect x="3.5" y="4" width="4.5" height="4.5" rx="1"/><rect x="9.75" y="4" width="4.5" height="4.5" rx="1"/><rect x="16" y="4" width="4.5" height="4.5" rx="1"/><rect x="3.5" y="10.25" width="4.5" height="4.5" rx="1"/><rect x="9.75" y="10.25" width="4.5" height="4.5" rx="1"/><rect x="16" y="10.25" width="4.5" height="4.5" rx="1"/><path d="M5 19h14"/>',
  history: '<path d="M3 12a9 9 0 1 0 2.6-6.4L3 8"/><path d="M3 3v5h5m4-1v5l3.2 2"/>',
  chevronDown: '<path d="m6 9 6 6 6-6"/>',
};

export type IconName = keyof typeof icons;

export function icon(name: IconName): string {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
}

export function mountIcons() {
  document.querySelectorAll<HTMLElement>('[data-icon]').forEach(node => {
    const name = node.dataset.icon as IconName;
    if (name in icons) node.innerHTML = icon(name);
  });
}
