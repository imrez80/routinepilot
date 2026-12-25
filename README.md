# RoutinePilot 1.0.0
Visual routine assistant / Vizuális rutinasszisztens / Assistant de routines visuel.

Statikus webapp, nincs build és nincs szerveroldali alkalmazás. Magyar és francia felület; a nyelv és a saját katalógus nyelvenként helyben tárolódik. Nincs telemetria.

## Futtatás
```sh
python3 -m http.server 8000
```
A GitHub Pages forrása GitHub Actions. Androidon a böngésző telepítési vagy kezdőképernyőhöz adási menüjével használható standalone módban; az első online betöltés szükséges az offline cache-hez.

## Rutinok
- `routines/index.json`: nyelvenkénti rutinfájlok listája.
- `routines/hu/`, `routines/fr/`: külön JSON minden rutinhoz.
- `locales/`: felületi fordítások.
- A rutinszerkesztő önálló, egyesített v1 katalógust importál/exportál, amely távoli forrásként is használható. A beépített indexben szereplő külön fájlokat a GitHubban lehet szerkeszteni. A saját katalógus módosításai nyelvenként külön tárolódnak, nem fordulnak le automatikusan.
- A GitHub-feltöltő az aktuális nyelv egyesített katalógusát tölti fel a megadott útvonalra; az indexet nem írja át.
- A lejárat nem léptet automatikusan, kivéve az advance:auto beállítást. Helyi időzítés, szünet és rutinonként legfeljebb három +30 másodperces hosszabbítás. Minden befejezett rutin egy helyben tárolt pontot ér.
- A service worker gyorsítótárazza az appot HTTPS vagy localhost alatt. A hangbeállításokban külön kapcsolható a helyi HU/FR felolvasás és az utolsó tíz másodperc hangjelzése. Alapból néma; a hangerő és a kapcsolók helyben tárolódnak. Normál böngészőben a helyi hang elsőbbséget élvez, ennek hiányában a böngésző alapértelmezett TTS-motorja választ hangot a megadott nyelvhez. Ez a motor beállításaitól függően online is működhet. Fully Kioskban a natív TTS API használható (PLUS, JavaScript Interface); a rendszer TTS-motorja és hangerőbeállítása érvényes, offline hangot válassz. A JavaScript Interface csak megbízható, URL-whitelisttel korlátozott kioszkban engedélyezhető.

Fully Kioskban a publikált URL legyen a Start URL; a kioszkot a böngésző saját beállításaiban kell konfigurálni.

## Teszt
`node tests/smoke.cjs` (függőségmentes logikai smoke test)

### Játékok
Hat offline minijáték, egy pontért egy menet. A játékidő a `games/config.json` `duration` mezőjében másodpercben állítható (alapérték 30). A pont levonása indításkor történik, a lejárat vagy kilépés visszavisz a rutinokhoz.

## Kioszk mód
A kezdőlapi Kioszkbeállítások alatt kapcsolható be. Az adminisztráció feloldásához tartsd nyomva a logót 7 másodpercig; újratöltéskor ismét lezár. Ez nem hozzáférés-védelem. A Wake Lock a böngésző támogatásától és láthatóságától függ; Fully Kioskban a képernyő ébren tartását a natív beállításokban is konfiguráld. Nedves érintőképernyő és natív TTS fizikai tesztje még szükséges. Offline hidegindítás Android Edge-ben ismert korlátozás.

A v1.0 játékok: mozgó buborékok, ételválasztás, öt memória-pár, ugrás és ütközésvizsgálat, rétegzett állatfigurák. A játékon belüli pontszám nem növeli a rutinpont-egyenleget.
