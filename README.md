# Watisbiznes
## WATIS - Gra o przetrwanie na stacji

Projekt wewnętrzny, poufny. Nie publikować materiałów ani danych bez zgody właściciela.
Gra przeglądarkowa dla 2-4 osób, inspirowana Eurobiznesem. Wszystkie wartości są fikcyjne.

Status: v0.2.0-alpha - kanoniczne dane, reguły i silnik rozgrywki. Interfejs i multiplayer nie są jeszcze wdrożone.

Źródło: MASTER v1.0 z 10.12.2026 i dostarczone grafiki. Reguły tekstowe mają pierwszeństwo nad grafiką.
- `src/data.mjs`: kanoniczne pola, stawki, talie.
- `src/rules.mjs`: czyste reguły i plany efektów kart, niezależne od UI.
- `src/engine.mjs`: serializowalny silnik gry (tury, aukcje, długi, handel, karty, bankructwa).
- `tests/`: testy.
- `docs/`: decyzje projektowe i audyt.

Docelowo: prywatne pokoje, kod zaproszenia, serwerowy autorytatywny stan, synchronizacja, reconnect, interfejs mobilny.
Nie umieszczać sekretów ani oryginalnej dokumentacji służbowej w publicznym hostingu.

## Testy
Node.js 20+: `npm test` (bez zależności). 215 asercji reguł z v0.1, 20 asercji scenariuszy v0.2, 180 partii botów, 113397 poleceń, wszystkie 32 karty w symulacjach. Testy wykonano w V8 na kodzie odczytanym z repozytorium. Szczegóły: `docs/TEST_REPORT_V02.json`. Node/CI i testy wieloklientowe pozostają odrębnymi etapami.

## Następny etap
Lokalna przeglądarkowa wersja hot-seat: plansza 40 pól, panel decyzji, aukcje, zarządzanie majątkiem i dziennik. Dopiero potem adapter sieciowy, prywatny deployment i testy wieloklientowe. Nie udostępniać klientom stanu RNG, przyszłych kart ani funkcji zakończenia czasowego bez autoryzacji serwerowej.
