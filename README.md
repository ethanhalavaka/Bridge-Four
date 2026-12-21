# Bridge Four V10.3 — Side-view duels and timed specials

An unofficial, original fan adventure with HD-2D-inspired art. This is a static HTML/JavaScript game; nothing runs on a server except ordinary GitHub Pages hosting.

## Install / update on GitHub Pages
1. Download and extract the ZIP.
2. Upload **all** contents to the same repository folder that contains your existing index.html. Replace files of the same name.
3. Include upgrade.js (new), the assets folder and **every file in assets/audio**. The game expects the directory structure in this ZIP.
4. Commit, allow Pages to deploy, then refresh your current game URL. Use Safari or Chrome. A first tap is required to activate audio on mobile.
5. Existing localStorage save slots use the same keys. Progress is stored on the same site URL/browser/device; it is not synchronized across devices. To view the redesigned Chapter I, choose an empty save slot and select New adventure. An existing completed Syl bond stays completed.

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
- In party battles, tap B (Shift/B) to evade. Press within the last 0.30 seconds before a telegraphed hit while in range for a perfect parry. Hold B to guard. Red circles show impact areas. Stamina depletes from strikes and defence and recovers when you disengage.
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
V10.3 tests exercised actual HTML controls and simulated pointer events for all directional attacks, jump, crouch, block, training victory, Syl combo success/wrong input/timeout, boss-ultimate crew shield, and existing exploration/Insight functionality. Rendering was visually inspected. No physical iPhone/iPad test was available.
V10.2 tests verified the actual Insight skill button and tier gate, rendered purple light only on the secret wall, rank-dependent detection range, fog exclusion, manual inspection and save migration. The V10.1 combat and progression regression tests also passed.
Tests using the real HTML structure and simulated pointer/click events exercised training victory without forced damage, direct attacks, A/B, held D-pad movement, guard, pause, retreat and Party navigation. Additional game simulation tests exercised new-game progression, trial gating, dungeon pathfinding, bridge passability, Party navigation, live attack and stamina, tactical pause, retreat and save migration. A real iOS Safari device/full live browser was not available in the development environment. Weapon animation and audio balancing are an initial playable pass, and difficulty may need tuning with actual play.
