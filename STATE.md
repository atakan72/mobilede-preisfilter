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

- Chrome: Atakan hat die Erweiterung am 19.12. geladen, Popup und GLC-Suche laufen.
- Handy-Breite (390 px, Desktop-Browser): dieselben Karten und Labels, der Code passt. Ein vorgetäuschtes iPhone wird von mobile.de geblockt; das bewusst nicht umgangen.

## iOS (19.12.)
- Atakan will eine echte Safari-Erweiterung über seinen eSign-Server, ohne TestFlight. Codemagic und die Userscripts-App sind verworfen.
- Seine GitHub-Minuten sind aufgebraucht, deshalb ist das Repo öffentlich (Atakan-OK 19.12.). Öffentliche Repos bauen kostenlos.
- `ios.yml`: Das Packager-Tool erzeugt das Xcode-Projekt, Build unsigniert, Artefakt `Preisfilter-ios-<Lauf>`. Die App-ID muss angeglichen werden, weil das Tool sie aus dem App-Namen ableitet.
- Lauf 2 ist grün: 5 Web-Dateien in der .appex, Bundle `net.o3l.preisfilter`.
- eSign-Server: Repo in `GH_ARTIFACTS` (Commit 5af54b6, nur lokal, kein Remote), Selbsttest ok, Container neu gestartet.
  Der Preisfilter ist in der Bibliothek als `com.atakan.net.o3l.preisfilter`. App und `.Extension` haben je ein eigenes Profil, gültig bis 2027-12-09.

- Build 1.0 lief auf dem iPhone nicht: kein Filter, kein mpr. Build 3 (v1.1) bringt `globalThis.MPF`, `browser.*` mit Promise plus Rückfall auf Standardwerte, `*.mobile.de` und eine Statuszeile. Laut Atakan filtert er jetzt auf dem iPhone (19.12.). Welche der drei Änderungen es behoben hat, ist offen.

- Optik (19.12., Atakan wählte aus 3 Varianten): Popup A im iOS-Stil mit Viewport (ohne Viewport war es in Safari verkleinert), Icon „Preisschild grün“ (`tools/icon.svg`, `node tools/make-icons.mjs`), deutsche App-Startseite (`ios/`, wird im Workflow in die Packager-Vorlage eingesetzt). Statuszeile nur bei Problemen.
- eSign-Server läuft seit 19.12. auf dem Home-Lab (https://esign.lab.o3l.net, Code aus github.com/atakan72/esign-server). Er hat Build 5 selbst geholt und signiert.

## Offen
- Atakan: Build 5 auf dem iPhone installieren und die Optik ansehen.
- Idee: eine im Web gespeicherte Suche mit `mpr` in der mobile.de-App testen (Abgleich über das Konto).
