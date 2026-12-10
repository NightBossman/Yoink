# Effort: pętla {{N}}

**To nie jest instrukcja dla agentów. Kierownik i pomocnicy pomijają ten plik.** To ściągawka właściciela: jedna linia to jedna rozmowa, czyli jeden etap.

**Poziomy:** niski (`low`), średni (`medium`), wysoki (`high`), bardzo wysoki (`xhigh`), maksymalny (`max`), tak jak w ustawieniu effortu w Claude Code.

**Eskalacja:** jeśli etap nie domknie się na proponowanym effortcie (testy nie przechodzą, agent krąży w kółko), powtórz go o poziom wyżej albo mocniejszym modelem tej samej rodziny.

**Kryteria oceny:** nowość (nowy system czy rozszerzenie wzorca), sprzężenie z istniejącymi systemami, niejednoznaczność opisu, ryzyko (zapis wycinków, czas, cudze strony, podpis Mozilli), trudność debugowania (wydajność, dźwięk, zachowanie Firefoksa, którego dokumentacja nie opisuje).

## K01 · {{NAZWA_KATEGORII}}

| Etap | Zakres | Effort | Dlaczego | Alternatywa |
|---|---|---|---|---|
| E01 | {{NAZWA}} | {{POZIOM}} | {{JEDNO_ZDANIE}} | {{GDY_WYBOR_REALNY_ALBO_PUSTE}} |

---

Razem: {{N}} rozmów.
