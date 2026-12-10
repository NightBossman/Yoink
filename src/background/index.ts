// Tło dodatku jako strona zdarzeń (RZ-03): Firefox wczytuje je przy zdarzeniu i usypia po bezczynności.
// Słuchaczy zdarzeń rejestruje się tutaj, synchronicznie, na najwyższym poziomie pliku; stan trzyma baza albo storage.
import { liveSettings } from '@/data/settings/live';

// Żywa kopia ustawień zaczyna nasłuch storage przy starcie tła, więc tło zna każdą zmianę ustawień (DN-10).
liveSettings();
