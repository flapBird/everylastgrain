// Adsterra ad unit registry. Create each unit in the Adsterra dashboard, then paste its
// script URL and container id below. A unit with an empty src is never rendered, so slots
// can be prepared before their codes exist.
const units = {
  // Native banner (4 cards) — homepage after the hero, other pages above the footer.
  native: {
    src: 'https://bauval.org/21/92fa78396175bea52465d0755ad256cc',
    id: 'container-92fa78396175bea52465d0755ad256cc'
  },
  // 300x250 in-content rectangle — homepage between "The job" and "First shift notes".
  rectangle: { src: '', id: '' },
  // 728x90 desktop leaderboard — homepage before the FAQ (shown ≥768px viewports).
  leaderboard: { src: '', id: '' },
  // 320x50 mobile banner — same slot as the leaderboard (shown <768px viewports).
  mobile: { src: '', id: '' }
};

const loader = (unit, origin) => `<script>
(function () {
  var productionHost = new URL('${origin}').hostname;
  if (location.hostname !== productionHost && location.hostname !== 'www.' + productionHost) return;
  var script = document.createElement('script');
  script.async = true;
  script.fetchPriority = 'high';
  script.setAttribute('data-cfasync', 'false');
  script.src = '${unit.src}';
  document.body.appendChild(script);
})();
</script>`;

// The desktop/mobile pair shares one slot: load only the script for the layout that is
// actually visible instead of loading both and hiding one.
const leaderboardLoader = origin => `<script>
(function () {
  var productionHost = new URL('${origin}').hostname;
  if (location.hostname !== productionHost && location.hostname !== 'www.' + productionHost) return;
  var units = ${JSON.stringify({ desktop: { src: units.leaderboard.src, id: units.leaderboard.id }, mobile: { src: units.mobile.src, id: units.mobile.id } })};
  var pick = window.matchMedia('(min-width: 768px)').matches ? units.desktop : units.mobile;
  if (!pick.src) return;
  var script = document.createElement('script');
  script.async = true;
  script.fetchPriority = 'high';
  script.setAttribute('data-cfasync', 'false');
  script.src = pick.src;
  document.body.appendChild(script);
})();
</script>`;

// variant: 'native' | 'rectangle' | 'leaderboard'. Returns '' when the unit is unconfigured.
export function adBand(variant, origin) {
  if (variant === 'leaderboard') {
    if (!units.leaderboard.src && !units.mobile.src) return '';
    const desktopSlot = units.leaderboard.src ? `<div class="ad-slot ad-slot-desktop" id="${units.leaderboard.id}"></div>` : '';
    const mobileSlot = units.mobile.src ? `<div class="ad-slot ad-slot-mobile" id="${units.mobile.id}"></div>` : '';
    return `<aside class="ad-band ad-leaderboard" aria-label="Advertisement"><div class="container"><p class="ad-note">Advertisement</p><div class="ad-holder">${desktopSlot}${mobileSlot}</div></div>${leaderboardLoader(origin)}</aside>`;
  }
  const unit = units[variant];
  if (!unit?.src) return '';
  return `<aside class="ad-band ad-${variant}" aria-label="Advertisement"><div class="container"><p class="ad-note">Advertisement</p><div class="ad-holder"><div class="ad-slot" id="${unit.id}"></div></div></div>${loader(unit, origin)}</aside>`;
}
