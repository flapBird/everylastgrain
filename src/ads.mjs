// Adsterra ad unit registry. Paste the values from the Adsterra dashboard here.
//
// Two integration styles live side by side:
// - Native banner: container-div based; the network script fills #container-…, so it is
//   loaded with a guarded dynamic script injection.
// - Iframe banners (atOptions): the official loader uses document.write to place its iframe,
//   so each band embeds a guarded inline script that document.writes the official snippet
//   while the page is still parsing. Dynamically injecting the loader after page load would
//   call document.write on a closed document and wipe the page.
const units = {
  // Native banner (4 cards) — homepage after the hero, other pages above the footer.
  native: {
    src: 'https://bauval.org/21/92fa78396175bea52465d0755ad256cc',
    id: 'container-92fa78396175bea52465d0755ad256cc'
  },
  // 300x250 in-content rectangle — homepage between "The job" and "First shift notes".
  rectangle: { key: '766cd0488a333199428fe28703e271b6', width: 300, height: 250 },
  // 728x90 desktop leaderboard — homepage before the FAQ (shown ≥768px viewports).
  leaderboard: { key: 'c646654c7d2c775d2ecfe1c2d21a413e', width: 728, height: 90 },
  // 320x50 mobile banner — same slot as the leaderboard (shown <768px viewports).
  mobile: { key: 'c1ce35c84c36740cf6bfba64507ac122', width: 320, height: 50 }
};

const guard = origin => `var productionHost = new URL('${origin}').hostname;
  if (location.hostname !== productionHost && location.hostname !== 'www.' + productionHost) return;`;

// The <\/script> escapes keep the wrapper <script> tag from closing early.
const writeBanner = unit => `document.write('<script>atOptions = {"key":"${unit.key}","format":"iframe","height":${unit.height},"width":${unit.width},"params":{}};<\\/script><script data-cfasync="false" src="https://bauval.org/22/${unit.key}"><\\/script>');`;

const nativeBand = origin => `<aside class="ad-band ad-native" aria-label="Advertisement"><div class="container"><p class="ad-note">Advertisement</p><div class="ad-holder"><div class="ad-slot" id="${units.native.id}"></div></div></div><script>
(function () {
  ${guard(origin)}
  var script = document.createElement('script');
  script.async = true;
  script.fetchPriority = 'high';
  script.setAttribute('data-cfasync', 'false');
  script.src = '${units.native.src}';
  document.body.appendChild(script);
})();
</script></aside>`;

const bannerBand = (variant, unit, origin) => `<aside class="ad-band ad-${variant}" aria-label="Advertisement"><div class="container"><p class="ad-note">Advertisement</p><div class="ad-holder"><script>
(function () {
  ${guard(origin)}
  ${writeBanner(unit)}
})();
</script></div></div></aside>`;

// The desktop/mobile pair shares one slot: write only the banner for the layout that is
// actually visible instead of loading both and hiding one.
const leaderboardWrite = () => `var pick = window.matchMedia('(min-width: 768px)').matches ? ${JSON.stringify(units.leaderboard)} : ${JSON.stringify(units.mobile)};
  document.write('<script>atOptions = {"key":"'+pick.key+'","format":"iframe","height":'+pick.height+',"width":'+pick.width+',"params":{}};<\\/script><script data-cfasync="false" src="https://bauval.org/22/'+pick.key+'"><\\/script>');`;

// Rectangle + desktop/mobile leaderboard in one wrapping row, so the square does not sit
// alone in a full-width band. Narrow viewports stack the two banners vertically.
const duoBand = origin => `<aside class="ad-band ad-duo" aria-label="Advertisement"><div class="container"><p class="ad-note">Advertisement</p><div class="ad-holder"><script>
(function () {
  ${guard(origin)}
  ${writeBanner(units.rectangle)}
})();
</script><script>
(function () {
  ${guard(origin)}
  ${leaderboardWrite()}
})();
</script></div></div></aside>`;

// variant: 'native' | 'rectangle' | 'leaderboard' | 'duo'. Returns '' when the unit is unconfigured.
export function adBand(variant, origin) {
  if (variant === 'leaderboard') {
    if (!units.leaderboard.key && !units.mobile.key) return '';
    return `<aside class="ad-band ad-leaderboard" aria-label="Advertisement"><div class="container"><p class="ad-note">Advertisement</p><div class="ad-holder"><script>
(function () {
  ${guard(origin)}
  ${leaderboardWrite()}
})();
</script></div></div></aside>`;
  }
  if (variant === 'duo') {
    if (!units.rectangle.key && !units.leaderboard.key && !units.mobile.key) return '';
    return duoBand(origin);
  }
  if (variant === 'native') return nativeBand(origin);
  const unit = units[variant];
  if (!unit?.key) return '';
  return bannerBand(variant, unit, origin);
}
