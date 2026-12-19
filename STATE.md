# STATE – mobile.de Preisfilter

Stand: 2026-12-19

## Auftrag
Private Browser-Erweiterung: bei mobile.de nur Inserate mit „Sehr guter Preis“ zeigen (Atakan, 19.12.).

## Entscheidungen
- mobile.de hat einen versteckten URL-Filter `mpr` (VERY_GOOD_PRICE, GOOD_PRICE, REASONABLE_PRICE, INCREASED_PRICE, HIGH_PRICE), der nicht in der Filter-Oberfläche steht. Die Erweiterung hängt ihn an. Deshalb ist kein Nachladen von Seiten im Hintergrund nötig.
- Ausblenden auf der Seite gibt es nur als Ersatz, falls `mpr` wegfällt.
- Alles, was von mobile.de abhängt, steht in `extension/config.js`.

## Prüfung (19.12., echte Seiten, Code eingespritzt über den Agent-Browser)
- Alle PKW: 1.545.388 → 196.488 Treffer, 24/24 „Sehr guter Preis“.
- VW Golf: 237.977 → 29.349 Treffer, 24/24. Seite 2 behält den Filter, 20/20.
- „Gut und besser“: 82.767 Treffer, nur GOOD und VERY_GOOD.
- Ersatz ohne URL-Filter: 3 von 24 sichtbar, 21 ausgeblendet. Ausgeschaltet: 24/24 sichtbar.

## Offen
- Nicht geprüft: Laden über „Entpackt laden“ und das Popup im echten Chrome. Aktuelles Chrome ignoriert `--load-extension`, das ist ein Klick für Atakan.
- Nicht geprüft: Filter in der mobile.de-Oberfläche ändern, ohne dass die Seite neu lädt. Das ist abgedeckt durch die URL-Prüfung alle 500 ms.
