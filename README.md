# Watisbiznes
## WATIS - Gra o przetrwanie na stacji

Projekt wewnętrzny, poufny. Nie publikować materiałów ani danych bez zgody właściciela.
Gra przeglądarkowa dla 2-4 osób, inspirowana Eurobiznesem. Wszystkie wartości są fikcyjne.

Status: v0.1.0-alpha - kanoniczne dane i czyste reguły. Maszyna stanów rozgrywki, interfejs i multiplayer nie są jeszcze wdrożone.

Źródło: MASTER v1.0 z 10.12.2026 i dostarczone grafiki. Reguły tekstowe mają pierwszeństwo nad grafiką.
- `src/data.mjs`: kanoniczne pola, stawki, talie.
- `src/rules.mjs`: czyste reguły i plany efektów kart, niezależne od UI.
- `tests/`: testy.
- `docs/`: decyzje projektowe i audyt.

Docelowo: prywatne pokoje, kod zaproszenia, serwerowy autorytatywny stan, synchronizacja, reconnect, interfejs mobilny.
Nie umieszczać sekretów ani oryginalnej dokumentacji służbowej w publicznym hostingu.

## Testy
Node.js 20+: `npm test` (bez zależności). 215 asercji przeszło w środowisku roboczym na definicjach funkcji zapisanych do repozytorium; pełny test Node/CI i symulacje rozgrywki pozostają do wykonania.
