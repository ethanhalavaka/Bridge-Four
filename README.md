# BRIDGE FOUR V12 — Bonds, Beasts & Battle Mastery

A cumulative GitHub Pages release. This contains the complete V11 campaign and the V10.6 recruitment, quests, crafting and dungeons; no intervening deployment is required. All V12 changes take precedence over older release notes below.

## Installation / existing saves
1. Back up your original GitHub repository/branch and keep the V11 ZIP. Extract this ZIP.
2. Upload **the contents** (index.html, style.css, scripts and the assets directory) into your existing GitHub Pages repository. Do not upload a containing folder unless Pages is configured for it.
3. Open the Pages URL and refresh. V12 uses its own localStorage slot prefix. On the same origin, an existing campaign is offered for migration when the corresponding V12 slot is empty; continuing saves a separate V12 copy. Earlier saves are not overwritten. Different origins/devices do not share localStorage. Previously spent weapon-enhancement ranks migrate to iron materials rather than carrying forward the retired rank mechanic.
4. On iPad use the top tabs or START; B returns to the map. A selects, directional keys move/cycle. Tap a nearby character to open its actions, or approach then press A. Recruitment and quest acceptance use a short Yes/No dialogue. V12 places HP and SL above the map; the ellipsis menu contains the belt, Spren journal, regional map, game settings and log.

## Battle
Allied rear-facing art and a diagonal two-on-two formation; distinct companion sprites, animated strike/cast movement, basic floating impact indicators, and Syl when bonded. One action per active fighter per round. Commands: Strike (weapon family and activated attacks), Defend (guard, evade, parry, counter, protect, taunt), Tactics (heal, focus, cleanse, rally, retreat and fabrials), Syl (only when available), Switch Ally (consumes the outgoing companion's action), Combo (requires 100 energy and both actions). Choose a target by touching the sprite or selecting a target button. Tap an enemy outside target selection to inspect discovered data. No pre-confirmation damage preview.
Speed includes equipment encumbrance and Strength; action priority and temporary statuses also matter. Defence/armour integrity, weak/resisted attacks, critical hits, guard interception, status effects, combo energy, boss phases, elite traits, tactical adaptation and party reserves. No burning or hard stun status. Bleeding, venom, stagger, exposed, weakened, seal, disorientation etc. have bounded durations. A battle displays the resolving order. All equipment and proficiency stats are balancing starting values, not final tuned values.

## Gear & forge
Six slots: main hand, off-hand, helmet, body, feet, accessory. Shield or dagger off-hand; bow/crossbow/great weapons occupy both. One socket per item, only Rare/Epic/Legendary. Common/uncommon have no sockets. Socketed weapons/gear can be evolved without losing their socket. Common (white), uncommon (green), rare (blue), epic (purple), legendary (orange), modest attack scaling. Legendary is Shardforged. No +1/+2/+3 enhancement mechanic in V12.
At the smith/quartermaster choose Forge: craft, evolve, socket/extract, fabrials, restore, salvage, experiment. Restore rare infusion/resonance apparatus recovered from deep expeditions to unlock Epic/Legendary evolution. Conventional and legacy recipes are available; experiments discover exact combinations without consuming incorrect mixes. Restore Shardplate integrity with Storm dust; full plate requires helmet/body/boots. Evolved gear has its own per-item ID, not a shared global enhancement rank. Five matching gear pieces unlock the Shardforged/Storm-infused set benefit; two-handed items are one piece. Equip gear for companions via Party > Develop > Equipment.

## Spren & gemstone system
Seek Spren via exploration (or ellipsis > Seek Spren) in the right habitat. D/C/B/A/S trials track specific tactical actions, wins and elite encounters; S also requires a deep sanctum. A successful trial remains complete after failed attunement. Discover eight affinities (Wind, Dark, Stone, Life, Storm, Light, Frost, Gravity). Gemstones correspond to affinities: sapphire, amethyst, jasper, emerald, diamond, sunstone, moonstone, obsidian. Common/uncommon/rare gemstone materials drop in combat and deep expeditions.
The Sprenkeeper's Belt has six slots: insert ordinary gemstones, bond a discovered Spren of the matching element after completing a trial, then socket into equipment via forge. Failed attunement consumes the gemstone, except preservation skill. Repeat sightings permit another trial and repeat acquisition. Extracting a Spren gemstone requires an empty belt slot. Empty loose gemstone materials do not occupy belt slots. Belt contents provide no combat bonus. Rare/Epic sockets grant passive stats; Legendary Spren-infused sockets awaken the paired elemental blessing and enemy status. Matching gems amplify passive contributions; highest ranked matching Legendary Spren determines active affinity, and resonance amplifies its potency by 5% per additional matching socket. One active elemental affinity per character. Each Spren earns bond XP with victories.
Base bonding probabilities (D/C/B/A/S):
- Common: 100/66/33/10/5%.
- Uncommon: 100/75/50/25/10%.
- Rare: 100/100/75/50/25%.
The Spren Attunement skill gives +15/+25/+35% relative probability (capped at 100), displayed both as bonus and final likelihood. Spirit Sight, Gem Preservation, Deep Resonance, Shared Affinity, Elemental Mastery, Efficient Infusion and Perfect Resonance form the fourth skill tree; advanced tiers require additional earned bonds. Syl has a separate story bond/evolution tree.

## Character & storyline
Active offensive loadout, passive slots, three class specialisations each (level 6 and guild duel requirement), companion skill points, equipment, bonds and weapon/technique proficiency. Companion Moash automatically joins following the Syl bond if not already recruited, then a later broken-oath event becomes available after level 6 and shared victories. This is an original campaign branch; the existing individual recruitment quests remain for other allies.
 
## Dungeons and discovery
Original expanded multi-floor dungeons, hidden chambers, companion recruitment objectives, guild, field contracts and merchants remain. At Training Hall choose Resonance Vaults for five seeded procedural floors, Standard, Elite, or Restricted Healing modifiers. Defeat each patrol before descending. Guardian victory grades an expedition based on clear, optional caches, weaknesses, survival and damage; bonus loot and forge apparatus. Existing terminal sanctum boss victories also record a dungeon grade. New Elite bounty hunts are available at the Training Hall alongside the existing bounty board. Bestiary records encountered enemies, kills, revealed weakness and resistance.

## Validation
Syntax checked all JS; a Node VM with a lightweight DOM/canvas stand-in was used to load all scripts, initialise saves and menus, resolve a multi-enemy formation battle through victory, evolve gear to Legendary, and validate affinity and probabilities. The local Chromium executable was unavailable, so full browser/iPad touch and visual QA was not completed. Sprites are pose-based with animation effects, not separate hand-animated frames for each weapon or attack. New balance values are intentionally initial playtest values. Test on a copy or keep V11 available before deploying over your normal Pages URL.
# Bridge Four V10.6 — Fluid duels, crew stories & the forge

An unofficial, original fan adventure with HD-2D-inspired art. This is a static HTML/JavaScript game; nothing runs on a server except ordinary GitHub Pages hosting.

## Install / update on GitHub Pages
1. Download and extract the ZIP.
2. Upload **all** contents to the same repository folder that contains your existing index.html. Replace files of the same name.
3. Include upgrade.js, items.js, the assets folder and **every file in assets/audio**. The game expects the directory structure in this ZIP.
4. Commit, allow Pages to deploy, then refresh your current game URL. Use Safari or Chrome. A first tap is required to activate audio on mobile.
5. Existing localStorage save slots use the same keys. Progress is stored on the same site URL/browser/device; it is not synchronized across devices. To view the redesigned Chapter I, choose an empty save slot and select New adventure. An existing completed Syl bond stays completed.

## V10.6 — Fluid movement, combat and progression

This version supersedes V10.5 tag-team control. **Kaladin is always the player-controlled fighter.** All fights take place in the horizontal side-view lane, including crew encounters and escorts. The existing save keys remain unchanged. The older sections below are historical version notes; V10.6 rules take precedence.

### Navigation and responsive combat
- The logical grid remains for collision, hidden doors and encounters, but Kaladin, followers and the camera interpolate between tiles. The D-pad repeats at a consistent animation-driven interval, and sliding the thumb between direction buttons changes direction. Keyboard holds work without waiting for system repeat. Tap-to-walk paths remain available.
- Contextual object interactions, stores, the forge and companion conversations dismiss when you walk away; cutscenes and game/settings menus remain modal. Chests already award their contents immediately. No B press is required to resume map walking.
- Combat uses accelerated/decelerated movement, quicker directional reversal, interpolated weapon lunges, buffered attacks, jump buffering, a larger jump arc, hit sparks and brief hit-stop. Core range, charge, parry and directional attacks are preserved.
- HD character battle art no longer switches to the low-detail fallback based on the equipped weapon. The top-down hero uses the HD walk atlas while exploring. The high-resolution hero is still shared across weapon types; distinct frame-by-frame poses and weapon-in-hand art would require further artwork.
- Groups fight one after the other in the same encounter. Current HP, Stormlight, stamina, momentum and special cooldowns carry into the next opponent. Victory rewards are granted only after all opponents are defeated.
- With a recruited active companion, choose Crew assist or Tactics → Crew assist; a selected bridgeman briefly enters with their specific cover, attack, shield or healing action, then exits. No control switching. Shield wall still activates during boss ultimates. Practice yard now offers crew-assist drills rather than tag-team swapping.

### Guided tutorial
Visit the Training Hall near Gaz. The first spear drill contains 16 gated technique checks, followed by an actual sparring bout: approach, retreat, jump, crouch, standing attack, advancing strike, sweep, aerial strike, dive, rising strike, charge, standing block, low block, jump over sweep, duck high strike, perfect parry. Each step advances only after the technique succeeds, not after elapsed time. Tutorial health and Stormlight are restored on leaving. A completed tutorial can be replayed at the Training Hall without farming its first-time reward.

### Meaningful recruitment
Teft joins after training; Rock asks for a camp supply bundle; Lopen has a missing satchel on Bridge Approach; Moash challenges you to a safe duel; Skar needs a scout report from the north lookout; Dabbid is stranded in the upper Watchpost and needs a salve; Drehy asks you to defeat the Tower deserter. Talk/Accept task, complete the objective, and return to Invite to crew. Companion objectives appear in Quests. Existing recruited allies stay recruited.

### Character progression
- Character → Attributes grants one allocation point for each level beyond level 1, including prior levels in older saves. Seven attributes: Strength, Dexterity, Vitality, Endurance, Intellect, Perception and Charisma. Separate from skill points. Three-point milestones enhance charged strikes, recovery or guard efficiency. Reset for 25 spheres.
- Selected ordinary weapons have minimum STR or DEX requirements to equip; currently equipped old-save gear is retained.
- Win encounters to gain weapon mastery XP; varied moves, perfect parries and taking no damage boost the technique grade and mastery reward. Each 40 mastery XP adds a rank (up to rank 5) with a small weapon-family damage bonus.
- Syl's existing level/bond evolution remains. A successful Wind Gust creates a brief opening for an aerial, diving or rising follow-up with increased impact. Radiant Surge remains available when wielding Sylspear.

### Creature variety, loot and economy
- Four original HD-2D creature designs: basalt burrower, plateau glider, stoneclaw and storm wisp. Their attack rhythms, visual silhouettes and weaknesses differ. Charged attacks, advancing strikes, low attacks, aerial attacks or ranged abilities can exploit different opponents. Rare storm-touched variants offer higher rewards.
- Every cleared normal enemy drops an appropriate material (iron scrap, fang, shell, membrane, storm dust or gemstone). The Bridge Four forge, also accessible at the quartermaster counter, crafts equipment, enhances ordinary weapons to +3, experiments with combinations to discover recipes, and salvages spare gear. Incorrect experimental recipes do not consume materials. Enhancement is tracked by weapon type/ID, not individual copies.
- Specialist merchant Vey rotates between the warcamp, North Barracks and Bridge Approach each day; limited daily materials. Buyback protects the last 12 sold items.
- Guild bounty board offers named hunts and contribution rewards. Repeatable storm-washed salvage deposits appear in some dungeons on even-numbered in-game days. This is a day-based resource event, not a full simulated highstorm.
- A loss to a field enemy can create a named rival in that region; it becomes stronger on repeat defeats and drops a named weapon when finally defeated. Rare foes can also drop Stormglass Pike, Wardbreaker or Ashfang, each with its own combat modifier.

### Tests and scope
Verified using the actual HTML-backed simulated DOM and pointer input: all 16 technique checks and final sparring win; map interpolation; walking away from forge; earned recruitment; consecutive waves with persistent resources; temporary assists; actual craft/enhance/experiment/salvage transactions; attribute investment/respec; buyback; bounty rewards; nemesis creation and defeat; named loot and mastery; HD new creature rendering. Previous dungeon paths, story progression, save migration, live attacks, stamina, pause and escape regressions also passed. No physical iPhone or iPad test was available. Animation still uses interpolated original sprites, pose transforms and effects, not a dedicated commercial-quality fighting animation engine. 
More extensive procedural dungeons, fully branching companion arcs, linked gemstone builds, an evolving barracks and a full dynamic faction/weather simulation are future expansion ideas, not claimed as completed here.

## V10.5 — Combat expansion
- **Tag team:** Activate a companion before combat. In party encounters, tap Tag team (or Start/Select → Tag team) and choose a fighter. Each has separate HP, stamina, stats and a weapon. Swapping has a five-second combat-time cooldown. Incoming companions take control immediately; the outgoing fighter leaves a ghosted assist. Teft and Kaladin strike or cover; Rock and Drehy shield; Lopen flanks; Moash breaks armour; Skar provides ranged cover; Dabbid heals. Exhausted fighters automatically give way to another surviving member without an assist. Companions return to full health between encounters. Kaladin retains his campaign health. Solo and guild duels remain one-on-one.
- **Three-stage bosses:** The first stage is guarded; charged attacks and parries break armour. At two-thirds HP, pursuit attacks have shorter warning and recovery. At one-third HP, the boss mixes wide ultimates into its sequence and leaves a long recovery window; attacks during this recovery deal 35% more damage. A hit cannot skip a complete phase. During an ultimate, tap Crew shield! and complete DOWN, B, LEFT in 3.5 seconds to reduce the next ultimate's damage by 75%.
- **Opponent styles:** Each archetype has a consistent, learnable attack sequence and authentic differences in reach, windup, recovery and movement. Deserters alternate slashes, sweep, high strike and heavy cleave; axehounds use two snaps then pounce; listener scouts use long thrusts and a counter; warforms use aggressive combinations; ridge raiders backstep; hunters leap; archers maintain distance and vary their volleys; armoured sentinels guard during windups; Shardplate deserters guard and crush; Shardweapon deserters use devastating extended arcs. Guild sentinels, skirmishers and channelers have their own class patterns, with rank-dependent opening moves. Bosses use archetype-specific patterns in each phase.
- **Radiant surge:** Once Sylspear is unlocked and equipped, choose Tactics → Syl · Radiant surge. Complete RIGHT, A, UP in 3.5 seconds. Uses 8 Stormlight; executes a powerful armour-piercing strike and gives Kaladin seven seconds of +32% attack damage and +18% movement speed with a blue-white energy mantle, crackling particles and luminous spear trail. The special has a 12-second cooldown. Energy fades normally; it is not a permanent transformation.
- **Ranged Shard powers:** With Sylspear equipped, Tactics → Wind gust fires a blue-white projectile with a 255-unit reach. Recovered Shardblade grants Shard flare with a 280-unit reach. Each consumes 7 Stormlight and 21 stamina; projectiles can miss if the enemy moves.
- **Practice yard:** Enter the southeast Bridge Four barracks (south of Gaz); approach the dummy near the bunks and select Practice. Try stationary weapon practice, tag-team practice, or a three-phase boss simulation. Teft and Rock are temporary practice partners if you have no active crew. Leave through Tactics → Retreat or finish the dummy. Practice restores HP and Stormlight, consumes no salves, and grants no XP, currency, loot or quest progress. Existing story spear training is still a separate quest.
- **Verification:** Actual HTML-backed event tests cover the barracks interaction, tag selection, separate health and weapons, cooldown, outgoing assist, automatic swap after exhaustion, all three boss thresholds, ultimate shield, radiant combo, both ranged projectiles hitting, safe practice state restoration, and two cycles of each ordinary opponent's attack sequence. Previous combat, exploration, item art, audio mute, Insight and save-regression tests passed. Visual effects are rendered over the existing HD sprites; no new frame-by-frame character animation or human voice recording is included. No physical iPhone/iPad was available for testing.

## V10.4 — HD inventory art
All 27 existing inventory items now have distinct original, high-detail fantasy item artwork in a transparent WebP sprite atlas. Equipment slots, backpack, market buy/sell lists and battle rewards share these icons. Common, uncommon, rare, epic and legendary item frames retain their distinct grade-name colours. Empty equipment slots display a dim silhouette. Larger 128-pixel canvas backing stores render sharply on phones and tablets. A fallback keeps the original icons usable if the atlas fails to load. Item stats, levels, saves, combat and pricing are unchanged.

## V10.3 — Side-view combat
One-on-one combat (including guild challenges and training) uses a horizontal side-view arena. Kaladin and his opponent begin near opposite ends of a location-appropriate HD backdrop. They can advance, retreat, jump, crouch, attack, and block without changing the exploration map. Party and escort encounters retain open-arena movement.
- Left / right: move. Up: jump. Down: crouch. A: standard attack; hold and release to charge. B: hold to block; a precisely timed block parries. Down + B guards low sweeps. Low sweeps can also be jumped; high strikes can be ducked.
- Forward + A: advancing strike. Down + A on the ground: low sweep. Jump + A: aerial strike. Down + A in the air: diving strike. Crouch, then up + A: rising strike. One aerial attack per jump. Neutral Attack can still approach when out of range.
- Weapon-specific damage, recovery, reach and stamina still matter. The gold line marks reach and the red ground strip telegraphs the enemy's next impact.
- Once Sylspear is equipped, open Tactics and select Syl · Lashing strike. Complete RIGHT, A, UP in 3.5 seconds. Success costs 8 Stormlight and executes an armour-piercing strike. A missed or expired sequence consumes no Stormlight, but has a brief retry cooldown.
- Against a boss ultimate in a party encounter, Crew shield! replaces the Tactics shortcut while the warning is active. Complete DOWN, B, LEFT within 3.5 seconds to reduce the next ultimate's damage by 75%. A short cooldown prevents repeated shields. Combat briefly pauses during either timed challenge; the challenge timer uses real time. Start/Select still opens tactics.
- Art uses the original HD combat sprites with smooth position interpolation by time step, shadows, tilt, crouch squash, jump arcs and strike effects; it does not yet contain individually drawn animation frames for every pose.

## V10.2 — Insight
In Skirmishing Tier 2, Insight replaces Cunning. Unlock it with 4 points invested in Tier 1 and Scavenge at rank 3. Its passive highlights nearby, undiscovered secret walls with a faint purple glow, within 2, 3 or 4 tiles at ranks 1, 2 or 3. The walls stay closed until inspected, and the glow never reveals unexplored map tiles. The original +1 DEX per rank remains. Existing Cunning ranks are migrated automatically.

## V10.1 repair
The Party tab now has its required HTML panel, preventing a runtime error during battle setup. Six direct combat buttons remain visible above the controller on touch screens. Attack approaches the enemy if outside weapon reach; manual movement overrides the approach. Tap Charge, Dodge / parry, Guard, Tactics or Salve independently of A/B. Existing save slots remain compatible.

## Controls
- Exploration: D-pad or arrows/WASD; A/Enter selects or interacts; B/Escape backs out. Walk past an open regional path to transition. Tap the map to walk toward a tile.
- Party battle: D-pad moves continuously. Tap A (Space/Enter/E) to strike; hold for at least 0.48 seconds and release to charge. The gold circle shows current reach. Solo duels use the side-view controls described above.
- Historical V10.5 party battles used a 2D arena: tap B (Shift/B) to evade. Press within the last 0.30 seconds before a telegraphed hit while in range for a perfect parry. Hold B to guard. Red circles show impact areas. Stamina depletes from strikes and defence and recovers when you disengage.
- Start or Select opens a paused tactical menu. Choose abilities, healing, combat stances, or Focus/Protect crew commands. Press B or Resume to return. Shard strike is available only with Sylspear or a recovered Shardblade.
- On phones and touch tablets a unified D-pad and separated A/B buttons remain fixed at the bottom. Larger tablets use larger controls. Keyboard input remains available on desktop.

## Chapter I — The Unbroken
Speak to Gaz, visit the Training Hall (Spear training), then follow the eastern road to the Watchpost Descent. Practice movement, attacking and blocking. Explore three floors, choose how to help a wounded survivor and what to do with a scavenger, defeat two trial guardians, then face a three-phase guardian while protecting the survivor. A rescue choice changes the survivor's initial HP. The bond is earned only after defeating the guardian; prior completed saves remain complete. Sylspear is still unlocked by the existing bond progression (level 3).
Chapter II, the crew rescue and oath, remains available once Syl is bonded. The same real-time combat is used for training challenges, ordinary encounters and Chapter II. Defeat means retreat/pass out with a loss of spheres but retained gear.

## World and equipment
- Additional floors beneath the main dungeons, persistent exploration fog, indistinguishable closed secret walls and automatic discovery/opening on inspection.
- Fewer natural obstacles. Fixed bridges and deployable crossings (two active companions required) in Bridge Approach and Shattered Crossing. Cross normally, with no click at the landing. Random encounters roll 10–18 eligible grass steps; elite enemies pursue.
- Front-facing HD equipment art and a separate Party tab, enabled when Syl or crew are recruited. Quests replaces Journal.
- Reach, recovery, stamina, charge and armour penetration vary by weapon: spear, dagger, sword, rapier, axe, flail, staff, greatsword and bow. Bows fire arrows. Shard strikes penetrate ordinary defence; Shardplate armour must be broken. Additional enemy archetypes use colour variants of the existing combat artwork.

## Audio
Eight original, locally rendered orchestral-style instrumental MP3 loops and fifteen action WAVs. The old robotic dialogue files have been removed. Character dialogue now uses the installed English speech voices that your browser exposes, favoring enhanced/premium voices and matching distinctive voices to characters where available. Open Settings → Choose and preview character voices to select the cast yourself. Choices persist locally. Voice quality depends on device voices; no new professionally recorded or neural voice-over files are included. All audio is adjustable and master mute cancels speech and mutes music and effects. Apple browsers may need a tap after load or returning from background.

## Verification and limitations
V10.4 tests verified all 27 unique rendered item icons, rarity styling hooks, the empty headgear silhouette, equipment/backpack rendering, market categories and battle reward artwork. The icon contact sheet was visually inspected. Previous combat, voice settings, Insight and progression regressions also passed.
V10.3 tests exercised actual HTML controls and simulated pointer events for all directional attacks, jump, crouch, block, training victory, Syl combo success/wrong input/timeout, boss-ultimate crew shield, and existing exploration/Insight functionality. Rendering was visually inspected. No physical iPhone/iPad test was available.
V10.2 tests verified the actual Insight skill button and tier gate, rendered purple light only on the secret wall, rank-dependent detection range, fog exclusion, manual inspection and save migration. The V10.1 combat and progression regression tests also passed.
Tests using the real HTML structure and simulated pointer/click events exercised training victory without forced damage, direct attacks, A/B, held D-pad movement, guard, pause, retreat and Party navigation. Additional game simulation tests exercised new-game progression, trial gating, dungeon pathfinding, bridge passability, Party navigation, live attack and stamina, tactical pause, retreat and save migration. A real iOS Safari device/full live browser was not available in the development environment. Weapon animation and audio balancing are an initial playable pass, and difficulty may need tuning with actual play.

---

## Version 11.0 — Formation Battles & Deep Expeditions

This release replaces real-time combat with a turn-based formation engine.
Existing original HD-2D artwork, equipment, skills, companion recruitment,
crafting, audio settings and campaign story progression are retained.

### How to fight
- Choose one command for Kaladin, select a target if needed, then choose a command for the
  active companion (if available). The round resolves in speed order.
- Guard has priority. Heavy, quick, low and rising strikes have different advantages.
  Weapon shapes, learned skills, shard attacks and Stormlight still affect damage.
- Two allies and two enemies can be active at once. Enemy reserves fill vacated slots
  during the round but do not attack until the next round. A defeated ally can be replaced
  by an available reserve; Kaladin passing out ends the encounter.
- Loot and XP are awarded once after the entire group is defeated. Companion health persists
  between encounters and recovers at rest sites. The first active Party companion joins Kaladin.
- Guard when a boss charges its ultimate. Some encounters retain scout-protection
  objectives. The Training Hall's spear tutorial teaches the new turn-based commands.
- A/Enter: confirm; B/Escape: undo the current selection; directions: select commands; START:
  encounter info or adventure menu. Click/tap buttons or an enemy sprite when choosing targets.
- At victory, press START or the equipment button to review equipment, skills, party or quests.
  B from a tab returns to the rewards. Continue returns to the map. Rewards cannot be claimed twice.

### Dungeon exploration
- Five dungeon sites now have three floors each (15 floors total). Existing floors have
  large eastern wings, additional rooms, alternate corridors, patrols and caches. The Chasm
  Warrens, Ancient Cistern, Buried Storm Shelter and Greatshell Nest each gained a third floor.
- Stairs to deeper levels are in distant chambers. Visit a floor once to unlock it at
  that dungeon's surface entrance. Unvisited floors remain locked.
- Darkness uses line-of-sight discovery. Concealed chambers are solid map cells
  until a plain wall is inspected. Neither the hidden room nor its loot is drawn before
  opening. An opened secret persists on the current save slot.
- The Training Hall offers two new multi-stage expedition contracts, The Lost Cartographers
  and Echoes Beneath the Shelter, with clues, choices, return visits, a guardian encounter,
  materials, contribution and sphere rewards.

### Install / update
1. Back up your current repository and keep your original ZIP.
2. Extract this ZIP. Upload **the contents**, including the assets directory and
   campaign11.js, into the repository root (replace matching files).
3. Commit the changes. Keep GitHub Pages pointed at the same branch/root.
4. Open the existing Pages URL; refresh after deployment. The existing localStorage save-slot
   prefix is unchanged, so saves on that same origin should remain available. New rooms, floor
   unlocks and contracts are stored within the same slot.
5. If updating a home-screen web app, close it and reopen after refreshing in Safari.

Validation: Node syntax checks and a simulated DOM/JS gameplay harness verified battle
initialization, three-enemy reinforcement and reward aggregation, switching into inventory and
returning to victory, routes to every down stair, secret opening and floor-unlock menus.
A real-device/touch or browser rendering playthrough has not been completed; balance and visual
placement may need tuning after use on iPhone/iPad. Original assets are retained; the new
formation presentation is not a copy of another game's visual interface.
