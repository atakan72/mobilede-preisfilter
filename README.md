# mobile.de Preisfilter

Chrome/Edge-Erweiterung: zeigt bei mobile.de nur Inserate mit **„Sehr guter Preis“** (umschaltbar auf „Gut und besser“).

## So funktioniert es
mobile.de hat einen **versteckten Filter** für die Preisbewertung. Er steht nicht in der Filterliste, funktioniert aber über die URL:

```
https://suchen.mobile.de/fahrzeuge/search.html?...&mpr=VERY_GOOD_PRICE
```

Für mehrere Stufen hängt man `mpr` mehrmals an, z. B. `&mpr=VERY_GOOD_PRICE&mpr=GOOD_PRICE`. Die Erweiterung hängt den Parameter an jede Ergebnisseite automatisch an. Trefferzahl, Sortierung und Blättern laufen dann ganz normal über mobile.de.

Falls mobile.de den Parameter einmal abschafft, blendet die Erweiterung alle Inserate ohne passende Bewertung direkt auf der Seite aus.

## Installieren (ohne Zertifikat, ohne Store)
1. `chrome://extensions` öffnen (Edge: `edge://extensions`).
2. Oben rechts den **Entwicklermodus** einschalten.
3. **„Entpackt laden“** klicken und den Ordner `extension` wählen.
4. Die Erweiterung über das Puzzle-Symbol anpinnen. Im Popup: An/Aus, „Sehr gut“ oder „Gut und besser“.

## iPhone (Safari)
Bei jedem Push auf `extension/**` baut GitHub Actions (`.github/workflows/ios.yml`) eine unsignierte IPA. Das Repo ist öffentlich, die Mac-Runner kosten also nichts. Das Ergebnis ist das Artefakt `Preisfilter-ios-<Lauf>`, 90 Tage gültig.
Der eSign-Server (`GH_ARTIFACTS` in `esign-server/lib.py`) holt die neueste IPA ab, signiert sie mit eigenen Profilen (App und Erweiterung je eines) und meldet Updates per Push.
1. Auf dem iPhone in der Signieren-App oder auf der Webseite im Tab Apps bei „Preisfilter“ auf Installieren tippen.
2. Einstellungen → Apps → Safari → Erweiterungen → „Preisfilter“ einschalten und für suchen.mobile.de erlauben.

Icons neu zeichnen: `node tools/make-icons.mjs`.

## Wenn mobile.de etwas ändert
Alle Annahmen über die Seite stehen in `extension/config.js`: den Parameter, die Seitenadresse, die Inserat-Karten und die Bewertungstexte.
