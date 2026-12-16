# Audyt i decyzje - v0.1.0-alpha
Data: 2026-12-16. Źródło: MASTER v1.0 (10.12.2026), arkusze kart i plansze.
Status: decyzje robocze dla wersji cyfrowej; nie są dowodem zakończonych testów multiplayer.

## Zweryfikowane dane
40 pól w kolejności 1-40, 22 stacje, 8 grup (2/3/3/3/3/3/3/2), 4 zaplecza, 2 infrastruktury, 16 AWARIA + 16 KONTROLA. Wszystkie hipoteki stacji = połowa ceny. Stawki rosną wraz z poziomem modernizacji. Ceny z MASTER zachowane.

## Niezgodności i korekty
| ID | Problem | Decyzja | Priorytet |
|---|---|---|---|
| G01 | Pierwsza plansza ma inną listę stacji i talie | Wycofana; tylko referencja historyczna | P1 |
| G02 | Nowsza plansza: brak START, Słupca zajmuje narożnik | Renderować 40 pól z danych, START na narożniku 1, Słupca na 40 | P1 |
| G03 | Olkusz w MASTER ma starszą postać | Użyć dostarczonego wariantu z kaskiem i różowymi goglami | P2 |
| G04 | A08 na grafice pomija efekt pola docelowego | Dopisać: wykonaj efekt pola, bez premii START | P1 |
| G05 | K15 ma błąd językowy | „Inspektor znalazł jeden drobiazg” | P2 |
| G06 | K12 nie wskazuje kierunku | Następna KONTROLA w kierunku ruchu, START normalnie | P1 |
| G07 | A07/K11: niejasny efekt docelowy | Rozpatrzyć Dział Techniczny jak zwykłe pole, bez START | P1 |
| G08 | A14 nie definiuje czasu ani zaokrąglenia | Jednorazowe zlecenie na najbliższą AWARIĘ wskazanego rywala; połowa faktycznej opłaty bezpośrednio z karty, zaokrąglona w dół, max 75 W; zero jeśli brak opłaty; wygasa po bankructwie jednej strony | P1 |
| G09 | A16/K16 niejasny zakres anulowania | Opcjonalne użycie przed pobraniem opłaty; A16 tylko własna bezpośrednia opłata z AWARII <=150 W albo wyjście z serwisu; K16 tylko własna bezpośrednia opłata z KONTROLI. Nie anulują czynszu ani innych graczy | P1 |
| G10 | K14 brak uprawnionego rywala | Brak efektu, jeżeli wszyscy rywale czekają na serwis | P1 |
| G11 | Rewersy i pionki | Osobne grafiki opcjonalne w online; etykiety zastępcze do czasu wdrożenia | P3 |
| G12 | „1 pole” na zapleczu i „4 x kostki” na infrastrukturze | „1 aktywna karta zaplecza” i „4 × suma dwóch kostek”; analogicznie pozostałe | P2 |

## Reguły cyfrowe (uzupełnienia, niezmienione stawki MASTER)
- 2-4 osoby, 1500 W na osobę. Kolejność: losowanie serwerowe (równoważne ponawianiu remisowych rzutów).
- Serwer automatycznie pobiera należności. Nie ma obowiązku ręcznego upominania się.
- Tura: ruch i pełne rozpatrzenie pola, opcjonalne zarządzanie/handel; dodatkowy rzut po dublecie lub A10. Nie kumulować obu dodatkowych rzutów. Trzeci kolejny dublet: serwis bez ruchu i START. Rzuty zdarzeń jedną kostką nie zmieniają licznika.
- Pole 11 przy normalnym wejściu: odwiedziny, bez kary. Zesłanie: koniec tury, blokada ruchu. Gracz nadal pobiera utargi. Wyjście: 50 W przed rzutem, A16 lub dublet; przy wyjściu dubletem nie ma dodatkowego rzutu; trzecia nieudana próba oznacza obowiązkowe 50 W i ruch ostatnią sumą.
- Zakup dotyczy wszystkich 28 własności. Odmowa: aukcja od 1 W, wszyscy wypłacalni gracze włącznie z odmawiającym. Pas jest ostateczny. Oferty całkowite, nie większe niż gotówka; zwycięzca płaci ostatnią cenę. Brak ofert = wolne pole.
- Modernizacje: pełna grupa bez hipotek; różnica poziomów max 1, poziom 5 = Premium. Koszt Premium = koszt jednej modernizacji, zwrot czterech znaczników do banku. Limit banku 40 modernizacji / 12 Premium. Sprzedaż Premium wymaga dostępnych czterech znaczników, zwrot połowy kosztu jednego poziomu. Poziomy sprzedaje się równomiernie.
- Hipoteka: żadnych ulepszeń w całej grupie, brak utargu na obciążonym polu. Podwójny utarg i mnożniki techniczne liczą wyłącznie nieobciążone aktywa; zniżki A03/A06 i bonus A11 tylko aktywna własność. Wykup: sufit(hipoteka × 1,10) w pełnych W.
- Handel: wyłącznie gotówka, własności bez ulepszeń w grupie oraz A16/K16. Zakaz pożyczek, sald ujemnych i handlu bez zgody drugiej strony. Hipoteka przechodzi bez dodatkowej opłaty przy transferze, odsetki przy wykupie.
- Należność większa od gotówki: faza długu, bez następnego rzutu; sprzedaż ulepszeń, hipoteki, ewentualnie handel, następnie spłata lub bankructwo. Bankructwo wobec gracza: przekazanie pozostałej gotówki i własności z zachowaniem hipoteki; wobec banku: zwrot własności do banku, ponowna dostępność do zakupu. Karty zachowane wracają na spód talii. Ostatni aktywny gracz wygrywa.
- Czasowy wariant 90 min: zakończyć bieżącą pełną rundę, uwzględniając długi i aukcje. Majątek = gotówka + ceny zakupu własności minus kwota wykupu hipotek + 50% kosztów wszystkich poziomów ulepszeń. Remis: wspólne zwycięstwo.
- Talie tasowane raz; karty użyte na spód; A16/K16 poza talią do użycia lub bankructwa. Każde przesunięcie rozpatruje pole docelowe poza przymusowym serwisem. A08 ruch wstecz bez START. K12 następne pole w przód, z premią START. Dojazd A07/K11 bez START. Brak cyklu w pojedynczym łańcuchu, ponieważ karta wyjęta pozostaje poza talią aż do zakończenia efektu docelowego.
- Infrastruktura przy ruchu z karty: ostatnia suma dwóch kostek ruchu, nie dodatkowy rzut zdarzenia. Wartości są fikcyjne.

## Plan testów / wdrożenia
1. Walidacja danych, reguły czyste, testy wszystkich 32 kart.
2. Maszyna stanów: ruch, decyzje, aukcja, dług, handel, koniec tury; deterministyczne symulacje 2/3/4 graczy.
3. Interfejs planszy i kart, responsywność, lokalny hot-seat.
4. Autorytatywny backend pokojów, walidacja tożsamości i poleceń, blokady współbieżności, idempotencja, reconnect.
5. Testy wieloklientowe, balans (czas gry, wygrane per pozycja, płynność, bankructwa), poprawki i prywatny deployment.

## Uzupełnienie v0.2
- Awaryjna likwidacja grupy w fazie niespłaconego długu: jeżeli grupa posiada Premium i bank ma mniej niż 4 zwykłe modernizacje, właściciel może jednorazowo sprzedać wszystkie ulepszenia tej grupy za połowę ich łącznego kosztu. Zapobiega blokadzie płynności przez wyczerpanie znaczników. Nie zmienia cen ani zwykłej ścieżki sprzedaży.
- Przy bankructwie przymusowa likwidacja ulepszeń za połowę kosztu nie wymaga dostępności znaczników; przy możliwości pełnej spłaty z majątku bankructwo jest niedozwolone.
- Limit rund w testach jest techniczny i nie oznacza 90 minut. Zakończenie czasowe wywołuje wyłącznie zaufany serwer w przyszłym adapterze online.

## Aktualizacja v0.4 – nadrzędna
Wiążąca instrukcja: `INSTRUKCJA_GRACZA_V04.md`. Zastępuje wcześniejsze ustalenia dotyczące limitu znaczników, aukcji, budowy, dobrowolnego handlu hipotecznego i bankructwa wobec banku. Raport testowy: `TEST_REPORT_V04.json`.
