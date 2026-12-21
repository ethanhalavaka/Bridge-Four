# Bridge Four V10.1 — Combat Repair

An unofficial, original fan adventure with HD-2D-inspired art. This is a static HTML/JavaScript game; nothing runs on a server except ordinary GitHub Pages hosting.

## Install / update on GitHub Pages
1. Download and extract the ZIP.
2. Upload **all** contents to the same repository folder that contains your existing index.html. Replace files of the same name.
3. Include upgrade.js (new), the assets folder and **every file in assets/audio**. The game expects the directory structure in this ZIP.
4. Commit, allow Pages to deploy, then refresh your current game URL. Use Safari or Chrome. A first tap is required to activate audio on mobile.
5. Existing localStorage save slots use the same keys. Progress is stored on the same site URL/browser/device; it is not synchronized across devices. To view the redesigned Chapter I, choose an empty save slot and select New adventure. An existing completed Syl bond stays completed.

## V10.1 repair
The Party tab now has its required HTML panel, preventing a runtime error during battle setup. Six direct combat buttons remain visible above the controller on touch screens. Attack approaches the enemy if outside weapon reach; manual movement overrides the approach. Tap Charge, Dodge / parry, Guard, Tactics or Salve independently of A/B. Existing save slots remain compatible.

## Controls
- Exploration: D-pad or arrows/WASD; A/Enter selects or interacts; B/Escape backs out. Walk past an open regional path to transition. Tap the map to walk toward a tile.
- Battle: D-pad moves continuously. Tap A (Space/Enter/E) to strike; hold for at least 0.48 seconds and release to charge. The gold circle shows current reach. The enemy is softly auto-targeted when striking.
- Tap B (Shift/B) to evade. Press within the last 0.30 seconds before a telegraphed hit while in range for a perfect parry. Hold B to guard. Red circles show impact areas. Stamina depletes from strikes and defence and recovers when you disengage.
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
Eight original, locally rendered orchestral-style instrumental MP3 loops, fifteen action WAVs and 33 short synthetic spoken dialogue MP3s. Music changes by region and encounter. Recorded dialogue matches the visible lines and highlights the active speaker; remaining dialogue uses device speech synthesis when supported. No human actor recordings or character mouth/lip animations. All audio is adjustable under Settings; master mute stops all three channels. Apple browsers may need a tap after load or returning from background.

## Verification and limitations
Tests using the real HTML structure and simulated pointer/click events exercised training victory without forced damage, direct attacks, A/B, held D-pad movement, guard, pause, retreat and Party navigation. Additional game simulation tests exercised new-game progression, trial gating, dungeon pathfinding, bridge passability, Party navigation, live attack and stamina, tactical pause, retreat and save migration. A real iOS Safari device/full live browser was not available in the development environment. Weapon animation and audio balancing are an initial playable pass, and difficulty may need tuning with actual play.
