# WATISBIZNES - grafiki MASTER 2.0

Pakiet wewnętrzny. Nie publikować bez zgody właściciela.

Skopiować katalog `assets/` do głównego katalogu repozytorium. Pakiet nie nadpisuje kodu. `assets/watis/manifest.json` zawiera identyfikatory silnika, wymiary, źródła, współrzędne kadrowania i sumy SHA-256. Ścieżki są względne do katalogu repozytorium.

68 grafik: 1 plansza, 28 kart własności, 32 kart zdarzeń, 3 rewersy, 4 pionki z przezroczystością. Oznaczenia modernizacji, hipoteki i właścicieli będą renderowane programowo.

Karty zachowują oryginalne proporcje; stosować object-fit: contain. Dla pionków stosować WebP z alfa na kolorowym tle gracza. Mechanika i wartości pochodzą z src/data.mjs, nie z odczytu obrazów.

Nie wdrożono jeszcze interfejsu ani multiplayera.
