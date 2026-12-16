// MASTER v1.0, pp. 5-7, 14-18. Fictional game values.
export const BOARD = [
  {
    "id": 1,
    "name": "START",
    "type": "start"
  },
  {
    "id": 2,
    "name": "Zabierzów",
    "group": "brown",
    "type": "station",
    "price": 60,
    "mortgage": 30,
    "rents": [
      2,
      10,
      30,
      90,
      160,
      250
    ],
    "groupRent": 4,
    "upgrade": 50
  },
  {
    "id": 3,
    "name": "KONTROLA",
    "type": "control"
  },
  {
    "id": 4,
    "name": "Olkusz",
    "group": "brown",
    "type": "station",
    "price": 60,
    "mortgage": 30,
    "rents": [
      4,
      20,
      60,
      180,
      320,
      450
    ],
    "groupRent": 8,
    "upgrade": 50
  },
  {
    "id": 5,
    "name": "Opłata środowiskowa",
    "type": "tax",
    "amount": 200
  },
  {
    "id": 6,
    "name": "Serwis Mobilny",
    "type": "support",
    "price": 200,
    "mortgage": 100
  },
  {
    "id": 7,
    "name": "Barcin",
    "group": "lightblue",
    "type": "station",
    "price": 100,
    "mortgage": 50,
    "rents": [
      6,
      30,
      90,
      270,
      400,
      550
    ],
    "groupRent": 12,
    "upgrade": 50
  },
  {
    "id": 8,
    "name": "AWARIA",
    "type": "failure"
  },
  {
    "id": 9,
    "name": "Dąbrowa Biskupia",
    "group": "lightblue",
    "type": "station",
    "price": 100,
    "mortgage": 50,
    "rents": [
      6,
      30,
      90,
      270,
      400,
      550
    ],
    "groupRent": 12,
    "upgrade": 50
  },
  {
    "id": 10,
    "name": "Inowrocław",
    "group": "lightblue",
    "type": "station",
    "price": 120,
    "mortgage": 60,
    "rents": [
      8,
      40,
      100,
      300,
      450,
      600
    ],
    "groupRent": 16,
    "upgrade": 50
  },
  {
    "id": 11,
    "name": "Czekaj na Serwis",
    "type": "wait"
  },
  {
    "id": 12,
    "name": "Poznań Ziębicka",
    "group": "pink",
    "type": "station",
    "price": 140,
    "mortgage": 70,
    "rents": [
      10,
      50,
      150,
      450,
      625,
      750
    ],
    "groupRent": 20,
    "upgrade": 100
  },
  {
    "id": 13,
    "name": "Energia Elektryczna",
    "type": "utility",
    "price": 150,
    "mortgage": 75
  },
  {
    "id": 14,
    "name": "Poznań Jawornicka",
    "group": "pink",
    "type": "station",
    "price": 140,
    "mortgage": 70,
    "rents": [
      10,
      50,
      150,
      450,
      625,
      750
    ],
    "groupRent": 20,
    "upgrade": 100
  },
  {
    "id": 15,
    "name": "Poznań Bałtycka",
    "group": "pink",
    "type": "station",
    "price": 160,
    "mortgage": 80,
    "rents": [
      12,
      60,
      180,
      500,
      700,
      900
    ],
    "groupRent": 24,
    "upgrade": 100
  },
  {
    "id": 16,
    "name": "Magazyn Części",
    "type": "support",
    "price": 200,
    "mortgage": 100
  },
  {
    "id": 17,
    "name": "Legnica",
    "group": "orange",
    "type": "station",
    "price": 180,
    "mortgage": 90,
    "rents": [
      14,
      70,
      200,
      550,
      750,
      950
    ],
    "groupRent": 28,
    "upgrade": 100
  },
  {
    "id": 18,
    "name": "KONTROLA",
    "type": "control"
  },
  {
    "id": 19,
    "name": "Lubin",
    "group": "orange",
    "type": "station",
    "price": 180,
    "mortgage": 90,
    "rents": [
      14,
      70,
      200,
      550,
      750,
      950
    ],
    "groupRent": 28,
    "upgrade": 100
  },
  {
    "id": 20,
    "name": "Złotoryja",
    "group": "orange",
    "type": "station",
    "price": 200,
    "mortgage": 100,
    "rents": [
      16,
      80,
      220,
      600,
      800,
      1000
    ],
    "groupRent": 32,
    "upgrade": 100
  },
  {
    "id": 21,
    "name": "Parking Cystern",
    "type": "parking"
  },
  {
    "id": 22,
    "name": "Konin Torowa",
    "group": "red",
    "type": "station",
    "price": 220,
    "mortgage": 110,
    "rents": [
      18,
      90,
      250,
      700,
      875,
      1050
    ],
    "groupRent": 36,
    "upgrade": 150
  },
  {
    "id": 23,
    "name": "AWARIA",
    "type": "failure"
  },
  {
    "id": 24,
    "name": "Konin Spółdzielców",
    "group": "red",
    "type": "station",
    "price": 220,
    "mortgage": 110,
    "rents": [
      18,
      90,
      250,
      700,
      875,
      1050
    ],
    "groupRent": 36,
    "upgrade": 150
  },
  {
    "id": 25,
    "name": "Konin Przemysłowa",
    "group": "red",
    "type": "station",
    "price": 240,
    "mortgage": 120,
    "rents": [
      20,
      100,
      300,
      750,
      925,
      1100
    ],
    "groupRent": 40,
    "upgrade": 150
  },
  {
    "id": 26,
    "name": "Dział Techniczny",
    "type": "support",
    "price": 200,
    "mortgage": 100
  },
  {
    "id": 27,
    "name": "Włocławek Polna",
    "group": "yellow",
    "type": "station",
    "price": 260,
    "mortgage": 130,
    "rents": [
      22,
      110,
      330,
      800,
      975,
      1150
    ],
    "groupRent": 44,
    "upgrade": 150
  },
  {
    "id": 28,
    "name": "Włocławek Jana Pawła II",
    "group": "yellow",
    "type": "station",
    "price": 260,
    "mortgage": 130,
    "rents": [
      22,
      110,
      330,
      800,
      975,
      1150
    ],
    "groupRent": 44,
    "upgrade": 150
  },
  {
    "id": 29,
    "name": "System Sprzedażowy / Łączność",
    "type": "utility",
    "price": 150,
    "mortgage": 75
  },
  {
    "id": 30,
    "name": "Włocławek Kazimierza Wielkiego",
    "group": "yellow",
    "type": "station",
    "price": 280,
    "mortgage": 140,
    "rents": [
      24,
      120,
      360,
      850,
      1025,
      1200
    ],
    "groupRent": 48,
    "upgrade": 150
  },
  {
    "id": 31,
    "name": "Awaria Główna",
    "type": "goWait"
  },
  {
    "id": 32,
    "name": "Wola Podłężna",
    "group": "green",
    "type": "station",
    "price": 300,
    "mortgage": 150,
    "rents": [
      26,
      130,
      390,
      900,
      1100,
      1275
    ],
    "groupRent": 52,
    "upgrade": 200
  },
  {
    "id": 33,
    "name": "Golina Kolonia",
    "group": "green",
    "type": "station",
    "price": 300,
    "mortgage": 150,
    "rents": [
      26,
      130,
      390,
      900,
      1100,
      1275
    ],
    "groupRent": 52,
    "upgrade": 200
  },
  {
    "id": 34,
    "name": "KONTROLA",
    "type": "control"
  },
  {
    "id": 35,
    "name": "Golina",
    "group": "green",
    "type": "station",
    "price": 320,
    "mortgage": 160,
    "rents": [
      28,
      150,
      450,
      1000,
      1200,
      1400
    ],
    "groupRent": 56,
    "upgrade": 200
  },
  {
    "id": 36,
    "name": "Ekipa Techniczna",
    "type": "support",
    "price": 200,
    "mortgage": 100
  },
  {
    "id": 37,
    "name": "AWARIA",
    "type": "failure"
  },
  {
    "id": 38,
    "name": "Strzałkowo",
    "group": "navy",
    "type": "station",
    "price": 350,
    "mortgage": 175,
    "rents": [
      35,
      175,
      500,
      1100,
      1300,
      1500
    ],
    "groupRent": 70,
    "upgrade": 200
  },
  {
    "id": 39,
    "name": "Pilna Naprawa",
    "type": "tax",
    "amount": 100
  },
  {
    "id": 40,
    "name": "Słupca",
    "group": "navy",
    "type": "station",
    "price": 400,
    "mortgage": 200,
    "rents": [
      50,
      200,
      600,
      1400,
      1700,
      2000
    ],
    "groupRent": 100,
    "upgrade": 200
  }
];
export const DECKS = {
  "A": [
    {
      "id": "A01",
      "title": "Pistolet nie odbija",
      "effect": "pay",
      "args": [
        75
      ]
    },
    {
      "id": "A02",
      "title": "Kawomat nie podaje mleka",
      "effect": "pay",
      "args": [
        50
      ]
    },
    {
      "id": "A03",
      "title": "Pylon po deszczu",
      "effect": "discount",
      "args": [
        75,
        13,
        25
      ]
    },
    {
      "id": "A04",
      "title": "Drzwi automatyczne żyją własnym życiem",
      "effect": "dieFailure",
      "args": []
    },
    {
      "id": "A05",
      "title": "LPG zgłasza problem",
      "effect": "pay",
      "args": [
        100
      ]
    },
    {
      "id": "A06",
      "title": "Wyciek paliwa",
      "effect": "discount",
      "args": [
        150,
        6,
        75
      ]
    },
    {
      "id": "A07",
      "title": "Zgłoszenie: NIE DZIAŁA",
      "effect": "move",
      "args": [
        26
      ]
    },
    {
      "id": "A08",
      "title": "Serwis pojechał na inną stację",
      "effect": "back",
      "args": [
        3
      ]
    },
    {
      "id": "A09",
      "title": "Awaria Główna",
      "effect": "goWait",
      "args": []
    },
    {
      "id": "A10",
      "title": "Reset pomógł",
      "effect": "extra",
      "args": [
        50
      ]
    },
    {
      "id": "A11",
      "title": "Część była na magazynie",
      "effect": "bonus",
      "args": [
        100,
        16,
        150
      ]
    },
    {
      "id": "A12",
      "title": "Naprawa gwarancyjna",
      "effect": "gain",
      "args": [
        150
      ]
    },
    {
      "id": "A13",
      "title": "Ajent ogarnął temat",
      "effect": "targetTransfer",
      "args": [
        50,
        50
      ]
    },
    {
      "id": "A14",
      "title": "Serwisant odbiera tylko tobie",
      "effect": "watch",
      "args": []
    },
    {
      "id": "A15",
      "title": "Szef zaakceptował kosztorys za pierwszym razem",
      "effect": "gain",
      "args": [
        200
      ]
    },
    {
      "id": "A16",
      "title": "Serwisant jednak przyjechał",
      "effect": "hold",
      "args": []
    }
  ],
  "K": [
    {
      "id": "K01",
      "title": "Odmierzacz przelewa",
      "effect": "pay",
      "args": [
        100
      ]
    },
    {
      "id": "K02",
      "title": "Odmierzacz nie dolewa",
      "effect": "pay",
      "args": [
        100
      ]
    },
    {
      "id": "K03",
      "title": "Zerwana plomba",
      "effect": "pay",
      "args": [
        125
      ]
    },
    {
      "id": "K04",
      "title": "Brak książki rewizyjnej",
      "effect": "pay",
      "args": [
        75
      ]
    },
    {
      "id": "K05",
      "title": "Niekompletna dokumentacja",
      "effect": "pay",
      "args": [
        75
      ]
    },
    {
      "id": "K06",
      "title": "Rewizja z uwagami",
      "effect": "pay",
      "args": [
        125
      ]
    },
    {
      "id": "K07",
      "title": "Legalizacja pozytywna",
      "effect": "gain",
      "args": [
        100
      ]
    },
    {
      "id": "K08",
      "title": "UDT bez uwag",
      "effect": "gain",
      "args": [
        100
      ]
    },
    {
      "id": "K09",
      "title": "Dokumentacja kompletna",
      "effect": "gain",
      "args": [
        100
      ]
    },
    {
      "id": "K10",
      "title": "Wszystkie odmierzacze w normie",
      "effect": "gain",
      "args": [
        150
      ]
    },
    {
      "id": "K11",
      "title": "Pilna rewizja",
      "effect": "move",
      "args": [
        26
      ]
    },
    {
      "id": "K12",
      "title": "Ponowna legalizacja",
      "effect": "nextControl",
      "args": []
    },
    {
      "id": "K13",
      "title": "Wspólny termin inspektora",
      "effect": "allPay",
      "args": [
        25,
        50
      ]
    },
    {
      "id": "K14",
      "title": "Ktoś nie przygotował stacji",
      "effect": "targetPay",
      "args": [
        75
      ]
    },
    {
      "id": "K15",
      "title": "Inspektor znalazł jeden drobiazg",
      "effect": "dieControl",
      "args": []
    },
    {
      "id": "K16",
      "title": "Wszystkie papiery są",
      "effect": "hold",
      "args": []
    }
  ]
};
export const CONFIG = Object.freeze({minPlayers:2,maxPlayers:4,initialCash:1500,startBonus:200,serviceFee:50,modernizations:32,premium:12,buildLimit:3});
