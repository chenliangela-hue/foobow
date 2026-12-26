// What stays on this device. Every read is checked, because storage can be blocked, full or edited by hand.
import { destination, child } from './site.mjs';
const VISITS = 'foobow.visits.v1', CHOICES = 'foobow.site.v1';
const FIELDS = { light: ['system', 'day', 'night'], text: ['regular', 'large'], motion: ['gentle', 'none'] };
const read = (key, spare) => { try { return JSON.parse(localStorage.getItem(key)) ?? spare; } catch { return spare; } };
const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; } };
export const cleanVisits = rows => (Array.isArray(rows) ? rows : []).filter(v => v && /^\d{4}-\d\d-\d\d$/.test(v.date) && child(destination('map'), v.place, true));
export const cleanChoices = v => Object.fromEntries(Object.entries(FIELDS).map(([k, allowed]) => [k, allowed.includes(v?.[k]) ? v[k] : allowed[0]]));
export const visits = () => cleanVisits(read(VISITS, []));
export const removeVisit = i => { const rows = read(VISITS, []), gone = cleanVisits(rows)[i]; return !gone || write(VISITS, rows.filter(v => v !== gone)); };
export const forgetVisits = () => { try { localStorage.removeItem(VISITS); } catch { /* nothing kept */ } };
export const choices = () => cleanChoices(read(CHOICES, {}));
export const choose = change => write(CHOICES, { ...choices(), ...change });
export const language = () => { try { return localStorage.getItem('foobow.locale.v1'); } catch { return null; } };
export const speak = l => { try { localStorage.setItem('foobow.locale.v1', l); } catch { /* this visit only */ } };
