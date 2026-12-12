// Tło dodatku jako strona zdarzeń (RZ-03): Firefox wczytuje je przy zdarzeniu i usypia po bezczynności.
// Słuchaczy zdarzeń rejestruje się tutaj, synchronicznie, na najwyższym poziomie pliku; stan trzyma baza albo storage.
// Instalacja i aktualizacja rejestrują menu i otwierają bazę, żeby migracja nie czekała na pierwsze zgarnięcie.
import { createConnection } from '@/data/connection';
import { liveSettings } from '@/data/settings/live';
import { listenForEvents, publish } from '@/messages/bus';
import { now } from '@/time';
import { followMenuSetting, onMenuClicked, onMenuShown, registerMenus } from './menus';

// Żywa kopia ustawień zaczyna nasłuch storage przy starcie tła, więc tło zna każdą zmianę ustawień (DN-10).
const live = liveSettings();
const database = createConnection();
listenForEvents();

live.onSettingChanged(({ key }) => {
  void followMenuSetting(key);
});

browser.runtime.onInstalled.addListener(({ reason }) => {
  void registerMenus();
  database.open().catch(reportError);
  if (reason === 'install') {
    publish({ kind: 'addonInstalled', at: now().at, version: browser.runtime.getManifest().version });
  }
});

browser.runtime.onStartup.addListener(() => {
  void registerMenus();
});

browser.menus.onShown.addListener((info) => {
  void onMenuShown(info);
});

browser.menus.onClicked.addListener((info) => {
  onMenuClicked(info).catch(reportError);
});
