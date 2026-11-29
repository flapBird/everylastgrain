// Curated PlayBloo games shown on the homepage. Order is priority: the first four fill
// the tray under the player, all eight appear in the closing "Keep digging" section.
// Each entry needs a self-hosted 4:3 static cover at public/images/games/<slug>.webp
// (re-encoded from the official artwork, never hot-linked — see README "Game picks").
// Blurbs are one-line rewrites of the official PlayBloo descriptions, nothing invented.
const PLAYBLOO_ORIGIN = 'https://playbloo.net';

export const games = [
  { slug: 'krillion-unlimited', title: 'Krillion Unlimited', tag: 'Trivia', blurb: 'Dive into a deep-sea trivia game where every prompt asks for one answer that fits the category.' },
  { slug: 'color-block-jam', title: 'Color Block Jam', tag: 'Puzzle', blurb: 'Slide blocks around a crowded board and guide each one to a door of the same color.' },
  { slug: 'eggy-car', title: 'Eggy Car', tag: 'Arcade', blurb: 'Balance a fragile egg over hills and jumps, collect coins and unlock new cars.' },
  { slug: 'choo-choo-mania', title: 'Choo Choo Mania', tag: 'Puzzle', blurb: 'Connect matching stations in a compact train puzzle built in PICO-8.' },
  { slug: 'pet-the-cat', title: 'Pet the Cat', tag: 'Casual', blurb: 'Pet eight cats at Afternoon Cat Club, from stroking Sesame’s fur to meeting Cotton face to face.' },
  { slug: 'wave-rider', title: 'Wave Rider', tag: 'Arcade', blurb: 'Ride an endless wave on surfboards and jet skis in a fast-paced surfing game.' },
  { slug: 'sort-the-court', title: 'Sort the Court!', tag: 'Simulation', blurb: 'Rule a medieval kingdom by answering petitions, weighing gold, happiness and population.' },
  { slug: 'escape-road-3', title: 'Escape Road 3', tag: 'Action', blurb: 'Play the getaway driver in a police-chase formula with more environments, vehicles and escape routes.' }
];

// Outbound PlayBloo links carry UTM parameters so the receiving site's analytics can
// attribute each click to the homepage placement that produced it (tray vs section vs
// its index page). No scripts are added on this side; the params are plain link markers.
export function gameLink(path, placement) {
  const query = new URLSearchParams({
    utm_source: 'everylastgrain.site',
    utm_medium: 'referral',
    utm_campaign: 'home-games',
    utm_content: placement
  });
  return `${PLAYBLOO_ORIGIN}${path}?${query}`;
}
