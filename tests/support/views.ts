// Widoki dodatku i profile ekranu, na których oglądają je testy stron i zrzuty (TE-11, WG-15).
// Nowy widok dopisujesz tutaj, a jego adres bierzesz z manifestu albo z konfiguracji budowania.
import manifest from '@/manifest.json' with { type: 'json' };

/** Profil ekranu z TE-11: nazwa pliku zrzutu i obszar strony w pikselach CSS. */
export interface ScreenProfile {
  name: string;
  width: number;
  height: number;
}

/** Okienko spod ikony ma jeden rozmiar, a karty dodatku trzy szerokości okna. */
export const SCREEN_PROFILES = {
  popup: [{ name: 'okienko', width: 560, height: 420 }],
  card: [
    { name: 'karta-1080p', width: 1920, height: 950 },
    { name: 'karta-polowa', width: 950, height: 950 },
    { name: 'karta-720p', width: 1280, height: 600 },
  ],
} satisfies Record<string, ScreenProfile[]>;

/** Widok dodatku: nazwa w zrzutach, adres względem korzenia dodatku i rodzaj profili. */
export interface AddonView {
  name: string;
  path: string;
  kind: keyof typeof SCREEN_PROFILES;
}

export const VIEWS: AddonView[] = [{ name: 'ustawienia', path: manifest.options_ui.page, kind: 'card' }];
