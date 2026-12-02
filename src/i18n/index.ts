import { useSyncExternalStore } from 'react';
import spanish from './es.json';
import english from './en.json';
export type Language = 'pt' | 'es' | 'en';
const key = 'occ-language';
let language: Language = (() => { try { const stored = window.localStorage.getItem(key); return stored === 'es' || stored === 'en' ? stored : 'pt'; } catch { return 'pt'; } })();
const listeners = new Set<() => void>();
export function setLanguage(next: Language) {
 language = next;
 try { window.localStorage.setItem(key, next); } catch { /* The language still works when storage is unavailable. */ }
 document.documentElement.lang = next === 'pt' ? 'pt-BR' : next;
 listeners.forEach(listener => listener());
}
export function useLanguage() {
 return useSyncExternalStore(listener => { listeners.add(listener); return () => { listeners.delete(listener); }; }, () => language);
}
export const locale = () => language === 'pt' ? 'pt-BR' : language;
const dictionaries: Record<Exclude<Language, 'pt'>, Record<string, string>> = { es: spanish, en: english };
const escape = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// One replacement pass prevents translated phrases from being translated twice.
const patterns = Object.fromEntries(Object.entries(dictionaries).map(([lang, dictionary]) => {
 const phrases = Object.keys(dictionary).filter(key => key !== dictionary[key]).sort((a,b) => b.length-a.length);
 return [lang, new RegExp(`(?<![\\p{L}])(?:${phrases.map(escape).join('|')})(?![\\p{L}])`, 'gu')];
}));
/** Translates display values only; identifiers, form data and stored records remain intact. */
export function tr<T>(value: T): T {
 if (language === 'pt' || typeof value !== 'string') return value;
 const dictionary = dictionaries[language];
 const result = dictionary[value] ?? value.replace(patterns[language], match => dictionary[match]);
 return result as T;
}
