# Adding a new West Virginia stage to Almost Heaven Critter Jump

Each stage = one level group (4 boards) on the trail. Stage N uses the level group with `level: N`.
Levels 1–5 use the default gorge background (`images/gorge-fire.jpg` / `gorge-night.jpg`).
Stages 6+ have their own day/night ridge backgrounds.

## Files
1. **Backgrounds** (1280x720 JPEG, same quality as the existing ones):
   `assets/images/stages/stageNN-<slug>-day.jpg` and `stageNN-<slug>-night.jpg`.
   Keep the center fairly open; the game board sits in the middle.
2. **Level art folder** `assets/levels/LNN-<slug>/`:
   - `bg.png`: the day background saved as PNG.
   - `title.png`: scenic level-intro card (background + cream panel + host + 4 board icons).
   - `title-mine.png`: transparent trail header (badge, title, "Hosted by …", host, 4 board icons).
   - `host.png`: copy from the same host's earlier level.
   - `boards/LNN-G-<shape>.png`: 512x512 board previews.
   Hosts rotate every 5 levels: Kevin (1/6/11), Sydney (2/7/12), Buddy (3/8/13), Mothman (4/9/14), Duke (5/10/15).
   Easiest route: copy the same host's previous title cards and swap the level number, title text and board icons.
3. **Bundle** (`assets/index-<hash>.js`, the deployed bundle is patched directly):
   - `stageRidges={...}`: add `N:[`images/stages/stageNN-<slug>-day.jpg`,`images/stages/stageNN-<slug>-night.jpg`]`.
   - `var ie={...}` catalog: append a level entry to `levels` (copy level 11, change number/name/host/art paths)
     and append the 4 boards to `boards` (holes, jumps, startEmpty, solution; verify the solution leaves 1 peg).
   - `var Ot={...}`: add the board outline `{viewBox, path, aspect}` for each new board id.
   - Trail heading: update "Fifteen hollers" to the new count.
4. **Service worker** `sw.js`: add the new day/night backgrounds to `PRECACHE`, bump `CACHE`
   (e.g. `critter-jump-v40-preview`), and update `BUILD_ASSETS` if the bundle file name changed.
5. If the bundle changed, give it a new content hash name and update `index.html`, `404.html` and `sw.js`.

Unlock rule: level group N unlocks when all 4 boards of group N-1 are complete (no extra wiring).
