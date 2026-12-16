# Sekretariatsguiden

Steg-för-steg-guide för matchklockan och IBIS i sekretariatet – Lomma FBC.
Statisk sida utan byggsteg, publicerad på <https://sekretariatsguiden.se/>.

## Filer

- `index.html`, `css/style.css`, `js/app.js` – själva sidan
- `sw.js` – service worker som gör sidan användbar offline
- `manifest.webmanifest`, `img/icon-*.png` – för att lägga sidan på hemskärmen
- `404.html`, `robots.txt` – felsida och instruktioner till sökmotorer

## Cacheversionen i sw.js

`sw.js` har en `VERSION` (t.ex. `'v21'`). Den **måste höjas** när en fil som
cachas ändras (`index.html`, `css/`, `js/`, `img/`, `fonts/`, manifestet),
annars kan besökare som varit inne förut få gamla filer ur cachen.

En git-hook gör det automatiskt vid varje commit. Slå på den en gång per klon:

```bash
git config core.hooksPath .githooks
```

Utan hooken: höj siffran för hand i samma commit som ändringen.

Lägger du till en ny fil som ska fungera offline, lägg också in den i `FILES` i `sw.js`.

## Testa lokalt

```bash
python3 -m http.server 8000
```

Öppna sedan <http://localhost:8000/>.
