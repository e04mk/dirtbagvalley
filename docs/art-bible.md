# Art bible: Dirtbag Valley

**The agreed style sample is `docs/reference/style-demo.html`**: open it in a browser and walk around.
It was built from these rules and approved as the target. Its source (inline JS) shows how the
palette, outlines, stipple, night remap, script signs, status bar and camp strip are done.

**The underlying reference is the Dubbelmoral remake** (dubbelmoral.nu). There are three screenshots in
`docs/reference/`. Study them before drawing anything. Use them for style only: never copy or trace
their art. `docs/reference/look-test.html` is an older sketch (its mockup A is the right pixel
chunkiness, but with a DOS palette and mood, so don't match its colours).

## What the reference looks like (measured)
- **Pixel size:** every art pixel is exactly 3×3 screen pixels in the remake. The world view is
  about 326×175 art pixels, and the home strip below it is about 57.
- **Palette:** the classic **Mac 8-bit system palette**: a 6×6×6 colour cube of 00/33/66/99/CC/FF
  per channel plus grey ramps (EE, DD, BB, AA, 88, 77, 55, 44, 22, 11). Colours seen: sky
  `#CCFFFF`, light blue `#99CCFF`, brick `#CC6633`, greens `#336600`/`#339900`/`#66CC33`, greys
  `#DDDDDD`/`#BBBBBB`/`#888888`, black and white. **A scene uses only about 20–40 colours.**
- **Line art:** crisp 1 px black outlines on light, flat fills. Lots of white and light grey.
  Architecture is drawn as detailed line art (columns, windows, balustrades), in the manner of
  a MacPaint drawing that was later coloured.
- **Textures:** tree canopies are noisy stippled clouds of 3–5 greens with specks of the sky colour
  showing through; brick walls are orange with random single pixels of darker and lighter colours.
  No gradients: flat colour or dither only.
- **Characters:** small, about 28–34 px tall, with outlines and a few flat colours. They read
  clearly because the backgrounds are light and calm.
- **Signs:** each location has its name in a script typeface (like Apple Chancery or Zapf
  Chancery) in a white box with a black border, in a top corner. In-world signs are
  hand-lettered pixel capitals in black on white ("BETRÄD EJ GRÄSET").
- **Composition:** pure side view. One ground line (a 1–2 px green or brown line) that
  characters walk along. Huge landmarks fill the screen and get cropped at the top.

## Dirtbag Valley version
- **Canvas 320×240** (integer-scaled, usually 3× to 960×720):
  - World view 320×176, which can be wider than the screen for scrolling locations.
  - Status bar 320×16: two lines of pixel text (stats, money, day and phase, dual score; key hints).
  - Camp strip 320×48: a side cutaway of your campsite (see `TASK.md` 3.3b).
- **Palette file** `art/palette.json`: the Mac system palette as the base, in its
  original order, plus named ranges for night remapping and colour cycling. Don't invent colours
  outside it.
- **Landmarks in the remake's line-art manner:** El Capitan (the Nose prow, the North America
  Wall's dark diorite patch as a stipple), Half Dome, Yosemite Falls (colour-cycled water),
  Sentinel Rock, Royal Arches. Buildings as detailed line art: the Ahwahnee's stone and timber
  front, the Yosemite Lodge buildings, Curry Village canvas tent cabins, the Village Store,
  and Camp 4 with its boulders, bear boxes, bulletin board and the *Sunnyside Walk-In* sign.
- **Granite gets real detail**, as in `style-demo.html`: light grey fill (`#DDDDDD`), lit faces `#EEEEEE`,
  shaded faces as a 50% checker dither of `#BBBBBB` with a solid core, a speckle texture, **black jagged
  crack systems** (some long and continuous), roofs as black lines with dithered shadow underneath,
  black water streaks as tapering dithered bands, ledges with little stippled trees, and a **talus**
  slope of outlined boulders at the base. Each formation should show its real features: the Nose
  prow, Great Roof and North America Wall on El Cap; Yosemite Falls with Lost Arrow Spire; the Royal
  Arches; Half Dome's sheer face and visor; the Glacier Point apron slabs. Distant ridges are pale
  `#CCCCFF` with a `#9999CC` outline for depth. Pines: stippled like the remake's trees, but tall and
  narrow and darker (`#003300`/`#336600`/`#339900`).
- **Fire and other flickers** change at about 7 steps a second, never every frame: a stable flame
  shape (taller in the middle, yellow core, orange body, red tips) with small variations and the odd
  spark. The same goes for any animated effect: it should feel hand-animated, not random noise.
- **Night:** remap to a dark palette (the same drawing, with dark blue greys and warm window light),
  plus stars and campfire glow through colour cycling. No alpha blending.

## Characters
Draw them like the remake's people (see the zoomed crops in the reference screenshots, and the cast in
`style-demo.html`): **profile view, a big head about a third of the body, a protruding nose and chin, a
dot eye, a visible ear.** Every body part (back leg, front leg, torso, arm, head, props) gets its **own 1 px
black outline**, so black lines separate the arm from the shirt and the shirt from the pants.
Stereotyped body types, affectionately exaggerated: American tourists **really fat** (belly, double
chin, Hawaiian shirt, camcorder, fanny pack, visor and a 90s perm); Germans **tall and thin** (socks in
sandals, bucket hat, glasses, map, backpack); the Frenchman in a **striped Breton shirt**, beret, red
scarf and baguette; the Brit pale and ginger with a mug of tea; rangers in the flat hat.
- The climber: about 32 px tall, with outlines. Man: beard, beanie, flannel. Woman: braid,
  beanie, flannel. Both have patched jeans, a chalk bag and a rope coil when carrying it, and a
  backpack or haul bag when owned.
- Tourists: socks with sandals, camcorders, fanny packs, big hair (1994). Rangers: the flat
  hat, green and grey. Bears: big, brown-black, clumsy. Chipmunks and ravens: tiny and expressive,
  so they read in the camp strip.
- Animations: **walk 6 frames** with legs angled from the hip (a clear A-shaped stride of ±3 px at
  full step), the body bobbing up 1 px as the legs pass, and the swinging foot lifted off the ground
  (see `style-demo.html`). **Jump poses** as in the demo: crouch (knees bent
  forward, arms swung back), rise (legs straight, arms up behind the head with the hands showing above
  it), tuck (feet pulled up, knees forward) and fall (legs reaching down, slightly apart). Run 6, idle 2,
  climb 4. Stay stiff and charming, like the remake,
  rather than smooth.

## Status bar and score icons
- Pixel font of 6×8 with åäö, black on a light grey bar, or white on black at night.
- The dual score: a small grinning raccoon or bear-face icon (red) for **dirtbag** and a halo or
  chalk-bag angel icon (blue) for **karma**, displayed as `Total = Dirtbag + Karma` like the remake.
- The highlighted hotspot in the world blinks its 1 px outline, and its name appears above it.

## Sound
See `TASK.md` 3.13 for voices, accents and animal calls. Music and effects are early-Mac flavoured: simple square and sampled blips, a tinny "Sosumi"-style alert for rangers
(made by us, not the Apple sample), a short banjo-ish Camp 4 theme, a tense chase loop, a quiet
night theme with crickets, and a summit fanfare.
