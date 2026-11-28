// TIANMING: THREE STARS OF FROST — Bespoke Song-Dynasty Inline SVG Iconography
// Zero raw system emojis anywhere in the UI: crisp monochrome/tinted stroke-art icons.

const PATHS = {
  play: '<polygon points="6,4 19,12 6,20" fill="currentColor" stroke="none"/>',
  pause: '<rect x="5" y="4" width="4.5" height="16" rx="1" fill="currentColor" stroke="none"/><rect x="14.5" y="4" width="4.5" height="16" rx="1" fill="currentColor" stroke="none"/>',
  heroes: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19c0-3 2.5-5 5.5-5s5.5 2 5.5 5"/><circle cx="16.5" cy="9.5" r="2.5"/><path d="M16.5 14.5c2.2 0 4 1.5 4 4"/>',
  share: '<path d="M12 15V4"/><path d="M8 8l4-4 4 4"/><path d="M5 13v6a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19v-6"/>',
  speaker: '<polygon points="4,9 9,9 14,5 14,19 9,15 4,15" fill="currentColor" stroke="none"/><path d="M17.2 8.8a4.5 4.5 0 0 1 0 6.4"/><path d="M19.8 6.4a8 8 0 0 1 0 11.2"/>',
  speakerOff: '<polygon points="4,9 9,9 14,5 14,19 9,15 4,15" fill="currentColor" stroke="none"/><path d="M17 9l5 6"/><path d="M22 9l-5 6"/>',
  wave: '<path d="M4 12h2"/><path d="M8 8v8"/><path d="M12 5v14"/><path d="M16 8v8"/><path d="M20 11v2"/>',
  music: '<path d="M9 17.5V6l11-2v11.5"/><circle cx="6.5" cy="17.5" r="2.5"/><circle cx="17.5" cy="15.5" r="2.5"/>',
  mic: '<rect x="9" y="3.5" width="6" height="10.5" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0"/><path d="M12 18v3"/><path d="M8.5 21h7"/>',
  log: '<path d="M4.5 6.5A2 2 0 0 1 6.5 4.5h11a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H10l-4.5 3.5v-3.5h-1z"/><path d="M8.5 9h7"/><path d="M8.5 12.5h5"/>',
  guide: '<path d="M4.5 5.5A2.5 2.5 0 0 1 7 3.5h12.5v16H7a2.5 2.5 0 0 0-2.5 2"/><path d="M4.5 5.5v14"/><path d="M8.5 8h7"/><path d="M8.5 11.5h7"/><path d="M8.5 15h4.5"/>',
  flame: '<path d="M12 3c2.5 3 5.5 5.6 5.5 10a5.5 5.5 0 1 1-11 0c0-2.3 1.2-4.6 2.5-6.2.4 1.6 1.2 2.4 2 2.6-.3-2.5.4-4.7 1-6.4z" fill="currentColor" fill-opacity="0.22"/><path d="M12 11.5c1.2 1.4 2.2 2.6 2.2 4.3a2.2 2.2 0 0 1-4.4 0c0-1 .5-2 1.2-2.8"/>',
  camp: '<path d="M12 4.5c2 2.3 4.2 4.5 4.2 7.5a4.2 4.2 0 1 1-8.4 0c0-1.9 1-3.6 2-4.8.4 1.3 1 2 1.7 2.1-.2-1.8.2-3.4.5-4.8z" fill="currentColor" fill-opacity="0.24"/><path d="M4.5 20l15-3.5"/><path d="M19.5 20l-15-3.5"/>',
  shield: '<path d="M12 3.2L5 6v5.5c0 4.6 3 8.1 7 9.5 4-1.4 7-4.9 7-9.5V6l-7-2.8z" fill="currentColor" fill-opacity="0.18"/>',
  cross: '<rect x="10" y="4.5" width="4" height="15" rx="1" fill="currentColor" stroke="none"/><rect x="4.5" y="10" width="15" height="4" rx="1" fill="currentColor" stroke="none"/>',
  alert: '<path d="M12 4L3.5 19h17L12 4z" fill="currentColor" fill-opacity="0.16"/><path d="M12 9.5v4.5"/><circle cx="12" cy="16.6" r="0.9" fill="currentColor" stroke="none"/>',
  sword: '<path d="M18.5 4.5L9.5 13.5"/><path d="M18.5 4.5l-4 .5-6.5 6.5 2.5 2.5 6.5-6.5.5-4z" fill="currentColor" fill-opacity="0.2"/><path d="M7.5 11.5l5 5"/><path d="M5.5 18.5l3.5-3.5"/>',
  crossedSwords: '<path d="M5 5l14 14"/><path d="M19 5L5 19"/><path d="M14.5 5H19v4.5"/><path d="M9.5 5H5v4.5"/><path d="M7.5 14l2.5 2.5"/><path d="M16.5 14l-2.5 2.5"/>',
  crown: '<path d="M3.5 17.5L5.5 7l4.5 4.5L12 5.5l2 6L18.5 7l2 10.5z" fill="currentColor" fill-opacity="0.22"/><path d="M4.5 20h15"/>',
  spark: '<path d="M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2z" fill="currentColor" stroke="none"/>',
  bolt: '<polygon points="13.5,3 5.5,13 11.5,13 10.5,21 18.5,11 12.5,11" fill="currentColor" stroke="none"/>',
  eye: '<path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z"/><circle cx="12" cy="12" r="2.8" fill="currentColor" stroke="none"/>',
  lock: '<rect x="5.5" y="10.5" width="13" height="9.5" rx="2" fill="currentColor" fill-opacity="0.16"/><path d="M8.5 10.5V7.8a3.5 3.5 0 0 1 7 0v2.7"/>',
  unlock: '<rect x="5.5" y="10.5" width="13" height="9.5" rx="2" fill="currentColor" fill-opacity="0.16"/><path d="M8.5 10.5V7.8a3.5 3.5 0 0 1 6.4-2"/>',
  key: '<circle cx="8" cy="12" r="3.5"/><path d="M11.5 12H20"/><path d="M16.5 12v3"/><path d="M19.5 12v2.4"/>',
  refresh: '<path d="M19.5 11a7.5 7.5 0 1 1-2.2-5.3"/><path d="M19.5 4.5v5h-5"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  target: '<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2.5" fill="currentColor" stroke="none"/>',
  hourglass: '<path d="M6.5 4h11"/><path d="M6.5 20h11"/><path d="M7.5 4c0 4 4.5 5.5 4.5 8s-4.5 4-4.5 8"/><path d="M16.5 4c0 4-4.5 5.5-4.5 8s4.5 4 4.5 8"/>',
  arrowDown: '<path d="M12 5v14"/><path d="M7 14l5 5 5-5"/>',
  compass: '<circle cx="12" cy="12" r="8.5"/><polygon points="15.5,8.5 13.2,13.2 8.5,15.5 10.8,10.8" fill="currentColor" stroke="none"/>',
  scroll: '<path d="M6.5 4.5h11a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2z"/><path d="M8.5 9h7"/><path d="M8.5 12.5h7"/><path d="M8.5 16h4"/>',
  chevRight: '<path d="M9.5 6l6 6-6 6"/>',
  chevLeft: '<path d="M14.5 6l-6 6 6 6"/>',
  close: '<path d="M6 6l12 12"/><path d="M18 6L6 18"/>',
};

export function icon(name, size = 14, cls = "") {
  const inner = PATHS[name] || PATHS.spark;
  return `<svg class="tm-icon ${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
}
