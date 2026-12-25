# Seasonal FX Card

Festival animations, family birthdays and natural Indian birds drawn **over your whole Home Assistant dashboard**, not inside a card. Snow settles on top of your cards and slides off in clumps, diyas burn along card edges, petals land and blow away, and birds fly in and perch on the cards. Made for wall-mounted kiosks.

| Christmas (with birds on the snow) | Diwali evening |
|---|---|
| ![Christmas](images/christmas.jpg) | ![Diwali](images/diwali.jpg) |
| **Pongal** | **Family birthday** |
| ![Pongal](images/pongal.jpg) | ![Birthday](images/birthday.jpg) |

<sub>Previews rendered on a test dashboard. On your dashboard the effects sit on your own cards.</sub>

## Features

- **Ten festivals, on by date**: Christmas, New Year, Pongal, Republic Day, Valentine's Day, Good Friday, Easter, Independence Day, Dussehra and Diwali. Fixed dates are built in, Easter and Good Friday are calculated, and Pongal, Dussehra and Diwali come from a date table you can extend.
- **Effects that use your cards**:
  - Christmas: snow builds up on card tops, clumps fall off the edges (and land on the card below), icicles drip, fairy lights hang across the top.
  - Diwali: diyas flicker along card edges, lanterns hang from the top, a rangoli draws itself, fireworks in the evening.
  - Pongal: a pongal pot boils over on a card with sugarcane beside it, a mango-leaf thoranam, a kolam that draws itself, and the sun rising in the corner.
  - Dussehra: marigold toran and garlands draped across cards, petals settling, embers rising in the evening.
  - Republic Day: tricolour bunting with the Ashoka chakra, a flag waving on a card, tricolour petals.
  - Independence Day: kites flying (and diving), tricolour balloons sliding round the underside of cards, a balloon bunch tied to a card.
  - Valentine's Day: hearts floating up and sliding along card edges, rose petals, heart balloons.
  - Easter: grass and painted eggs on card tops (one wobbles), butterflies that land on cards.
  - Good Friday: kept quiet, with a candle and a few slow white petals.
  - New Year: fireworks and confetti that lands on the cards.
- **Family birthdays**: bunting, a "Happy 30th Birthday, Asha!" banner with their photo, balloons tied to cards, confetti and party poppers. Set the date (with or without the year), or use an input_boolean or calendar to say when.
- **Natural birds**: nineteen Indian species.
  - Day: common myna, red-vented bulbul, purple sunbird, rose-ringed parakeet, hoopoe, green bee-eater, white-throated kingfisher, black drongo, barn swallow, Asian koel and Indian robin.
  - Night: spotted owlet, barn owl, Indian scops owl, brown hawk-owl, Indian eagle-owl, Indian nightjar, black-crowned night heron and Indian stone-curlew.
  - Owls perch facing you. The barn owl sways its head, the scops owl stretches tall with its ear tufts up, and the hawk-owl looks around quickly. The nightjar lies flat along the card edge and opens its wide gape, the night heron sits hunched, and the stone-curlew walks a few steps and freezes.

    ![Night birds: spotted owlet, barn owl, scops owl, hawk-owl, eagle-owl, nightjar, night heron, stone-curlew](images/night-birds.png)
  - **Flight**: each species flies its own way. Mynas and bulbuls flap and bound, the hoopoe undulates, swallows swoop, the sunbird hovers before landing, and drongos and bee-eaters glide. Wings fold on the upstroke.
  - **Perching**: birds flare to land on card tops (and on the snow, knocking a little off). While perched they hop, look back, flick their tails, preen and blink. The hoopoe raises its crest.
  - **Time of day** (follows `sun.sun`): koels and bulbuls at dawn, swallows at dusk, nightjars and night herons after sunset, owls, nightjars and stone-curlews at night. Birds stay away while fireworks are on.
- **Bird stories** (optional, off by default): every so often a short scene plays out on the cards. One scene plays at a time and nothing runs between them.
  - *Myna squabble*: two mynas puff up and bob at each other, scuffle in the air and lose a feather or two, and the loser flies off.
  - *Bulbul nest*: a bulbul brings twigs to build a nest, sits, and three eggs appear. They hatch into begging chicks, she feeds them caterpillars, and the fledglings follow her away.
  - *Cat on the prowl*: a ginger cat climbs up from behind a card, stalks the birds perched there, wiggles and pounces. It misses, the birds scatter, and one scolds it from another card until it gives up.
  - *Drongo chases a koel*: a drongo dive-bombs a perched koel until it leaves, then chases it off.
  - *Parakeet pair*: two parakeets preen each other, touch beaks and fly off together.
  - *Owl and the moth* (night): an owl follows a moth with its head, then swoops for it.

  ![Cat on the prowl: a ginger cat stalks mynas on a snowy card, they scatter and one scolds it from another card](images/story-cat.jpg)

  Scenes match the time of day and fit themselves to the cards on screen. Turn them on with `stories: true`, set how often with `story_every` (minutes), or press **Play a story now** in the editor to see one straight away.
- **Intensity sliders**: one for festival effects, one for how often birds visit.
- **Visual editor** for every setting. Every main switch can also follow a Home Assistant entity, so automations and dashboard buttons can control the card.
- **Light on the kiosk**: one canvas, frame-rate independent, pauses when the screen is hidden, and stops completely when there is nothing to draw.

## Installation

### HACS (recommended)
1. HACS → ⋮ → **Custom repositories** → add `https://github.com/gera-devp/seasonal-fx-card` as type **Dashboard**.
2. Install **Seasonal FX Card** and reload the browser.

### Manual
1. Copy `dist/seasonal-fx-card.js` to `/config/www/seasonal-fx-card.js`.
2. Settings → Dashboards → ⋮ → **Resources** → add `/local/seasonal-fx-card.js?rev=1` as a **JavaScript module** (increase `rev` after every update).
3. Hard-refresh the browser.

## Setup

Add **Seasonal FX Card** once to the view you want the effects on (from the card picker, at the end of any section). Outside edit mode the card takes no space. The effects cover the whole screen of that view. In edit mode it shows a small tile with today's theme so you can find and edit it.

> **Replacing an old bird card:** the birds are built in. Remove the old bird animation card and its resource so you don't get two sets of birds.

## Configuration

Everything is in the visual editor. In YAML:

```yaml
type: custom:seasonal-fx-card
intensity: 6              # festival effects, 1–10
bird_intensity: 5         # how often birds visit, 1–10
bird_size: 1.1
max_cards: 4              # how many cards get snow, diyas, garlands…
evening_hour: 18          # fireworks and embers from this hour until 5 am
birthdays:
  - name: Asha
    date: 1996-12-23      # YYYY-MM-DD shows the age; MM-DD or DD/MM without it
    entity: person.asha    # photo on the banner
  - name: Ravi
    date: 03-14
  - name: Meera
    highlight_entity: input_boolean.meera_birthday   # celebrate while this is on
```

### Options (all optional)

| Option | Default | Description |
|---|---|---|
| `enabled` | `true` | Master switch. |
| `theme` | `auto` | `auto` (by date), `off` (birds only), or a theme to preview: `christmas`, `newyear`, `pongal`, `republic`, `valentine`, `goodfriday`, `easter`, `independence`, `dussehra`, `diwali`, `birthday`. |
| `intensity` | `5` | Festival effects, 1–10: how much falls, floats and bursts. |
| `card_effects` | `true` | Snow, diyas, garlands, eggs and petals on your cards. Off = sky effects only. |
| `max_cards` | `4` | How many cards get decorations (wider cards are picked first; the choice stays the same all day). |
| `evening_hour` | `18` | Evening extras (Diwali fireworks, Dussehra embers, more New Year fireworks) run from this hour until 5 am. |
| `fps` | `auto` | `auto` watches for late frames and steps down 60 → 30 → 20 fps when the screen can't keep up, then tries a step up again later. Or fix it at `60`, `30` or `20`. |
| `min_width` | `0` | Hide the effects on screens narrower than this (px), e.g. `900` to keep phones clean. |
| `reduced_motion` | `true` | Pause when the device asks for reduced motion. |
| `show_<festival>` | `true` | Turn single festivals off, e.g. `show_valentine: false`. |
| `extra_dates` | | Main day for Pongal, Dussehra or Diwali in years after the built-in table, e.g. `diwali=2031-11-14, dussehra=2031-10-24, pongal=2031-01-15`. |
| `birthdays` | `[]` | List of `name`, `date`, `entity` (person for the photo) and/or `highlight_entity`. |
| `birthday_text` | `Happy Birthday` | Greeting. With the default text and a known year the banner says "Happy 30th Birthday, Asha!". |
| `show_age` | `true` | Use the year to show the age. |
| `birthday_first` | `true` | A birthday wins over a festival on the same day. |
| `birds` | `true` | Birds on or off. |
| `bird_intensity` | `5` | How often birds visit, 1–10. |
| `bird_size` | `1` | 0.5–2. |
| `bird_perch` | `true` | Birds (and Easter butterflies) land on cards. |
| `birds_on_festivals` | `true` | Birds also visit on festival days. |
| `owls_at_night` | `true` | Owls and other night birds (nightjars, night herons, stone-curlews) after dark. |
| `stories` | `false` | Bird stories: a short scene now and then (see Features). |
| `story_every` | `15` | Minutes between stories (2–240; each gap varies a little). |
| `enabled_entity`, `theme_entity`, `intensity_entity`, `birds_entity`, `bird_intensity_entity`, `stories_entity` | | Optional entities that win over the matching setting (see below). |
| `debug` | `false` | Small overlay with the theme, frame rate and which cards are decorated. |

## Festival dates

| Festival | Days shown |
|---|---|
| Christmas | 24–30 December |
| New Year | 31 December – 1 January |
| Pongal | Bhogi to Kaanum Pongal (the day before Thai Pongal to two days after) |
| Republic Day | 26 January |
| Valentine's Day | 14 February |
| Good Friday / Easter | Calculated every year (Easter Sunday only) |
| Independence Day | 15 August |
| Dussehra | Ayudha Puja and Vijayadashami |
| Diwali | Dhanteras to Bhai Dooj (two days either side of Lakshmi Puja) |

Built-in main days (from the panchang):

| Year | Thai Pongal | Vijayadashami | Diwali (Lakshmi Puja) |
|---|---|---|---|
| 2026 | – | 20 Oct | 8 Nov |
| 2027 | 15 Jan | 9 Oct | 29 Oct |
| 2028 | 15 Jan | 27 Sep | 17 Oct |
| 2029 | 14 Jan | 16 Oct | 5 Nov |
| 2030 | 14 Jan | 6 Oct | 26 Oct |

For later years add `extra_dates`, or open an issue. Pongal falls back to 14 January when the year isn't listed.

## Control from Home Assistant

Point any of the `*_entity` options at a helper and it overrides the setting:

- `enabled_entity`, `birds_entity`, `stories_entity`: `on`/`off` (input_boolean, switch, binary_sensor…).
- `theme_entity`: `auto`, `off` or a festival name (`Diwali`, `Deepavali`, `New Year`…). An input_select works well.
- `intensity_entity`, `bird_intensity_entity`: a number 1–10, or 0–100 (divided by 10).

```yaml
input_select:
  seasonal_theme:
    name: Seasonal theme
    options: [auto, off, christmas, newyear, pongal, republic, valentine, goodfriday, easter, independence, dussehra, diwali, birthday]
input_number:
  seasonal_intensity:
    name: Seasonal intensity
    min: 1
    max: 10
    step: 1
```

For example, an automation can turn effects down at night by setting `input_number.seasonal_intensity` to 3.

## Performance

Everything is drawn on one transparent canvas above the cards (below dialogs) that ignores taps. Particle counts follow the intensity, near snowflakes use a pre-rendered soft sprite, and fireworks use additive blending. The card finds your cards every 3 seconds and follows their positions four times a second. When no festival is on and no bird is visible, the animation loop stops and only wakes for the next bird or the next date check.

### Smoothness on glass dashboards

If your cards use `backdrop-filter: blur(...)` (glassmorphism), the browser has to redo every blur each time the overlay changes, because the blur shows what's behind each card. With snow falling 60 times a second over a dozen blurred cards, a small kiosk GPU can run out of time and the whole dashboard stutters. The default `fps: auto` handles this: it notices late frames and drops to 30 or 20 fps, which halves or thirds that work, and it remembers the setting across reloads.

To see what's happening, turn on `debug: true`. The overlay then shows the target and actual frame rate, the share of late frames, the card's own drawing time, how many cards are glass, and which GPU the browser uses. If it says **SOFTWARE**, Chromium isn't using the graphics chip at all. Check `chrome://gpu`, and try starting Chromium with `--ignore-gpu-blocklist --enable-gpu-rasterization`; that helps the whole dashboard, not just this card. Lowering `intensity` or `max_cards` also helps a little.

## Changelog

- **1.2.0** — Bird stories (optional): six short scenes (myna squabble, bulbul nest that hatches, cat on the prowl, drongo chasing a koel, parakeet pair, owl and the moth) that play now and then with the birds on your cards. New options `stories`, `story_every` and `stories_entity`, plus a Play a story now button in the editor. The bird frequency slider now says which way is more often.
- **1.1.2** — Fixes the animation getting jerky after a few minutes. Every 20 seconds the card started an extra animation loop, so after five minutes about 15 loops were drawing the same frames. Now only one loop ever runs, and a stray duplicate stops itself. Frame rates saved by earlier versions are ignored.
- **1.1.1** — Smoother on glass (blurred) dashboards: the new default `fps: auto` steps down to 30 or 20 fps when frames arrive late and steps back up when there's room. Card scans run in idle time instead of inside animation frames. The debug display now shows late frames, drawing time, glass cards and the GPU in use.
- **1.1.0** — Seven new night birds: barn owl, Indian scops owl, brown hawk-owl, Indian eagle-owl, Indian nightjar, black-crowned night heron and Indian stone-curlew, each with its own flight and perching behaviour. A new evening set of birds after sunset, and up to two night birds at once at high bird intensity.
- **1.0.1** — More natural perched birds: crouched posture with toes gripping the card edge, a soft contact shadow, gentle breathing and the odd feather-shake, soft top lighting instead of an outline, and a front-facing spotted owlet that swivels and tilts its head, bobs and blinks slowly.
- **1.0.0** — First release.

## Credits

Bird species and behaviour are drawn from common Indian birds; festival dates from the Hindu panchang.

## License

MIT
