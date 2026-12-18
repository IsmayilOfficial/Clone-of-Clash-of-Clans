# Yüngül Android Emulator — Clash of Clans

A lightweight, browser-based **Android Emulator Shell** paired with a full-featured **Clash of Clans-inspired village strategy game** (interface in **Azerbaijani**). Build and defend your village on an interactive 12×8 grid, train troops and brew spells, lead the Barbarian King into real-time raids, test your defenses against incoming waves, complete daily quests, and compete in **Clan War League (`Klan Müharibə Liqası`)** for war medals and bonus loot.

> **Note:** All progress saves automatically in your browser's `localStorage` with zero backend required. This is an educational/fan-made simulation and is not affiliated with Supercell.

---

## Screenshots

> *The images below are illustrative preview visuals showcasing the core experience. The live application renders strictly in Azerbaijani with custom SVG sprites and an interactive 12×8 village grid.*

### 1. Android Emulator Launcher
![Android Emulator Home Screen](screenshots/01-android-home.jpg)
Boot directly into a full-screen Android shell featuring a live clock and date, Quick Settings shade, heads-up notifications, recents app switcher, and slim navigation bar.

### 2. Interactive Village Grid
![Village Building Grid](screenshots/02-village-grid.jpg)
Place, upgrade, and drag-and-drop 12 building types across a 12×8 grid, collect passive Gold and Elixir bubbles, clear trees/rocks for bonus Gems, and inspect defense attack ranges.

### 3. Real-Time Battle Raids & Spells
![Raid Combat Battle](screenshots/03-raid-battle.jpg)
Deploy 6 troop types plus the Barbarian King, cast Heal, Rage, and Lightning spells, toggle `1×`/`2×` battle speed, and target enemy bases or test your own village defenses.

### 4. Clan War League (`Klan Müharibə Liqası`)
![Clan War League Modal](screenshots/04-clan-war-league.jpg)
Matchmake against rival clans across 5 trophy tiers, attack 3 war target bases, track the live clan-versus-clan scoreboard, claim war medals and bonus loot, and spend medals in the Medal Shop.

---

## Tools, Languages & Technologies

| Category | Technology | Purpose |
| --- | --- | --- |
| **Language** | TypeScript (`^7.0.2`) | Strict typing across game state, combat AI, war league logic, and UI components |
| **UI Framework** | React 19 (`^19.0.1`) | Component-based architecture and real-time game loop hooks |
| **Build Tool** | Vite 8 (`^8.3.0`) | Fast dev server, production bundling, and static asset copying |
| **Styling** | Tailwind CSS v4 (`^4.3.3`) | Utility-first responsive layout, HUD bars, modals, and day/night lighting |
| **Icons & Fonts** | Lucide React (`^0.546.0`), Google Fonts (`Bricolage Grotesque`, `Plus Jakarta Sans`) | Crisp UI iconography and expressive display/body typography |
| **Graphics** | Custom Inline SVG Sprites + Generated Raster Backdrops | Crisp buildings, troops, obstacles, and dynamic battlefield backdrops |
| **Audio** | Web Audio API (`src/game/sound.ts`) | Procedural combat/UI sound effects and an optional D-Dorian medieval harp loop |
| **Persistence** | Browser `localStorage` | Automatic saving (`fm_coc_save_v2`, `fm_android_prefs_v2`) with offline catch-up |
| **Animation** | CSS transitions & Motion (`^12.23.24`) | Smooth HUD transitions, floating text popups, and combat feedback |
| **Markup** | HTML5 / CSS3 | Full-viewport layout, responsive touch/pointer handling |

### Project Structure

```text
├── index.html                        # Entry HTML (Azerbaijani metadata & Google Fonts)
├── vite.config.ts                    # Vite build config + asset copy plugin
├── screenshots/                      # README preview screenshots
└── src/
    ├── App.tsx                       # Root state, Android shell prefs, offline catch-up
    ├── index.css                     # Tailwind CSS v4 imports & theme rules
    ├── assets/images/                # Wallpaper, app icon, village & raid backdrops
    ├── game/
    │   ├── types.ts                  # Shared game, raid, quest, and war league types
    │   ├── config.ts                 # Buildings, troops, spells, quests, enemy bases
    │   ├── warLeague.ts              # 5 leagues, 6 rival clans, matchmaking, medal shop
    │   ├── sound.ts                  # Procedural Web Audio SFX & background music loop
    │   └── storage.ts                # localStorage save/load, v1->v2 migration, offline gains
    └── components/
        ├── android/
        │   └── AndroidShell.tsx      # Status bar, Quick Settings, notifications, recents
        ├── sprites/
        │   ├── BuildingSprite.tsx    # Custom SVG sprites for all 12 buildings + rubble
        │   ├── TroopSprite.tsx       # Custom SVG sprites for 6 troops + Barbarian King
        │   └── ObstacleSprite.tsx    # Clearable tree, rock, and bush SVG sprites
        └── game/
            ├── ClashGame.tsx         # Core game controller & action handlers
            ├── VillageView.tsx       # Interactive 12x8 grid, drag-and-drop, range rings
            ├── BuildDrawer.tsx       # Building shop & placement selector
            ├── TrainDrawer.tsx       # Troops, Spells, and Hero/Lab upgrade drawer
            ├── QuestsDrawer.tsx      # 5-star chest, daily quests, achievements, defense test
            ├── RaidView.tsx          # Real-time raid engine & Defense Test simulation
            └── ClanWarModal.tsx      # War League matchmaking, scoreboard, shop, history
```

---

## Game Walkthrough

### 1. Booting the Android Emulator Shell
- On load, you arrive on the **Android Home Screen** with a live clock, date, and launcher icon for **Clash of Clans**.
- Tap the status bar (or pull down) to open **Quick Settings**: toggle **Sound FX**, optional **Medieval Background Music**, **Auto Day/Night lighting** (synced to the clock), **Grid Overlay**, **Screen Brightness**, or **Reset Save**.
- Use the bottom Android navigation bar to go **Back** (closes active drawers/modals first), return **Home**, or open the **Recents Switcher**.
- Heads-up **Android notifications** appear automatically when building upgrades, troop training, or Clan War matches finish.

### 2. Building & Managing Your Village
- Your village sits on an interactive **12×8 grid**.
- Open the build menu to place up to **12 building types**, including Town Hall, Gold/Elixir collectors & storages, Barracks, Army Camp, Cannon, Archer Tower, **Mortar** (splash damage), and **Walls**.
- **Drag and drop** any placed building directly onto another open tile (or tap the move button) to redesign your layout.
- Select any defensive structure to preview its **attack range ring**.
- Upgrade buildings using Gold/Elixir, speed up active timers with **Gems**, or demolish non-Town-Hall structures for a 50% refund.

### 3. Passive Resources & Clearing Gem Obstacles
- Gold Mines and Elixir Collectors generate resources continuously—tap floating resource bubbles above them or use **Collect All**.
- Progress keeps ticking while you are away; returning triggers **offline catch-up** for finished builds, queued troops, and stored collector loot.
- Clear natural **trees, rocks, and bushes** scattered around the village to earn bonus **Gems**.

### 4. Training Army, Brewing Spells & Hero Upgrades
Open the army drawer to access 3 tabs:
- **Troops (`Əsgərlər`)**: Train **Barbarian**, **Archer**, **Giant**, **Wall Breaker** (prioritizes walls), **Wizard** (ranged splash), and **Dragon** (flying unit).
- **Spells (`İksirlər`)**: Craft **Heal** (`Şəfa`), **Rage** (`Qəzəb`), and **Lightning** (`İldırım`) spells to swing tight battles.
- **Hero & Lab (`Qəhrəman və Səviyyə`)**: Upgrade individual troop tiers and level up your **Barbarian King** (unlocking a stronger **Iron Fist / `Dəmir Yumruq`** battle ability).

### 5. Real-Time Raids & Defense Test
- Launch a raid from the bottom dock. Scout rival layouts and tap **Next (`Növbəti`)** to reroll opponents before committing.
- Tap or **hold-to-deploy** troops along the perimeter, drop spells directly onto the battlefield, and trigger the Barbarian King's **`Dəmir Yumruq`** aura burst for a speed, damage, and healing boost.
- Toggle **`1×` / `2×` battle speed** at any time. Destruction reaches 1 star at 50% (or Town Hall destroyed), 2 stars for both, and 3 stars at 100%.
- Open the Quests panel to trigger a **Defense Test**, spawning incoming enemy waves directly against your real village layout to expose weak spots.

### 6. Daily Quests, Achievements & 5-Star Bonus Chest
- Complete **Daily Quests** and long-term **Achievements** to earn extra **Gems**.
- Collect **5 battle stars** across raids to unlock the **Star Bonus Chest** filled with bonus Gold, Elixir, and Gems.

### 7. Clan War League (`Liqa`)
Tap the **Medal balance** in the top HUD or the **`Liqa`** button in the bottom dock to open Clan War League:
1. **Matchmaking (`Müharibə`)**: Your trophy count places you in one of 5 leagues (**Bürünc**, **Gümüş**, **Qızıl**, **Büllur**, or **Usta Liqa**). Start matchmaking to pair against one of 6 rival clans (e.g., *Xəzər Qalası*, *Şuşa Qartalları*, *Odlar Yurdu*).
2. **3 War Attacks**: Each war gives you **3 attacks** against 3 locked rival target bases scaled to your Town Hall. After your attacks, rival counter-attacks simulate on the scoreboard.
3. **War Rewards**: Finish a war with **Victory**, **Draw**, or **Defeat** to claim **War Medals** plus bonus **Gold & Elixir**.
4. **Medal Shop (`Medal Dükanı`)**: Spend earned medals on instant boosts:
   - *Qızıl Kisəsi* (+3,500 Gold) — 20 medals
   - *Eliksir Küpü* (+3,200 Elixir) — 20 medals
   - *Müharibə İksir Paketi* (+1 Heal, Rage & Lightning) — 30 medals
   - *Daş Sandığı* (+35 Gems) — 35 medals
   - *İnşaat Çəkici* (finish all active builds immediately) — 45 medals
   - *Kral Gücü Çəkici* (upgrade Barbarian King +1 level) — 65 medals
5. **History (`Tarixçə`)**: Review past war results, final star scores, and medals earned.

---

## Running Locally

```bash
# Install dependencies
npm install

# Start the development server (http://localhost:3000)
npm run dev

# Type-check with TypeScript
npm run lint

# Build for production
npm run build

# Preview the production build
npm run preview
```

---

## Credits & License

Originally created by [IsmayilOfficial](https://github.com/IsmayilOfficial/FM) and expanded with full village simulation, deeper combat, and Clan War League. Licensed under the terms in [`LICENSE`](LICENSE).
