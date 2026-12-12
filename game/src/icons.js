// Hand-drawn inline SVG icons (stroke shapes, no emoji, no image files).
// Each icon is a small origami-flavoured pictogram used on cards, relics,
// map rooms and enemy intents.

const PATHS = {
  blade: '<path d="M10 38 L34 8 L40 6 L38 14 L16 40 Z"/><path d="M10 38 L6 42"/>',
  shield: '<path d="M24 5 L40 11 V24 C40 34 33 40 24 44 C15 40 8 34 8 24 V11 Z"/><path d="M24 12 V37"/>',
  drop: '<path d="M24 5 C24 5 10 22 10 31 a14 12 0 0 0 28 0 C38 22 24 5 24 5Z"/>',
  crane: '<path d="M6 34 L22 20 L14 10 L26 16 L42 8 L32 22 L40 34 L24 28 L14 40 Z"/>',
  fan: '<path d="M24 42 L8 18 A20 20 0 0 1 40 18 Z"/><path d="M24 42 L14 14 M24 42 L24 10 M24 42 L34 14"/>',
  fold: '<path d="M8 40 L24 8 L40 40 Z"/><path d="M24 8 L24 40 M8 40 L40 40"/>',
  string: '<path d="M8 8 C20 20 28 12 40 24 C30 34 18 28 10 40"/><circle cx="8" cy="8" r="3"/><circle cx="10" cy="40" r="3"/>',
  needle: '<path d="M8 40 C20 28 32 16 42 6"/><ellipse cx="38" cy="10" rx="5" ry="3" transform="rotate(-45 38 10)"/>',
  wall: '<path d="M6 40 V16 L16 10 V40 M16 22 H32 M32 10 L42 16 V40 M6 40 H42"/>',
  pencil: '<path d="M10 38 L12 28 L34 6 L42 14 L20 36 Z"/><path d="M30 10 L38 18"/>',
  lantern: '<path d="M18 6 H30 M24 6 V12"/><ellipse cx="24" cy="26" rx="13" ry="14"/><path d="M24 40 V44 M14 18 C20 24 28 24 34 18 M14 34 C20 28 28 28 34 34"/>',
  eye: '<path d="M4 24 C12 12 36 12 44 24 C36 36 12 36 4 24Z"/><circle cx="24" cy="24" r="6"/>',
  wind: '<path d="M6 18 H30 a6 6 0 1 0 -6 -6 M4 28 H36 a6 6 0 1 1 -6 6"/>',
  moon: '<path d="M34 6 A19 19 0 1 0 34 42 A15 15 0 1 1 34 6Z"/>',
  armor: '<path d="M16 8 L24 13 L32 8 L38 16 L34 20 V40 H14 V20 L10 16 Z"/><path d="M14 28 H34"/>',
  wave: '<path d="M4 18 C10 10 16 26 24 18 C32 10 38 26 44 18 M4 32 C10 24 16 40 24 32 C32 24 38 40 44 32"/>',
  crease: '<path d="M8 42 L40 10 M8 10 L26 28 M40 42 L26 28"/>',
  army: '<path d="M10 40 V22 L18 14 L26 22 V40 M26 40 V26 L34 18 L42 26 V40"/>',
  leaf: '<path d="M40 8 C22 8 10 20 10 38 C28 38 40 26 40 8Z"/><path d="M10 38 C18 28 28 18 38 10"/>',
  sleeve: '<path d="M14 6 H34 L40 26 L28 30 L24 42 L16 28 L8 24 Z"/>',
  curtain: '<path d="M8 6 H40 M10 6 C14 20 12 32 8 42 M38 6 C34 20 36 32 40 42 M24 6 V42"/>',
  compass: '<circle cx="24" cy="24" r="18"/><path d="M30 14 L26 26 L14 30 L22 22 Z"/>',
  seal: '<rect x="12" y="8" width="24" height="32" rx="3"/><path d="M18 16 H30 M18 24 H30 M18 32 H26"/>',
  umbrella: '<path d="M6 26 A18 15 0 0 1 42 26 C36 21 30 21 24 26 C18 21 12 21 6 26Z"/><path d="M24 12 V38 a5 5 0 0 0 10 0"/>',
  scissors: '<circle cx="14" cy="36" r="5"/><circle cx="14" cy="12" r="5"/><path d="M18 32 L40 10 M18 16 L40 38"/>',
  coin: '<circle cx="24" cy="24" r="17"/><circle cx="24" cy="24" r="6"/>',
  box: '<path d="M8 18 L24 10 L40 18 V38 L24 44 L8 38 Z"/><path d="M8 18 L24 26 L40 18 M24 26 V44"/>',
  mask: '<path d="M8 12 C16 7 32 7 40 12 C40 28 32 38 24 42 C16 38 8 28 8 12Z"/><path d="M14 20 C17 17 20 17 22 20 M26 20 C28 17 31 17 34 20"/>',
  tea: '<path d="M10 20 H34 V30 a10 8 0 0 1 -20 0 Z"/><path d="M34 22 C42 20 42 32 34 30 M16 14 C18 10 16 8 18 5 M26 14 C28 10 26 8 28 5"/>',
  glue: '<path d="M18 6 H30 L28 16 H20 Z"/><path d="M16 16 H32 V42 H16 Z"/><path d="M16 28 H32"/>',
  bomb: '<circle cx="22" cy="30" r="14"/><path d="M30 18 L36 10 M36 6 L38 12 M32 8 L38 8"/>',
  sword: '<path d="M12 36 L36 8 M36 8 L40 6 L38 12 L16 38 M10 30 L18 38 M8 42 L14 36"/>',
  heart: '<path d="M24 42 C8 30 6 18 13 11 C19 6 24 10 24 15 C24 10 29 6 35 11 C42 18 40 30 24 42Z"/>',
  gold: '<circle cx="24" cy="24" r="15"/><path d="M24 14 V34 M17 19 C19 16 29 16 30 20 C31 25 17 24 18 29 C19 33 29 33 31 29"/>',
  energy: '<path d="M27 4 L12 27 H22 L19 44 L36 19 H26 Z"/>',
  deck: '<rect x="13" y="7" width="24" height="34" rx="3"/><rect x="8" y="12" width="24" height="34" rx="3" opacity=".45"/>',
  shop: '<path d="M8 18 L12 8 H36 L40 18 C36 23 30 22 24 18 C18 22 12 23 8 18Z"/><path d="M12 26 V42 H36 V26"/>',
  rest: '<path d="M24 6 C28 14 36 18 36 28 a12 11 0 0 1 -24 0 C12 18 20 14 24 6Z"/><path d="M24 22 C26 26 29 28 29 32 a5 5 0 0 1 -10 0 C19 28 22 26 24 22Z"/>',
  event: '<path d="M18 16 a7 7 0 1 1 10 6 C25 24 24 26 24 30"/><circle cx="24" cy="39" r="2.5"/>',
  elite: '<path d="M8 38 L12 14 L20 24 L24 8 L28 24 L36 14 L40 38 Z"/><path d="M10 43 H38"/>',
  boss: '<circle cx="24" cy="24" r="16"/><path d="M14 20 h.1 M34 20 h.1 M16 32 C20 28 28 28 32 32"/>',
  combat: '<path d="M10 38 L34 10 M38 38 L14 10 M8 30 L16 38 M40 30 L32 38"/>',
  buff: '<path d="M24 42 V12 M12 24 L24 10 L36 24"/>',
  debuff: '<path d="M24 6 V36 M12 24 L24 38 L36 24"/>',
  upgrade: '<path d="M24 42 V10 M10 22 L24 8 L38 22 M12 42 H36"/>',
  potion: '<path d="M20 6 H28 M22 6 V16 C14 21 12 27 12 33 a12 10 0 0 0 24 0 C36 27 34 21 26 16 V6"/>',
  check: '<path d="M8 26 L20 38 L40 12"/>',
  skull: '<path d="M12 36 V22 a12 13 0 0 1 24 0 V36 H30 V42 H18 V36 Z"/><circle cx="18" cy="25" r="3"/><circle cx="30" cy="25" r="3"/>',
};

export function icon(name, cls = 'ic') {
  const body = PATHS[name] || PATHS.event;
  return `<svg class="${cls}" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
}

// Origami-style enemy portraits: layered paper polygons per shape.
export function enemyArt(shape, hue) {
  const shapes = {
    sprite: '<polygon points="60,18 92,58 66,66 96,96 52,88 26,104 34,64 8,52 44,44" /><circle cx="52" cy="58" r="5" fill="#221a2e"/><circle cx="72" cy="58" r="5" fill="#221a2e"/>',
    imp: '<polygon points="60,14 84,40 104,30 92,62 100,98 60,86 20,98 28,62 16,30 36,40" /><circle cx="46" cy="56" r="6" fill="#f4e9d4"/><circle cx="74" cy="56" r="6" fill="#f4e9d4"/>',
    dancer: '<polygon points="60,10 78,44 104,70 74,74 84,108 60,90 36,108 46,74 16,70 42,44" /><ellipse cx="60" cy="42" rx="16" ry="20" fill="#f4e9d4"/><circle cx="53" cy="40" r="3" fill="#221a2e"/><circle cx="67" cy="40" r="3" fill="#221a2e"/>',
    beetle: '<polygon points="60,16 96,44 100,88 60,106 20,88 24,44" /><path d="M60 16 V106 M24 60 H96" stroke="#221a2e" stroke-width="4" fill="none"/><circle cx="44" cy="46" r="5" fill="#221a2e"/><circle cx="76" cy="46" r="5" fill="#221a2e"/>',
    wolf: '<polygon points="18,34 44,20 60,38 76,20 102,34 88,70 98,102 60,88 22,102 32,70" /><polygon points="46,74 60,92 74,74" fill="#f4e9d4"/><circle cx="44" cy="56" r="4" fill="#c73e2e"/><circle cx="76" cy="56" r="4" fill="#c73e2e"/>',
    wraith: '<polygon points="60,8 88,34 92,78 74,64 60,96 46,64 28,78 32,34" /><ellipse cx="60" cy="46" rx="15" ry="18" fill="#fff3d6"/><circle cx="53" cy="44" r="3.5" fill="#221a2e"/><circle cx="67" cy="44" r="3.5" fill="#221a2e"/>',
    golem: '<polygon points="34,22 86,22 100,58 88,106 32,106 20,58" /><rect x="44" y="44" width="32" height="10" fill="#221a2e"/><path d="M34 78 H86" stroke="#221a2e" stroke-width="5"/>',
    puppeteer: '<polygon points="60,12 82,40 108,34 92,66 100,106 60,90 20,106 28,66 12,34 38,40" /><ellipse cx="60" cy="48" rx="17" ry="21" fill="#f4e9d4"/><path d="M48 44 q5 -5 10 0 M62 44 q5 -5 10 0" stroke="#9d2c4a" stroke-width="4" fill="none"/>',
    moonboss: '<circle cx="60" cy="58" r="48" /><circle cx="42" cy="50" r="6" fill="#221a2e"/><circle cx="78" cy="50" r="6" fill="#221a2e"/><path d="M38 82 C50 72 70 72 82 82" stroke="#221a2e" stroke-width="5" fill="none"/><polygon points="60,2 68,18 52,18" fill="#c73e2e"/>',
  };
  return `<svg class="enemy-svg" viewBox="0 0 120 116" aria-hidden="true"><g fill="${hue}">${shapes[shape] || shapes.sprite}</g></svg>`;
}

export function heroArt() {
  return `<svg class="hero-svg" viewBox="0 0 120 116" aria-hidden="true">
    <polygon points="60,6 84,34 76,58 92,108 28,108 44,58 36,34" fill="#274156"/>
    <polygon points="60,6 84,34 60,44 36,34" fill="#c73e2e"/>
    <ellipse cx="60" cy="42" rx="15" ry="17" fill="#f2d8b8"/>
    <path d="M42 34 C48 20 72 20 78 34 C66 28 54 28 42 34Z" fill="#221a2e"/>
    <circle cx="54" cy="42" r="2.6" fill="#221a2e"/><circle cx="66" cy="42" r="2.6" fill="#221a2e"/>
    <path d="M54 52 q6 4 12 0" stroke="#9d2c4a" stroke-width="3" fill="none" stroke-linecap="round"/>
    <polygon points="44,58 76,58 84,86 36,86" fill="#e8dcc0"/>
    <path d="M88 62 L112 34 L104 66 L92 78Z" fill="#d9a441"/>
    <path d="M32 64 L10 44 L16 74 L28 80Z" fill="#7fb069"/>
  </svg>`;
}
