# TASK: Dirtbag Valley

A small, rowdy, keyboard-controlled adventure game in the style of the Swedish Mac classic
*Dubbelmoral* (1990, remade in 2026 at dubbelmoral.nu), but instead of a student at Lundakarnevalen you are a broke Swedish dirtbag climber
in Yosemite Valley, autumn 1994. You pick a big wall, and to climb it you have to scrape together
the skill, gear, food, water and partner it demands before the snow comes.

This file is the brief for the agent team. `CLAUDE.md` has the working rules, `docs/contracts.md`
has the interfaces between agents, and `docs/art-bible.md` has the look.

---

## 1. Decisions already made (do not re-open)

| Topic | Decision |
|---|---|
| Look | Early-90s Mac colour pixel art, like the Dubbelmoral remake (screenshots in `docs/reference/`). The classic Mac 8-bit system palette, 1px black outlines on light fills, stippled foliage, script location signs. A 320×240 canvas, integer-scaled (usually 3×), no smoothing. Plus two 90s tricks: palette-remapped night versions of scenes and palette-cycled effects (campfire, water, stars). Details in `docs/art-bible.md`. |
| Screens | **Fixed screens, no scrolling.** The world view never pans: each area is one or more 320-wide screens, and walking off the left or right edge cuts to the next screen, like the remake. Consecutive screens run along the Valley (in the demo: El Cap Meadow, Camp 4, Camp 4 boulders, Yosemite Village, Curry Village). |
| Screen layout | Pure side view, like the remake. Top: the world (320×176). Middle: a status bar (320×16). Bottom: the **camp strip** (320×48), a cutaway that always shows your Camp 4 site and stash. |
| Engine | Phaser 3 + TypeScript + Vite. Runs in the browser. |
| Controls | Keyboard first, no point-and-click (phones get on-screen buttons for the same keys, see section 4). Walking is left and right along one ground line. It must be learnable without reading a manual (section 4). |
| Voices | Only **short outbursts** (1–5 words, under about 2 s) from people you walk past, voiced with a **heavy accent from where they come from**. Longer conversations are text, opening with one voiced exclamation. See 3.13. |
| Animal sounds | Every animal makes its typical noise when it is close to you, louder and panned by distance. See 3.13. |
| Style sample | `docs/reference/style-demo.html` is the agreed look, sound and feel. Match it. |
| Score | Dubbelmoral-style dual score: **Dirtbag points** (the devil side) + **Karma points** (the angel side) + climbing progress. See 3.12. |
| Language | **Everything is in English**: interface, menus, hints, signs and all speech. Nobody speaks Swedish. The player and Lasse are Swedes, so they speak English with a **heavy Swedish accent** ("Yesus, it is cold."), and everyone else speaks English in their own accent. |
| Era | August to September 1994. No phones, and gear is period-correct (hexes, stoppers, Friends, early Camalots, swami belts are passé, 50 m ropes). |
| Saving | No saving during play. Each run is one sitting. |
| High score | A local top-10 table (browser storage) with arcade-style initials, the dirtbag, karma and climbing parts of the score, the end cause, the chosen wall and the run seed. |
| Player | Gender is random at the start of each run (man or woman), along with a random Swedish name. |
| Wildlife | Bears, coyotes, ravens and chipmunks. No wolves, since Yosemite has had none since the 1920s. |
| Climbing | Mixed model: easy pitches resolve automatically (a skill check that uses up supplies), and crux pitches are a short keyboard mini-game. |

---

## 2. The game in one paragraph

You arrive in Camp 4 on **1 August 1994** with worn-out climbing shoes, a chalk bag, a beanie
and **$3.50**. The first snow closes the high walls around **1 October** (day 60). You choose a goal
wall at the Camp 4 bulletin board (you can change it until you start climbing it). Each wall has a
requirement list. You build skill on the small crags; get food, money and gear by hustling tourists,
dumpster diving, returning cans, working odd jobs, borrowing and trading with other dirtbags, and
occasionally buying at the real stores. Every choice tips you towards dirtbag or karma, and both count. You stay alive through hunger, cold nights and hangovers;
run from bears, rangers and coyotes; and keep your snacks away from chipmunks and ravens. Then you
climb. Topping out ends the run with a big score. So does getting kicked out of the park, ending up
in the clinic, or running out the season, just with a smaller score.

---

## 3. Core loop and systems

### 3.1 Time
- **60 days** (changed from 30 in M3 to fit 2–3 walls in a season). Each day has four phases: **Morning, Afternoon, Evening, Night**.
- Most actions cost a phase (a crag climb, a job, travel across the Valley). Short actions cost
  nothing (talking, buying, looking).
- Night: sleep (in a tent, a bivy, the boulders or a stolen spot in a Curry Village tent cabin), or
  stay up drinking at the Mountain Room Bar.
- Weather: mostly clear. Random cold snaps and one or two storms, which are announced a day ahead
  in the Visitor Center forecast. A storm on a wall is dangerous.

### 3.2 Player stats (the status bar always shows them)
| Stat | Range | Notes |
|---|---|---|
| Money | $ | Starts at $3.50. |
| Climbing skill | 0–100 | The one skill meter the game is built around. It fills by climbing crags. Each crag has a skill cap: easy routes stop teaching you anything after a while. |
| Hunger | 0–100 | Rises every phase. When it is high, climbing suffers; at maximum you collapse and lose a day. |
| Warmth | 0–100 | Drops at night without a tent or sleeping bag. Low warmth leads to a bad next day and, in the extreme, the clinic (run ends). |
| Hangover | 0–3 | Booze warms you and opens social doors tonight, but each level costs grip tomorrow. |
| Ranger heat | 0–100 | Rises from illegal camping, public drinking, dumpster diving when seen, and overstaying. It decays slowly. At maximum you are evicted from the park (run ends). |
| Dirtbag points | 0+ | The devil side of the score. Earned by dirtbag deeds: dumpster diving, stolen showers, sneaking into the Ahwahnee, boulder camping, drinking tourists' beer, outrunning rangers. Hardcore partners and the Camp 4 old-timers respect you for it. |
| Karma points | 0+ | The angel side of the score. Earned by good deeds: helping tourists, sharing food, returning borrowed gear on time, YOSAR carry-outs, packing out trash. Needed for gear loans and some partners, and it makes rangers go easier on you. |

### 3.3 Camp 4 and the 7-day limit
Camp 4 (the sign still reads *Sunnyside Walk-In*) costs $3 a night. After **7 nights** the
rangers stop renewing you. From then on you have to hide: boulder camping, sneaking back in,
couch-surfing a partner's site, or joining the YOSAR site (see hustles), which gives you a legal
spot but can call you out on a rescue at any time. Dawn ranger sweeps are the main source of
chases.

### 3.3b The camp strip
The bottom of the screen always shows a side cutaway of your Camp 4 site (like the home cutaway in the
remake), and **you can go there**: in Camp 4, press ↓ and the climber jumps down into the strip and walks
around in it. There you sit by your fire (warmth), eat from your food (hunger), put food in or take it out
of the bear box, look at your gear pile, and go to bed (ends the day with a dithered fade; a cold night
without a tent costs warmth, and food left out gets raided). Walking up to a chipmunk scares it off. ↑
jumps back up to Camp 4. The strip shows the tent (once you have one), the bear box, the snack bag, the gear pile and the campfire.
Everything you own and have left in camp is **drawn there**, so progress towards the wall shows as a
growing gear pile. Raids happen there live, in front of you: chipmunks nibbling at the snack bag, a
raven unzipping your pack, a bear pulling at the tent at night, a ranger leaving a citation on your
tent. When you are evicted from Camp 4 the strip changes to your current spot (the boulders, a
partner's site, the YOSAR site). On a wall it becomes your haul bag and portaledge.

### 3.4 Food, water and the snack bag
- Food items give calories and some give warmth: leftover pizza, day-old bagels, Top Ramen,
  canned beans, Degnan's sandwiches, tourist trail mix.
- Water is measured in **gallons**. Walls need one gallon per person per day, as in real life.
  Empty soda jugs from the dumpster are free water containers.
- **Snack bag rule:** if you climb without a backpack (crags) or a haul bag (walls), your food stays
  at the base. While you are up there, chipmunks eat some of it, and ravens can unzip a pack and take
  more. A bear box protects food in camp but not at the crag.

### 3.5 Threats and chases
Chases are short side-scrolling sequences. Run with ←/→, jump with ↑, slide with ↓, drop food with F.
| Threat | Where and when | Escape, and what happens if you fail |
|---|---|---|
| Bear | Food left in a tent or outside a bear box at night; dumpster diving at dusk | Drop food to distract it, or outrun it. If you fail you lose all your food and some gear gets ripped up. |
| Ranger | Dawn sweeps of Camp 4 after the limit, boulder camping, open containers | Outrun them to the boulders. If you are caught you get a fine plus heat, and at maximum heat you are evicted. |
| Coyote | Night in El Cap Meadow, walking home late | It mostly steals food, and you can shoo it off. |
| Raven | A pack left at the crag base or on the Camp 4 table | No chase. It unzips the pack and takes food, and it is funny. |
| Chipmunk | Any food left on the ground | No chase. It eats food gradually. Shooing it only buys time. |

### 3.6 Money, gear and hustles (1994 style)
Ways to get stuff, from dirtiest to cleanest:
- **Dumpster diving** behind Yosemite Lodge, Curry Village and Degnan's. It carries a bear risk
  and a risk of being seen (heat).
- **Pizza Deck at closing time** (Curry Village, evening): leftovers if you are there at the right
  time and nice to the staff.
- **Can and bottle returns** at the Village Store recycling point, 5¢ each. Collect them in
  campgrounds, the bar and El Cap Meadow.
- **Tourist hustles:** answer "how do you go to the bathroom up there?" for tips, pose on Swan
  Slab for photos, point out climbers on El Cap through a tourist's binoculars, carry luggage for a
  lost family at the Ahwahnee.
- **Scavenging:** find trail mix at viewpoints, and find **booty gear** (stuck cams and nuts left
  on crag routes). There is a chance of booty on every crag send.
- **Sneaking:** Curry Village showers (dirtbag points, and some dialogue only opens up if you don't stink), and the Ahwahnee Great Lounge
  (warmth, free coffee, until security throws you out).
- **Odd jobs:** wash dishes at the Lodge cafeteria, help the Mountaineering School haul ropes,
  join a YOSAR carry-out (pays in food, karma and a legal campsite).
- **Mail:** a random postal money order from mamma in Sweden ("200 kr, köp dig något varmt").
- **Dirtbag economy:** borrow gear from Camp 4 characters (it must be returned, or your karma
  crashes), trade beer or food for gear, buy used gear off the bulletin board, sell gear back.
- **Stores** (new gear, full price): the Mountain Shop in Curry Village (all climbing gear), the
  Village Store (food, water jugs, beer, a cheap sleeping bag), Degnan's Deli (sandwiches), the
  Pizza Deck, and the Mountain Room Bar at Yosemite Lodge (beer; information and partners at night).

### 3.7 Partners
Big walls need a partner (the game has no solo walls). Partners are Camp 4 NPCs, each with an
unlock condition (often a minimum of dirtbag or karma points), a demand and a quirk that changes the climb. The content agent writes about 5,
for example:
- **Nigel**, a bold Brit: fast, and takes risky shortcuts on cruxes. Wants a pint every night.
- **Skye**, a stoned Californian: brings a portaledge, forgets something at random.
- **Lasse from Göteborg**, a fellow Swede: cheap and reliable, and talks endlessly about
  *fika*, in thickly accented English.
- **Dee**, a speed-climbing prodigy: requires high skill. Makes walls faster, meaning fewer
  supplies.
- **Big Walt**, a wall rat on his 40th El Cap ascent: has every piece of aid gear, and demands you
  haul the pig.

No real living people by name. Nods to 1994 Valley lore are fine (for example, rumours that
someone is freeing the Nose in a day).

### 3.8 Crags (to gain skill)
Single-day climbs, each with a skill cap, requirements and a chance of booty.
| Crag | Grade | Needs | Skill gain cap |
|---|---|---|---|
| Swan Slab (next to Camp 4) | 5.4–5.7 TR | shoes | up to 20 |
| Manure Pile: *After Six* | 5.7 | shoes, harness, rope, belay device, partner for the day or small rack | up to 35 |
| Royal Arches | 5.7 A0, long | + small rack, headlamp | up to 50 |
| Manure Pile: *Nutcracker* | 5.8 | + small rack | up to 55 |
| Cookie Cliff: *Outer Limits* | 5.10c | + cams | up to 70 |
| Washington Column: *Astroman* | 5.11c | full rack, skill 60+ | up to 85 |
Skill gain per send is proportional to the difference between the crag's cap and your current skill.

### 3.9 Big walls (the goal, the player's choice)
| Wall / route | Grade, days | Min skill | Must have | Score × |
|---|---|---|---|---|
| Washington Column: *South Face* | 5.8 C1, 2 days | 40 | 2 ropes, basic rack, aiders, ascenders, haul bag or backpack, 2 days of food and water per person, partner | ×1 |
| Half Dome: *Regular NW Face* | 5.9 C1, 2 days | 55 | + sleeping bag, headlamp, extra water for the approach, energy on day 1 | ×2 |
| El Capitan: *The Nose* | 5.9 C2, 4 days | 70 | + double rack, haul bag, 4 days of supplies | ×3 |
| El Capitan: *Zodiac* | C3, overhanging, 5 days | 80 | + portaledge, hooks, copperheads, 5 days of supplies | ×4 |
| El Capitan: *Sea of Dreams* | A4, 7 days | 92 | + portaledge, beaks, rivet hangers, storm fly, 7 days of supplies, a top-tier partner | ×6 |
Exact item lists and pitch-by-pitch data live in `src/data/walls.ts` (content agent). The wall
screen shows the requirement checklist, ticked off live against your inventory.

### 3.10 Climbing a wall
- It is a vertical sequence of **pitches** drawn on a topo-style screen, with the climber and the
  haul bag moving up.
- **Normal pitch:** it resolves automatically as a skill check modified by hunger, hangover,
  warmth, the partner's quirk and the weather. It uses food, water and time. A failure costs time
  or gear.
- **Crux pitch** (2–5 per wall, marked on the topo): a keyboard mini-game. Arrow-key move sequences
  against a pump meter, **Space** to place gear (fewer placements means faster but a longer fall),
  **Shift** to rest. Falling costs time, supplies and sometimes gear; a big fall with bad gear can
  end the attempt.
- **Bivies:** each night on the wall, warmth depends on your sleeping bag, portaledge or ledge, and
  weather.
- **Bail:** you can rappel down at any point. You keep the pitches climbed for your score, but
  the attempt is over. One retry is allowed if days remain.

### 3.11 Ending a run
The run ends at the **summit** (win), on **day 60** (snow), at **max ranger heat** (evicted), or
in the **clinic** (hypothermia, starvation or a bad fall). The end screen is a newspaper clipping
from the *Yosemite Sentinel* or a postcard home, depending on the ending. Then comes the high
score entry.

### 3.12 Score (progress in this run only)
As in Dubbelmoral, the score is shown as a sum: **`Total = Dirtbag + Karma + Climbing`**, with a red devil-ish
icon for dirtbag (a grinning raccoon or bear) and a halo icon for karma. Climbing is roughly `skill × 10 +
pitches climbed × 25 + summit bonus × wall multiplier + days left × 50 (summit only) − fines`. Pure devils
and pure angels can both score high; the double morality is the joke. QA tunes the weights. The end
screen shows a breakdown ("Pizza slices eaten: 41") so every run feels like a story.

---

### 3.13 Voices and sounds
- **Walk-by barks.** When you pass within about 35 px of a person, they may shout one short line
  (1–5 words), shown in a speech bubble above them and spoken aloud. Each NPC has a cooldown (8–14 s),
  there is a global gap so two people never talk over each other, and the same line never plays
  twice in a row. Barks react to context: the ranger yells when a bear shows up, Nigel says "love" or
  "mate" depending on your gender, and tourists get excited near El Cap.
- **Accents.** Voices are generated at build time with **Piper** (free, offline, neural TTS; espeak-ng
  sounded too robotic). The accent comes from the speaker's **native-language voice reading an
  English line spelled the way that speaker would say it** (German: "Iss siss se Hahf Dohm?"; French:
  "Oh la la, ze peump!"). A plain English spelling makes the phonemizer switch to proper English and the
  accent disappears. Pitch and speed tweaks per character come from ffmpeg (see the demo's voice script). Every voiced line has a display `text` and a spoken `say` field.
- **Voice casting is provisional.** The current choice per character is in
  `docs/reference/style-demo-voices.py` (for example Skye = `en_US-danny-low`, picked by ear). The human may
  revisit any of them, so keep the voice per character in one data file that's easy to change.
- **Cast of accents:** the player (a Swedish accent, male or female voice), Lasse (a Swedish accent), American tourists, German tourists, a Brit, a Scot, a Frenchman, a stoner Californian
  (slow and low), rangers (low and gruff), and more as content sees fit. Stereotypes are the joke;
  keep them affectionate.
- **Animals** make their typical noise whenever they are close: chipmunk chatter, the raven's croak and
  knock call, a Steller's jay screech, bear huffs, jaw pops and a growl when very close, coyote yips
  and howls at night, crickets at night, and an owl. Volume and stereo pan follow the distance to the
  player, so you *hear* a bear before you see it. Animals in the camp strip are silent; they show a
  blinking warning instead.
- **Ambient sound:** campfire crackle near fires, Yosemite Falls roaring near the falls, and cars on
  Northside Drive.
- **Audio format:** voices are 16-bit, 22 kHz mono WAV (clean, not crunchy). SFX may be lo-fi, in an early-Mac spirit. Voices and SFX are files; animal calls and
  ambience may be synthesised live with WebAudio (see the demo). Sound starts at the first key press.

## 4. Controls (keyboard first, discoverable)

Design rule: **one key does the obvious thing**. The status bar always shows the 2–3 keys that
matter right now, as in `[E] Dumpster dive  [I] Pack`.

| Key | Action |
|---|---|
| ←/→ or A/D | Walk along the ground line. Walking off the screen edge cuts to the next screen. |
| ↑ or W | Go in through the door, trail or path in front of you (shown with a small ▲ marker). In your camp: jump back up to Camp 4. |
| ↓ or S | In Camp 4: jump down into your camp (the camp strip). Elsewhere: crouch or pick up. On a wall topo it means lowering or bailing. |
| Space | Jump, with a realistic motion: anticipation crouch, takeoff with arms up, a gravity arc with knees tucked at the top, legs reaching down, and a landing crouch. Steerable in the air. No real use yet; it's fun. |
| E or Enter | Interact with the highlighted thing. The closest hotspot in front of you blinks its outline and shows its name. With one action it runs at once; with several, a small context menu opens (Look, Take, Use, Talk, Give, and so on), navigated with ↑/↓ and Enter. |
| I or Tab | Open the pack (inventory). ←/→ picks an item; Enter uses it on the current hotspot or yourself; L looks at it. |
| M | Valley map. Travel between locations (costs time). |
| Shift | Run. Chases and crux rest also use it. |
| F | Drop food (chases). |
| H | Help: a pause screen explaining the goal, the keys and the main tips. H or Esc closes it. |
| Esc | Pause (and closes help). |
| 1–4 | Dialogue choices, which can also be picked with arrows and Enter. |

Every menu works with arrows + Enter + Esc.

**On phones** (touch screens, or `?touch=1`) on-screen controls press the same keys: a slide pad
(a short slide walks or moves up/down, a long sideways slide also runs), big E and SPACE buttons, a row
of I M L F B H N ESC labelled like the hints, and a SHIFT button shown only in the crux (where Shift
alone means rest). The picture is scaled by whole device pixels, so it stays sharp.

**NPCs aren't statues.** Most of them shuffle a few steps back and forth now and then (using the same
walk cycle as the player) and then turn back to their usual facing; rangers patrol further. They stop
when they talk. Skye boulders at Columbia Boulder, using the same jump motion and hanging for a moment at the top. The first screen teaches movement and E through a
short, funny intro in Camp 4 (a raven steals your granola and you chase it), not a manual page.

---

## 5. Locations (1994 names)
1. **Camp 4** (hub): tent sites, bear boxes, the bulletin board (goal wall, used gear, partner
   notes), the YOSAR site, Columbia Boulder, and the communal campfire.
2. **Swan Slab**: beginner crag right next to Camp 4, with tourists.
3. **Yosemite Lodge**: the Mountain Room Bar, the cafeteria (dishwashing job), dumpsters.
4. **Yosemite Village**: the Village Store (with recycling), Degnan's Deli, the Visitor Center
   (weather forecast, ranger station), the post office, and the Ansel Adams Gallery (rich tourists).
5. **Curry Village**: the Mountain Shop, the Mountaineering School, the Pizza Deck, showers,
   canvas tent cabins.
6. **The Ahwahnee**: the Great Lounge, fancy tourists, security.
7. **El Cap Meadow and El Cap Bridge**: tourists with binoculars, the base of El Cap, coyotes at
   night, and the approach to the Manure Pile and Cookie Cliff.
8. Crag and wall screens, reached from the map or from the location they start at.
Each location gets a day and a night palette (section 1) and a script-lettered name sign in a
white box, like the remake's "Nilen" and "Domkyrkan" signs. A location can span several screens (Camp 4 has two); the
name sign shows on each of them.

---

## 6. Tone
Rowdy, affectionate and stereotyped: dirtbag pride, cheap beer, Top Ramen, stealing showers, the
smell of old pizza, cold nights, and tourists asking dumb questions. Swedish melancholy in the
narration ("It is cold. It is always cold. But El Cap is beautiful in ze moonlight."). Crude humour is
fine; no slurs and no punching down at real groups. Booze is part of the culture and the
mechanics, not glorified as consequence-free (hangovers cost you).

---

## 7. Team

| Agent | Owns | Job |
|---|---|---|
| **lead** (the main session) | `TASK.md`, `docs/contracts.md`, `CLAUDE.md` | Plans, splits work, keeps the contracts, merges, decides trade-offs, and asks the human about taste questions. |
| **engine** | `src/engine/`, `src/scenes/`, `src/ui/`, `src/main.ts`, build config | Phaser app, 320×240 scaling, palette and night-swap renderer, the three-part screen (world, status bar, camp strip), input map, side-view walking and hotspots, context menu, dialogue runner, pack UI, map, chase and crux mini-game scenes, audio playback, the QA debug hooks. |
| **systems** | `src/sim/` | Pure TypeScript game rules with no Phaser: state, time, stats, economy, threats, climbing resolution, scoring, a seeded RNG. It must run headless. |
| **content** | `src/data/`, `docs/design/` | All locations, hotspots, NPCs, dialogue (English, with accents), items, prices, crags, walls, events, the endings text. |
| **artist** | `art/`, `tools/art/`, `public/assets/gfx/`, `public/assets/sfx/` | Mac palette, backgrounds (day and night), the camp strip, sprites and animations, UI font and script sign lettering, early-Mac-flavoured SFX and short tunes. Everything generated from source files in the repo. |
| **qa** | `tests/`, `tools/sim/`, `docs/qa/` | Vitest for the sim, Playwright scripted runs and screenshots, a headless balance bot that plays thousands of seeded runs per wall, bug reports to owners. |

Agents work only inside the areas they own. Changes across boundaries go through the lead or
the owning agent, and changes to a contract must be written in `docs/contracts.md` before they
are used.

---

## 8. Milestones

Each milestone ends with: all tests green, a Playwright screenshot set in `docs/qa/screens/`, and a
short changelog in `docs/qa/CHANGELOG.md`. The lead shows the human the screenshots before moving
on.

**M0: Skeleton (everyone, in parallel)**
- engine: Vite, Phaser and TS scaffold, integer-scaled 320×240 canvas with the three screen areas, a palette-indexed render
  test, input map, an empty scene with a walking placeholder, the `window.__dv` debug hook.
- systems: state types, seeded RNG, time and stats ticking, unit tests.
- content: schemas filled with the Camp 4 and Swan Slab data, 3 items, 1 NPC.
- artist: the Mac palette file, the pipeline (`.px` text sprites and background scripts → PNG), a Camp
  4 day background, the empty camp strip, a placeholder climber in both genders. Show it next to
  the reference screenshots.
- qa: Vitest and Playwright set up, the first screenshot test, and a sim smoke test.
- engine: update `docs/learn/typescript-for-this-project.md` to match the real code (the owner is
  learning TypeScript through this project).

**M1: Vertical slice.** Camp 4, Swan Slab and the Village Store. Walk, interact, the context menu,
pack, camp strip, dual score, day clock, hunger and warmth, dumpster diving, can returns, one bear chase, crag climbing
that raises skill, the night palette swap, end screen, high score entry. *Play test with the human.*

**M2: The Valley.** All locations and stores, hustles, rangers and the 7-day limit, ranger
chases, coyotes, ravens, chipmunks, partners, the bulletin board, borrowing and trading, weather.

**M3: The walls.** Goal selection, requirement checklist, the topo climbing screen, auto pitches,
the crux mini-game, bivies, storms, bailing, all 5 walls.

**M4: Polish and balance.** Sound and music, endings, the score breakdown, intro sequence,
balance passes until the targets below are met, the full Playwright run-through.

## 9. Balance targets (QA checks these with the sim bot)
- A first-time player can top out on Washington Column in about 30–45 minutes of play and about
  12–18 in-game days.
- The Nose needs good play: about 22–28 days.
- Sea of Dreams is barely possible: under 10% of runs of a strong bot strategy succeed, and only
  with efficient hustling.
- No wall is unreachable by some seed-independent strategy (the bot must prove each one).
- A full run is at most about 90 minutes of real time.

**Early-game targets (the M1 slice; revised after the human's play-test).** Priority when targets
conflict: (1) the human's feel (staying warm, food and money are not easy); (2) an active karma player
survives (clinic under ~10%, bridging with the blanket and warm food) and gets the cheapo bag by about
day 13–15; (3) the other numbers below. The human's feel beats the
bot: after the play-test, staying warm, getting food and getting money felt too easy, and building skill
felt too slow. The numbers below were tightened accordingly (about 20% harder on warmth, food and money;
skill about 1.5× faster), and the bot confirms the new versions.
- Skill: an active player gets near a crag's cap in about 5 sends (not 8–10), and every send shows its gain.
- Cold is the first pressure, not a death sentence: with no bag or tent, a player who uses only the
  fire survives about 6–10 nights before the clinic. Warm gear is a ladder: a moth-eaten wool blanket
  (about $5, a little warmth), then the Village Store cheapo bag, then a real bag (M2). The campfire
  (evening or night, once a day) helps but can't carry you through the season alone. Warm food and drink (hot Top Ramen, Degnan's coffee)
  give warmth, so an active player who spends money and a little time on staying warm lasts until the
  bag; a passive one doesn't.
- An active hustler can afford a sleeping bag by about day 7–9. A lazy one gets it much later (around
  day 15 or after), or never if they also pay the fee every night without leaving camp: total
  passivity is allowed to kill you. A campfire warms you once a day (an evening fire), not without limit. A squatter (skips
  the $3 fee, takes the ranger heat) gets there around day 5–6, and a paying player around day 9–10: the
  shortcut is the dirtbag side of the double morality. The $3 fee stays.
- Early income from hustling is about **$5.50–6.50 a day gross** (raised in M3; the bot measured this, and the bag days stay on target) for an active hustler, spread over several
  hustles (cans, tips, dives, jobs), so no single hustle dominates. After the $3 fee and food, a paying
  player keeps more than the old $1.50 (squatter more than $4); the bot re-measures the day 9–10 and 5–6 targets.
- Squatting is a managed risk, not a timer: squatting every night and scrounging daily gets you evicted
  in most runs, but late (around day 18–24), and a player who mixes squatting with paid nights and
  karma deeds survives the season. (M2's rangers, the 7-day limit and boulder camping build on this.)
- After the 7-night limit a karma player joins YOSAR (karma 15) for a legal spot, and a dirtbag hides in the
  boulders or squats; the reference "payer" pays nights 1–7 and then moves to YOSAR.
- Both sides pay: a karma option pays about 75% of its dirtbag twin in money (plus karma). An *active*
  karma player (pays the fee, picks karma options, works evenings) reaches the bag by about day 9–10 and
  rarely ends in the clinic. A passive player of either kind struggles.
- **Skill path (M2):** Washington Column's South Face needs skill 40 and has to be topped out in 12–18
  days, so an active player reaches **skill 40 by about day 10–12**. Swan Slab caps at 20, so this needs
  After Six and Nutcracker. Their gear (hundreds of dollars new) comes from partners who bring a rack,
  borrowing and used gear, not from buying it new. Skill 55+ (for Half Dome) by about day 18–20 needs
  Nutcracker or Outer Limits.
- Hunger matters: a careless player can collapse, and a bear raid that takes your food hurts for a day.

## 10. Definition of done
`npm run build` produces a static `dist/` that plays in Chrome and Firefox; all five walls can be
won; `npm test` and `npm run e2e` pass; the high score persists between runs; there is no save
function; controls are keyboard-only, and every screen shows its key hints.

---

## 11. Stretch goals

### 11.1 Other climbing areas, same concept
Later, the same game should be playable in other areas: for example **Chamonix**, **Lofoten**,
**Bohuslän** and **Kalymnos**. Each is its own run: a broke Swedish dirtbag, a season with a deadline,
a goal climb, hustles, locals and tourists with their own accents, and a camp strip.

This is not in scope for M0–M4, but it must not be designed out. From M1 on:
- **Area-specific facts live in `src/data/`, not in `src/sim/` or the engine.** That covers the
  locations, crags, goal routes, stores and prices, currency, NPCs and their accents, animals, the
  camping rules (Camp 4's 7-day limit is Yosemite's version), the season length and its ending (snow on
  day 30), and the start date. The sim implements general mechanics (a campsite stay limit, a
  season deadline, a threat that raids food) and the data turns them on and fills them in.
- **Generic words in code.** Name things `goalRoute`, `campsite`, `threat` and `season` in the sim and
  engine, and keep Yosemite names (`camp4`, `el_cap`, `bear`) to ids in data.
- **Art per area.** Backgrounds, signs and local NPCs are per area; the climber, UI, font and palette
  are shared.
- Don't build an area picker, a second area or abstractions for it before the human asks. The goal
  is only that adding an area later is mostly new data and art, not a rewrite.
