// The tablet: every menu in the game runs on it. This file holds the app icons and the frame's markup.
const g = (d, f = 'none') => `<path d="${d}" fill="${f}"/>`;
const APPS = {
  Inventory: ['#e0852a', g('M6 9h12l1 11H5z') + g('M9 9V7a3 3 0 0 1 6 0v2')],
  Equipment: ['#5b7c99', g('M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z') + g('M12 8v7M9 11h6')],
  Quests: ['#d8a020', g('M6 4h12v16H6z') + g('M9 9h6M9 12.5h6M9 16h4')],
  Spells: ['#7a4ad8', g('M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2z') + g('M19 17v4M17 19h4')],
  Skills: ['#2f8f5b', g('M5 20V12M10 20V7M15 20v-6M20 20V4')],
  Implants: ['#c0385a', g('M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z') + g('M8 12h2l1.5-3 2 5 1-2H17')],
  Garage: ['#2a78c8', g('M4 15l1.8-5.2A2.5 2.5 0 0 1 8.2 8h7.6a2.5 2.5 0 0 1 2.4 1.8L20 15v3H4z') + g('M4 15h16M7.5 18v2M16.5 18v2')],
  Jobs: ['#1d9a8a', g('M4 8h16v11H4z') + g('M9 8V5h6v3M4 13h16')],
  Stats: ['#51606e', g('M12 4a8 8 0 1 0 8 8h-8z') + g('M15 3.5A8 8 0 0 1 20.5 9H15z')],
  'Local map': ['#3f8f3a', g('M12 21s6-6 6-11a6 6 0 1 0-12 0c0 5 6 11 6 11z') + g('M12 8.2a2 2 0 1 0 0 4 2 2 0 0 0 0-4z')],
  'World map': ['#2b6f8f', g('M4 6l5-2 6 2 5-2v14l-5 2-6-2-5 2z') + g('M9 4v14M15 6v14')],
  Renown: ['#b8862a', g('M7 4h10v5a5 5 0 0 1-10 0z') + g('M7 6H4c0 3 1.5 4.5 3.5 5M17 6h3c0 3-1.5 4.5-3.5 5M12 14v4M8 20h8')],
  Bestiary: ['#8f3a2a', g('M5 5l3 4h8l3-4v9l-4 6H9l-4-6z') + g('M9 13h1.5M13.5 13H15M10.5 17h3')],
  Alchemy: ['#6a9a2a', g('M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3') + g('M8.5 3h7M7.5 14.5h9')],
  Transmute: ['#a05ac0', g('M5 9h12l-3-3M19 15H7l3 3')],
  Blessings: ['#c8963a', g('M4 20h16M6 20V10M10 20V10M14 20V10M18 20V10M3 10l9-6 9 6z')],
  Options: ['#4a5560', g('M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z') + g('M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1')],
  Help: ['#3a6ad0', g('M9 9a3 3 0 1 1 4.5 2.6c-1 .6-1.5 1.2-1.5 2.4') + g('M12 17.5v.5')],
};
export const appIcon = k => { const a = APPS[k] ?? APPS.Options; return `<span class="aic" style="--a:${a[0]}"><svg viewBox="0 0 24 24" aria-hidden="true">${a[1]}</svg></span>`; };
export const HOME_ICON = '<span class="aic" style="--a:#ffb02e"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z" fill="none"/></svg></span>';
export const APP_LIST = Object.keys(APPS);
