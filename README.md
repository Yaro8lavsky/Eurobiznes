# Watisbiznes
## WATIS - Gra o przetrwanie na stacji

Projekt wewnętrzny, poufny. Nie publikować materiałów ani danych bez zgody właściciela.
Gra przeglądarkowa dla 2-4 osób, inspirowana Eurobiznesem. Wszystkie wartości są fikcyjne.

Status: v0.4.0-alpha - lokalna wersja przeglądarkowa hot-seat dla 2-4 osób. Multiplayer internetowy i docelowa oprawa graficzna nie są jeszcze wdrożone.

Źródło: MASTER v1.0 z 10.12.2026 i dostarczone grafiki. Reguły tekstowe mają pierwszeństwo nad grafiką.
- `src/data.mjs`: kanoniczne pola, stawki, talie.
- `src/rules.mjs`: czyste reguły i plany efektów kart, niezależne od UI.
- `src/engine.mjs`: serializowalny silnik gry (tury, aukcje, długi, handel, karty, bankructwa).
- `index.html`, `web/`: interfejs gry, plansza i kontroler.
- `scripts/serve.mjs`: serwer lokalny (tylko 127.0.0.1).
- `tests/`: testy.
- `docs/`: decyzje projektowe i audyt.

Docelowo: prywatne pokoje, kod zaproszenia, serwerowy autorytatywny stan, synchronizacja, reconnect, interfejs mobilny.
Nie umieszczać sekretów ani oryginalnej dokumentacji służbowej w publicznym hostingu.

## Testy
Node.js 20+: `npm test` (bez zależności). 215 asercji reguł z v0.1, 20 asercji scenariuszy v0.2, 180 partii botów, 113397 poleceń, wszystkie 32 karty w symulacjach. Testy wykonano w V8 na kodzie odczytanym z repozytorium. Szczegóły: `docs/TEST_REPORT_V02.json`. Node/CI i testy wieloklientowe pozostają odrębnymi etapami.

## Uruchomienie lokalne (Windows)
W PowerShell, po zainstalowaniu Git i Node.js 20+:
```powershell
git clone https://github.com/Yaro8lavsky/Watisbiznes.git
Set-Location Watisbiznes
npm test
npm start
```
W drugim oknie: `Start-Process http://127.0.0.1:8080`. Jeśli repo już sklonowano, zamiast clone użyj git pull. W razie ograniczeń PowerShell użyj npm.cmd. Bez instalacji zależności. Serwer wyłącznie lokalny; nie publikować na GitHub Pages.

## v0.3 - weryfikacja
49 asercji widoków i mapowania akcji, 15 partii integracyjnych (2795 renderów), składnia kontrolera sprawdzona w V8. Nie przeprowadzono realnego testu DOM/kliknięć, zapisu w przeglądarce ani urządzenia mobilnego. Zapis localStorage jest tylko lokalny i nie jest bezpiecznym stanem multiplayer. Grafika CSS jest tymczasowa.

## Następny etap
Test przeglądarkowy (desktop i telefon), poprawki UX, zasoby graficzne WATIS, a następnie adapter autorytatywnego backendu pokojów. Nie ujawniać klientom RNG ani przyszłych kart. Lokalny tryb 90 minut liczy czas rzeczywisty, także po zamknięciu karty.

## Obowiązujące zasady v0.4
`docs/INSTRUKCJA_GRACZA_V04.md` jest aktualną instrukcją i zastępuje wcześniejsze ustalenia w razie rozbieżności. Zmieniono limit znaczników na 32, minimalną ofertę na 50% ceny, limit budowy na 3 w turze, aukcje przejętych własności, dobrowolny transfer hipoteki, spłatę długu majątkiem i opcjonalny szybki start. Zachowano reguły dubletów i serwisu z MASTER. Zapis v0.3 pozostaje oddzielony. Raport `docs/TEST_REPORT_V04.json`: 270 symulacji (180 standardowych i 90 szybkiego startu), 215+29+49 asercji oraz 15 rozgrywek integracyjnych. Nadal brak testów w prawdziwej przeglądarce i multiplayera.

## Analiza balansu i strategii (16.12.2026)
- `node scripts/analyze-traffic.mjs`: 40 partii neutralnych, 150 rund, 28 288 rzutów, 27 393 rozpatrzone pola. Dane: `docs/TRAFFIC_V04.json`.
- `node scripts/analyze-strategy.mjs`: 180 partii strategii, w tym 120 porównawczych (z handlem i bez) oraz 60 z trzema profilami płynności. Dane: `docs/STRATEGY_V04.json`.
- Dla 4 graczy handel skrócił średnią z 72,55 do 59,30 rundy i zwiększył odsetek zwycięstw przez eliminację z 35% do 75% (20 partii w każdej próbie, limit 80 rund). Wyniki są zależne od heurystyk botów; nie są pomiarem ludzkich rozgrywek.
- Decyzja: pozostawiamy obecne ceny, utargi i układ planszy. Najpierw wspieramy kompletowanie grup oraz handel.
- Interfejs: panel grup pokazuje kompletność, właścicieli brakujących stacji, hipoteki, możliwość negocjacji i nakłady potrzebne do poziomu 3. Dodano 8 testów tej funkcji (łącznie 57 asercji UI). Testy wykonano w V8, nie w przeglądarce.
- Skrypty strategiczne są narzędziami analitycznymi, nie przeciwnikami dostępnymi jeszcze w interfejsie.
