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
Codemagic macht aus dem Ordner `extension` eine kleine iOS-App mit Safari-Erweiterung und baut daraus eine Ad-hoc-IPA (`codemagic.yaml`, Workflow `safari-adhoc`). Ein Mac ist nicht nötig.
1. Das iPhone muss vor dem ersten Build im Apple-Developer-Konto registriert sein, sonst lässt sich die App nicht installieren.
2. In Codemagic den Build starten und die IPA herunterladen.
3. Die IPA installieren, z. B. über Diawi (Link in Safari auf dem iPhone öffnen) oder Sideloadly per USB.
4. Auf dem iPhone unter Einstellungen → Apps → Safari → Erweiterungen „Preisfilter“ einschalten und für suchen.mobile.de erlauben.

Das Ad-hoc-Profil läuft nach einem Jahr ab. Dann einfach neu bauen.

Icons neu zeichnen: `node tools/make-icons.mjs`.

## Wenn mobile.de etwas ändert
Alle Annahmen über die Seite stehen in `extension/config.js`: den Parameter, die Seitenadresse, die Inserat-Karten und die Bewertungstexte.
