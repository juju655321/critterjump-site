/* v58 preview (gamepad-v1): game controller support (jr-gamepad-v1.js + cj-gamepad-v1.js). */
const CACHE = "critter-jump-v58-preview";
/** Scope-relative. On critterjump.com the scope is /. */
function scoped(path) {
  const base = new URL(self.registration.scope).pathname.replace(/\/$/, "");
  return path === "/" ? `${base}/` : `${base}${path}`;
}
const BUILD_ASSETS = ["/assets/index-1cee4ee0.js","/assets/index-acce9881.css","/assets/jr-gamepad-v1.js","/assets/cj-gamepad-v1.js"];
const PRECACHE = [
  "/",
  "/index.html",
  "/manifest.webmanifest",
  "/favicon.ico",
  "/favicon-32.png",
  "/apple-touch-icon.png",
  "/assets/images/band-poster.svg",
  "/assets/images/band-loop-v13-poster.png",
  "/assets/images/gorge-fire.jpg",
  "/assets/images/gorge-night.jpg",
  "/assets/images/stages/stage01-coopers-rock-overlook-day.jpg",
  "/assets/images/stages/stage01-coopers-rock-overlook-night.jpg",
  "/assets/images/stages/stage02-cass-scenic-railroad-day.jpg",
  "/assets/images/stages/stage02-cass-scenic-railroad-night.jpg",
  "/assets/images/stages/stage03-spruce-knob-summit-day.jpg",
  "/assets/images/stages/stage03-spruce-knob-summit-night.jpg",
  "/assets/images/stages/stage04-point-pleasant-riverfront-day.jpg",
  "/assets/images/stages/stage04-point-pleasant-riverfront-night.jpg",
  "/assets/images/stages/stage05-beckley-exhibition-coal-mine-day.jpg",
  "/assets/images/stages/stage05-beckley-exhibition-coal-mine-night.jpg",
  "/assets/images/stages/stage06-gristmill-day.jpg",
  "/assets/images/stages/stage06-gristmill-night.jpg",
  "/assets/images/stages/stage07-river-valley-overlook-day.jpg",
  "/assets/images/stages/stage07-river-valley-overlook-night.jpg",
  "/assets/images/stages/stage08-cliff-valley-day.jpg",
  "/assets/images/stages/stage08-cliff-valley-night.jpg",
  "/assets/images/stages/stage09-pink-sky-boulders-day.jpg",
  "/assets/images/stages/stage09-pink-sky-boulders-night.jpg",
  "/assets/images/stages/stage10-wide-falls-day.jpg",
  "/assets/images/stages/stage10-wide-falls-night.jpg",
  "/assets/images/stages/stage11-highland-overlook-day.jpg",
  "/assets/images/stages/stage11-highland-overlook-night.jpg",
  "/assets/images/stages/stage12-beauty-mountain-overlook-day.jpg",
  "/assets/images/stages/stage12-beauty-mountain-overlook-night.jpg",
  "/assets/images/stages/stage13-blackwater-falls-day.jpg",
  "/assets/images/stages/stage13-blackwater-falls-night.jpg",
  "/assets/images/stages/stage14-dolly-sods-day.jpg",
  "/assets/images/stages/stage14-dolly-sods-night.jpg",
  "/assets/images/stages/stage15-seneca-rocks-day.jpg",
  "/assets/images/stages/stage15-seneca-rocks-night.jpg",
  "/assets/images/finale/kevin.png",
  "/assets/images/finale/sydney.png",
  "/assets/images/finale/buddy.png",
  "/assets/images/finale/mothman.png",
  "/assets/images/finale/duke.png",
  "/assets/images/mascot/kevin-guitar.png",
  "/assets/images/mascot/sydney-singing.png",
  "/assets/images/hills.svg",
  "/assets/images/sydney-bee-v13-poster.webp",
  "/assets/audio/critters/kevin_fart_3.mp3",
  "/assets/audio/critters/kevin_fart_4.mp3",
  "/assets/audio/critters/kevin_fart_new_1.mp3",
  "/assets/audio/critters/kevin_fart_new_2.mp3",
  "/assets/audio/critters/kevin_fart_new_3.mp3",
  "/assets/audio/sydney-bee-jump-with-me.mp3",
  "/assets/audio/bouncing-banjo.mp3",
  "/assets/audio/jumping-jack-flashlight.mp3",
  "/assets/audio/jumping-jack-flashlight-extended.mp3",
  "/assets/audio/jar-and-jug-jam-take-2.mp3",
  "/assets/audio/jar-and-jug-jam.mp3",
  "/assets/audio/kevins-cookie-laws.mp3",
  "/assets/audio/sfx/wood_clack.mp3",
  "/assets/audio/sfx/land_thunk.mp3",
  "/assets/audio/sfx/splash.mp3",
  "/assets/audio/sfx/raft_bob.mp3",
  "/assets/audio/sfx/oops.mp3",
  "/assets/audio/sfx/hint_sparkle.mp3",
  "/assets/audio/sfx/color_match_bonus.mp3",
  "/assets/audio/sfx/win_1.mp3",
  "/assets/audio/sfx/win_2.mp3",
  "/assets/audio/sfx/win_3.mp3",
  "/assets/audio/sfx/win_4.mp3",
  "/assets/audio/sfx/gameover_1.mp3",
  "/assets/audio/sfx/gameover_2.mp3",
  "/assets/audio/sfx/gameover_3.mp3",
  "/assets/audio/sfx/gameover_4.mp3",
  "/assets/audio/critters/cardinal_pickup_1.mp3",
  "/assets/audio/critters/cardinal_pickup_2.mp3",
  "/assets/audio/critters/cardinal_jump_1.mp3",
  "/assets/audio/critters/cardinal_jump_2.mp3",
  "/assets/audio/critters/bee_pickup_1.mp3",
  "/assets/audio/critters/bee_pickup_2.mp3",
  "/assets/audio/critters/bee_jump_1.mp3",
  "/assets/audio/critters/bee_jump_2.mp3",
  "/assets/audio/critters/bear_pickup_1.mp3",
  "/assets/audio/critters/bear_pickup_2.mp3",
  "/assets/audio/critters/eagle_screech_1.mp3",
  "/assets/audio/critters/eagle_screech_2.mp3",
  "/assets/audio/critters/eagle_screech_3.mp3",
  "/assets/audio/critters/eagle_screech_4.mp3",
  "/assets/audio/critters/bear_jump_1.mp3",
  "/assets/audio/critters/bear_jump_2.mp3",
  "/assets/audio/critters/mothman_pickup_1.mp3",
  "/assets/audio/critters/mothman_pickup_2.mp3",
  "/assets/audio/critters/mothman_jump_1.mp3",
  "/assets/audio/critters/mothman_jump_2.mp3",
  "/assets/audio/voice/welcome.mp3",
  "/assets/audio/voice/win_kevin_1.mp3",
  "/assets/audio/voice/win_kevin_2.mp3",
  "/assets/audio/voice/win_kevin_3.mp3",
  "/assets/audio/voice/win_sydney_1.mp3",
  "/assets/audio/voice/win_sydney_2.mp3",
  "/assets/audio/voice/win_sydney_3.mp3",
  "/assets/audio/voice/win_eagle_1.mp3",
  "/assets/audio/voice/win_eagle_2.mp3",
  "/assets/audio/voice/win_eagle_3.mp3",
  "/assets/audio/voice/win_buddy_1.mp3",
  "/assets/audio/voice/win_buddy_2.mp3",
  "/assets/audio/voice/win_buddy_3.mp3",
  "/assets/audio/voice/win_mothman_1.mp3",
  "/assets/audio/voice/win_mothman_2.mp3",
  "/assets/audio/voice/win_mothman_3.mp3",
  "/assets/audio/voice/splash.mp3",
  "/assets/audio/voice/mothman.mp3",
  "/assets/audio/voice/victory.mp3",
  "/assets/audio/voice/color_bonus.mp3",
  "/assets/audio/voice/trailblazer.mp3",
  "/assets/audio/voice/happy_hiker.mp3",
  "/assets/audio/voice/hint.mp3",
  "/assets/audio/voice/stuck.mp3",
  "/assets/audio/voice/how_to_meadow_hop.mp3",
  "/assets/audio/voice/how_to_spruce_knob.mp3",
  "/assets/audio/voice/how_to_honeycomb.mp3",
  "/assets/audio/voice/bear_hey_buddy_1.mp3",
  "/assets/audio/voice/bear_hey_buddy_2.mp3",
  "/assets/audio/voice/bear_win.mp3",
  "/assets/audio/voice/narrator_line_01_what_a_hop_kevin.mp3",
  "/assets/audio/voice/narrator_line_02_fine_jump_down_the_holler.mp3",
  "/assets/audio/voice/narrator_line_03_hop_after_hop_sydney_bee.mp3",
  "/assets/audio/voice/narrator_line_04_buddys_on_a_roll.mp3",
  "/assets/audio/voice/narrator_line_05_almost_done_just_a_couple_left.mp3",
  "/assets/audio/voice/narrator_line_06_dukes_circlin_the_last_nests.mp3",
  "/assets/audio/voice/narrator_line_07_new_trail_ahead_lets_hop.mp3",
  "/assets/audio/voice/narrator_line_08_fresh_mountain_air_fresh_board.mp3",
  "/assets/audio/voice/narrator_line_09_the_hollers_waitin_on_you.mp3",
  "/assets/audio/voice/narrator_line_10_mothman_says_give_it_a_hop.mp3",
  // Fonts, coach portraits and Level 1 art, so a first offline visit still looks right.
  "/assets/fredoka-latin-500-normal-B0JifZgm.woff2",
  "/assets/fredoka-latin-600-normal-C4zohCW5.woff2",
  "/assets/fredoka-latin-700-normal-BOIZVyIN.woff2",
  "/assets/images/mascot/miner-portrait.png",
  "/assets/images/mascot/miner-wave.png",
  "/assets/images/mascot/miner-point.png",
  "/assets/images/mascot/miner-cheer.png",
  "/assets/images/mascot/miner-oops.png",
  "/assets/images/mascot/miner-token.png",
  "/assets/images/mascot/sydney-portrait.png",
  "/assets/images/mascot/sydney-token-512.png",
  "/assets/levels/L1-cardi/bg.png",
  "/assets/levels/L1-cardi/boards/L1-1-circle.png",
  "/assets/levels/L1-cardi/boards/L1-2-square.png",
  "/assets/levels/L1-cardi/boards/L1-3-triangle.png",
  "/assets/levels/L1-cardi/boards/L1-4-heart.png",
  "/assets/levels/L1-cardi/host.png",
  "/assets/levels/L1-cardi/title.png",
  "/assets/levels/L1-cardi/title.jpg",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/icon-maskable-512.png",
  ...BUILD_ASSETS,
];
const PRECACHE_URLS = PRECACHE.map(scoped);

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(PRECACHE_URLS)).then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  // The band loops are multi-megabyte and played with Range requests.
  // Leave them to the browser so a cached 206 cannot break streaming.
  if (url.pathname.includes("/assets/video/") || url.pathname.includes("@2x")) return;
  if (request.headers.has("range")) {
    // Sound effects and voice lines play through <audio>, which asks for byte ranges.
    // Online they go straight to the network as before. Offline, slice the full
    // precached copy so they still play. Nothing partial is ever written to the cache.
    if (!url.pathname.includes("/assets/audio/")) return;
    event.respondWith(fetch(request).catch(() => rangeFromCache(request)));
    return;
  }
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.ok && response.status === 200 && response.type === "basic") {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(() => caches.match(request).then((hit) => hit || caches.match(scoped("/index.html")))),
  );
});

async function rangeFromCache(request) {
  const hit = await caches.match(request.url);
  if (!hit) return Response.error();
  const body = await hit.arrayBuffer();
  const size = body.byteLength;
  const m = /bytes=(\d*)-(\d*)/.exec(request.headers.get("range") || "");
  let start = m && m[1] !== "" ? Number(m[1]) : 0;
  let end = m && m[2] !== "" ? Math.min(Number(m[2]), size - 1) : size - 1;
  if (m && m[1] === "" && m[2] !== "") {
    start = Math.max(0, size - Number(m[2]));
    end = size - 1;
  }
  if (start >= size || start > end) {
    return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
  }
  const slice = body.slice(start, end + 1);
  return new Response(slice, {
    status: 206,
    statusText: "Partial Content",
    headers: {
      "Content-Type": hit.headers.get("Content-Type") || "audio/mpeg",
      "Content-Range": `bytes ${start}-${end}/${size}`,
      "Content-Length": String(slice.byteLength),
      "Accept-Ranges": "bytes",
    },
  });
}
