import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { UiLoader, UiLoaderMode } from '../../../shared/ui';
import { Language } from '../../appearance/enums/language.enum';
import { StorageKey } from '../../appearance/enums/storage-key.enum';
import { parseEnum } from '../../appearance/utils/parse-enum.util';
import { storage } from '../../appearance/services/storage.service';
import { flattenDictionary } from '../utils/flatten-dictionary.util';
import type { Dictionary } from '../types/dictionary.type';
import type { NestedDictionary } from '../types/nested-dictionary.type';
import type { I18nValue } from '../interfaces/i18n-value.interface';

const I18nContext = createContext<I18nValue | null>(null);

// Shown only for the moment before any dictionary has loaded.
const BOOT_TEXT: Record<Language, string> = { [Language.English]: 'Loading…', [Language.Arabic]: 'جارٍ التحميل…' };

async function fetchDictionary(lang: Language): Promise<Dictionary> {
  const response = await fetch(`${import.meta.env.BASE_URL}i18n/${lang}.json`, { cache: 'no-cache' });
  if (!response.ok) throw new Error(`i18n/${lang}.json: ${response.status}`);
  // The files are nested by area; the code asks for dotted keys.
  return flattenDictionary((await response.json()) as NestedDictionary) as Dictionary;
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Language>(() => parseEnum(Language, storage.read(StorageKey.Language), Language.English));
  const [dictionaries, setDictionaries] = useState<Partial<Record<Language, Dictionary>>>({});
  const requested = useRef(new Set<Language>());

  const ensure = useCallback((target: Language) => {
    if (requested.current.has(target)) return;
    requested.current.add(target);
    fetchDictionary(target)
      .then((dictionary) => setDictionaries((all) => ({ ...all, [target]: dictionary })))
      .catch((error: unknown) => {
        console.error(error);
        requested.current.delete(target);
        // English is the fallback for every missing word.
        setDictionaries((all) => ({ ...all, [target]: all[target] ?? {} }));
      });
  }, []);

  useEffect(() => {
    ensure(Language.English);
    ensure(lang);
  }, [ensure, lang]);

  const ready = dictionaries[lang] !== undefined && dictionaries[Language.English] !== undefined;
  // The language on screen: it changes only once its words have arrived, so nothing shows half translated.
  const [shown, setShown] = useState<Language | null>(null);

  useEffect(() => {
    if (!ready) return;
    setShown(lang);
    const html = document.documentElement;
    html.lang = lang;
    html.dir = lang === Language.Arabic ? 'rtl' : 'ltr';
  }, [lang, ready]);

  const value = useMemo<I18nValue>(() => {
    const lang = shown ?? Language.English;
    const dictionary = dictionaries[lang] ?? {};
    const fallback = dictionaries[Language.English] ?? {};
    // Western digits in Arabic too, as in ADAFSA documents.
    const locale = lang === Language.Arabic ? 'ar-AE-u-nu-latn' : 'en-GB';
    // Dates read dd.mm.yyyy in both languages (SRS-SS-AUTHZ B.6), with the time as hh:mm in Dubai time.
    const parts = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Dubai' });
    const pick = (iso: string) => Object.fromEntries(parts.formatToParts(new Date(iso)).map((x) => [x.type, x.value]));
    const dates = { format: (iso: string) => { const p = pick(iso); return `${p.day}.${p.month}.${p.year}`; } };
    const dateTimes = { format: (iso: string) => { const p = pick(iso); return `${p.day}.${p.month}.${p.year} ${p.hour}:${p.minute}`; } };
    const numbers = new Intl.NumberFormat(locale);
    return {
      lang,
      isRtl: lang === Language.Arabic,
      setLang: (next) => {
        storage.write(StorageKey.Language, next);
        setLangState(next);
      },
      t: (key, params) => {
        let text = dictionary[key] ?? fallback[key] ?? key;
        if (params) for (const [name, v] of Object.entries(params)) text = text.replaceAll(`{${name}}`, String(v));
        return text;
      },
      local: (text) => text[lang] || text.en,
      formatDate: (iso) => dates.format(iso),
      formatDateTime: (iso) => dateTimes.format(iso),
      formatNumber: (n) => numbers.format(n),
    };
  }, [shown, dictionaries]);

  if (shown === null) return <UiLoader label={BOOT_TEXT[lang]} mode={UiLoaderMode.Screen} />;

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const value = useContext(I18nContext);
  if (!value) throw new Error('useI18n needs I18nProvider');
  return value;
}
