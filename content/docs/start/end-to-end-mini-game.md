---
title: "End-to-End Mini-Game: Blank Project to Packaged Build"
description: "Build a complete 3D Coin Rush mini-game in Unreal Engine 5.9 from blank project to packaged Windows build—covering Enhanced Input, pickups, audio/VFX, UMG HUD, and SaveGame."
section: start
order: 5
level: Beginner
tags: [tutorial, mini-game, beginner, enhanced-input, umg, save-game, packaging, blueprints]
updated: "2026-12-26"
official:
  - title: "Packaging Unreal Engine Projects"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/packaging-your-project?application_version=5.9"
  - title: "Saving and Loading Your Game in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/saving-and-loading-your-game-in-unreal-engine?application_version=5.9"
---

This walkthrough ties the entire Unreal Engine 5.9 beginner pipeline into one cohesive playable project: **Coin Rush**, a 60-second 3D collectible sprint with Enhanced Input movement, spinning coin pickups with sound and particle bursts, a live UMG HUD, persistent **SaveGame** high scores, and a **packaged standalone executable** you can zip and share.

## What You Will Build

- **Project & Level:** Clean folder structure and a playable arena with a start map.
- **Character & Controls:** Third-Person Character driven by Enhanced Input (`WASD`, mouse look, Space jump).
- **Collectible Actor (`BP_Coin`):** Rotating coin that plays a sound, spawns a Niagara burst, increments the score, and destroys itself on overlap.
- **Game Rules (`GM_CoinRush`):** 60-second countdown timer, win/lose detection, and persistent best-score saving via `SG_CoinRush`.
- **UI (`WBP_HUD` & `WBP_EndScreen`):** Live score, best score, countdown timer, and a Restart button.
- **Packaged Build:** A standalone Windows `.exe` cooked and verified outside the editor.

---

## Step 1: Project Setup & Folder Structure

:::steps
1. Open the **Unreal Project Browser**, choose **Games → Third Person** (Blueprint, **Starter Content** checked), name it `CoinRush`, and click **Create**.
2. In the **Content Browser**, create a clean top-level folder `Content/CoinRush/` with five subfolders:
   - `Blueprints/` (GameMode, Coin, SaveGame)
   - `Maps/` (Main arena level)
   - `UI/` (HUD and End Screen widgets)
   - `Audio/` (Pickup and Victory sounds)
   - `VFX/` (Coin sparkle burst)
3. Open **File → New Level → Basic**, save it as `Content/CoinRush/Maps/L_Arena`, and place a few Starter Content cubes/ramps on the floor as platforms.
4. Open **Project Settings → Project → Maps & Modes** and set both **Editor Startup Map** and **Game Default Map** to `L_Arena`.
:::

---

## Step 2: Verify Enhanced Input & Third-Person Character

The UE 5.9 Third Person template already ships with `BP_ThirdPersonCharacter` wired to **Enhanced Input** (`IMC_Default` with `IA_Move`, `IA_Look`, `IA_Jump`). Press **Play (`Alt + P`)** in `L_Arena` and verify you can run, orbit the camera, and jump across your platforms.

:::tip Want to build controls from scratch?
If you started from a **Blank** template instead of Third Person, follow [Enhanced Input in 5.9](doc:gameplay/enhanced-input) to create `IA_Move` (Axis2D), `IA_Look` (Axis2D), and `IA_Jump` (Digital), add them to `IMC_Default`, and bind them on your Character Blueprint.
:::

---

## Step 3: Build the SaveGame & GameMode (`SG_CoinRush` & `GM_CoinRush`)

First, create the persistent high-score object:
1. In `CoinRush/Blueprints/`, right-click → **Blueprint Class → All Classes → SaveGame**, name it `SG_CoinRush`.
2. Add one **Integer** variable `BestScore` (default `0`). Compile and Save.

Next, create the rules manager:
1. Create a **Blueprint Class → GameModeBase** named `GM_CoinRush`.
2. Set **Default Pawn Class** to `BP_ThirdPersonCharacter` (under Class Defaults).
3. Add these variables to `GM_CoinRush`:
   - `Score` (**Integer**, default `0`)
   - `BestScore` (**Integer**, default `0`)
   - `TimeRemaining` (**Float**, default `60.0`)
   - `TotalCoins` (**Integer**, default `0`)
   - `CountdownTimer` (**Timer Handle**)
   - `SaveSlotName` (**String**, default `"CoinRushSave"`)
4. Add two **Event Dispatchers**:
   - `OnHUDUpdated` (inputs: `Score: int`, `BestScore: int`, `TimeLeft: float`)
   - `OnMatchEnded` (inputs: `bWon: bool`, `FinalScore: int`, `BestScore: int`)

### GameMode Logic: Load Best Score, Count Coins & Run 1-Second Timer

On **Event BeginPlay**, load `BestScore` from `CoinRushSave`, count all `BP_Coin` actors placed in the level using **Get All Actors of Class → Length** into `TotalCoins`, broadcast `OnHUDUpdated`, and start a 1.0-second looping timer calling `OnCountdownTick`.

```blueprint
{
  "id": "minigame-gamemode-timer",
  "graph": "Event Graph",
  "title": "GameMode 1-second countdown timer and end-of-match trigger",
  "caption": "Every second, decrement TimeRemaining, broadcast the updated HUD values, and end the match cleanly when the clock hits zero.",
  "gapX": 58,
  "rowGap": 46,
  "nodes": [
    {"id":"ev","type":"event","title":"Custom Event: OnCountdownTick","col":0,"row":0,"outputs":["exec"]},
    {"id":"tget","type":"variable","title":"Time Remaining","col":0,"row":1,"outputs":["float"]},
    {"id":"sub","type":"pure","title":"Float - Float","col":1,"row":1,"inputs":["float:A","float:B=1.0"],"outputs":["float:Return Value"]},
    {"id":"tset","type":"set","title":"SET Time Remaining","col":1,"row":0,"inputs":["exec","float:Time Remaining"],"outputs":["exec","float:Out"]},
    {"id":"hud","type":"function","title":"Call On HUD Updated","icon":"envelope","col":2,"row":0,"inputs":["exec","int:Score","int:Best Score","float:Time Left"],"outputs":["exec"]},
    {"id":"lte","type":"pure","title":"Float <= 0.0","col":2,"row":1,"inputs":["float:A","float:B=0.0"],"outputs":["bool:Return Value"]},
    {"id":"br","type":"flow","title":"Branch","col":3,"row":0,"inputs":["exec","bool:Condition"],"outputs":["exec:True","exec:False"]},
    {"id":"end","type":"function","title":"End Match","col":4,"row":0,"inputs":["exec","bool:bWon=false"],"outputs":["exec"]}
  ],
  "links": [
    "ev -> tset",
    "tget.out -> sub.a",
    "sub.returnvalue -> tset.timeremaining",
    "tset -> hud",
    "tset.out -> hud.timeleft",
    "tset.out -> lte.a",
    "hud -> br",
    "lte.returnvalue -> br.condition",
    "br.true -> end"
  ]
}
```

### Updating High Score in `End Match`

Inside your `End Match` custom event, clear `CountdownTimer`, check if `Score > BestScore`, save the updated `SG_CoinRush` to disk with **Save Game to Slot**, and call **On Match Ended** so the HUD switches to the Win/Game Over overlay.

```blueprint
{
  "id": "minigame-save-highscore",
  "graph": "Event Graph",
  "title": "Persist a new high score using USaveGame",
  "caption": "When Score beats BestScore, create an SG_CoinRush object, write BestScore, and save it to the CoinRushSave slot.",
  "gapX": 60,
  "rowGap": 48,
  "nodes": [
    {"id":"ev","type":"event","title":"Custom Event: Save Best Score","col":0,"row":0,"outputs":["exec","int:New Score"]},
    {"id":"gt","type":"pure","title":"Int > Best Score","col":0,"row":1,"inputs":["int:A","int:B"],"outputs":["bool:Return Value"]},
    {"id":"br","type":"flow","title":"Branch","col":1,"row":0,"inputs":["exec","bool:Condition"],"outputs":["exec:True","exec:False"]},
    {"id":"rrs0","type":"reroute","col":1,"row":1,"align":"center"},
    {"id":"create","type":"function","title":"Create Save Game Object","col":2,"row":0,"inputs":["exec","class:Save Game Class=SG_CoinRush"],"outputs":["exec","object:Return Value"]},
    {"id":"rrs","type":"reroute","col":2,"row":1,"align":"center"},
    {"id":"setbest","type":"set","title":"SET Best Score","col":3,"row":0,"inputs":["exec","object:Target","int:Best Score"],"outputs":["exec"]},
    {"id":"rrobj","type":"reroute","col":3,"row":1,"align":"center"},
    {"id":"save","type":"function","title":"Save Game to Slot","col":4,"row":0,"inputs":["exec","object:Save Game Object","string:Slot Name=CoinRushSave","int:User Index=0"],"outputs":["exec","bool:Return Value"]}
  ],
  "links": [
    "ev -> br",
    "ev.newscore -> gt.a",
    "gt.returnvalue -> br.condition",
    "br.true -> create",
    "create -> setbest",
    "create.returnvalue -> setbest.target",
    "ev.newscore -> rrs0",
    "rrs0 -> rrs",
    "rrs -> setbest.bestscore",
    "create.returnvalue -> rrobj",
    "rrobj -> save.savegameobject",
    "setbest -> save"
  ]
}
```

Finally, create a Function `AddScore(Points: int)` on `GM_CoinRush` that increments `Score`, broadcasts `OnHUDUpdated`, and calls `End Match (bWon = true)` if `Score >= TotalCoins`. Assign `GM_CoinRush` as the **GameMode Override** in `L_Arena`'s **World Settings**.

---

## Step 4: Build the Collectible Pickup (`BP_Coin`)

:::steps
1. Create a **Blueprint Class → Actor** in `CoinRush/Blueprints/` named `BP_Coin`.
2. Add three components:
   - `Sphere` (**Sphere Collision**, radius `60`, Collision Preset = `OverlapOnlyPawn`) as root.
   - `CoinMesh` (**Static Mesh** — use a flattened cylinder with a gold/yellow material, Collision Preset = `NoCollision`).
   - `RotatingMovement` (**Rotating Movement Component**, **Rotation Rate** = `(0, 0, 120)`) so the coin spins smoothly without using `Event Tick`.
3. Add variables `Points` (**Integer**, default `1`), `PickupSound` (**Sound Base**), and `PickupVFX` (**Niagara System**).
4. Select `Sphere` and add **On Component Begin Overlap**. Wire it to check that the overlapping actor is the player, play audio/VFX at the coin's location, notify `GM_CoinRush`, and destroy the coin.
:::

```blueprint
{
  "id": "minigame-coin-pickup",
  "graph": "Event Graph",
  "title": "BP_Coin overlap: audio, Niagara burst, score update, and destroy",
  "caption": "When the player overlaps the coin sphere, play a 3D sound and Niagara burst, add score on GM_CoinRush, and destroy the coin.",
  "gapX": 58,
  "rowGap": 50,
  "nodes": [
    {"id":"ov","type":"event","title":"On Component Begin Overlap","col":0,"row":0,"outputs":["exec","actor:Other Actor"]},
    {"id":"gm","type":"pure","title":"Get Game Mode","col":0,"row":1,"outputs":["object:Return Value"]},
    {"id":"cast","type":"cast","title":"Cast To GM_CoinRush","col":1,"row":0,"inputs":["exec","object:Object"],"outputs":["exec","exec:Cast Failed","object:As GM Coin Rush"]},
    {"id":"loc","type":"pure","title":"Get Actor Location","col":1,"row":1,"outputs":["vector:Return Value"]},
    {"id":"sfx","type":"function","title":"Play Sound at Location","col":2,"row":0,"inputs":["exec","object:Sound=PickupSound","vector:Location"],"outputs":["exec"]},
    {"id":"rrloc","type":"reroute","col":2,"row":1,"align":"center"},
    {"id":"rrgm0","type":"reroute","col":2,"row":2,"align":"center"},
    {"id":"vfx","type":"function","title":"Spawn System at Location","col":3,"row":0,"inputs":["exec","object:System Template=PickupVFX","vector:Location"],"outputs":["exec"]},
    {"id":"rrgm","type":"reroute","col":3,"row":2,"align":"center"},
    {"id":"add","type":"function","title":"Add Score","subtitle":"Target is GM Coin Rush","col":4,"row":0,"inputs":["exec","object:Target","int:Points=1"],"outputs":["exec"]},
    {"id":"kill","type":"function","title":"Destroy Actor","col":5,"row":0,"inputs":["exec","actor:Target=self"],"outputs":["exec"]}
  ],
  "links": [
    "ov -> cast",
    "gm.returnvalue -> cast.object",
    "cast -> sfx",
    "loc.returnvalue -> sfx.location",
    "loc.returnvalue -> rrloc",
    "rrloc -> vfx.location",
    "sfx -> vfx",
    "vfx -> add",
    "cast.asgmcoinrush -> rrgm0",
    "rrgm0 -> rrgm",
    "rrgm -> add.target",
    "add -> kill"
  ]
}
```

Place **10 to 15** `BP_Coin` actors around your arena and across your jump platforms.

---

## Step 5: Build the UMG HUD & End Screen (`WBP_HUD`)

:::steps
1. In `CoinRush/UI/`, right-click → **User Interface → Widget Blueprint → User Widget**, name it `WBP_HUD`.
2. Add a **Canvas Panel** containing:
   - Top-left **Horizontal Box** with **Text Blocks** `Txt_Score` and `Txt_Best` (**Is Variable** checked).
   - Top-center **Text Block** `Txt_Timer` (**Is Variable** checked).
   - Center **Overlay** named `EndOverlay` (**Visibility** = `Collapsed`) containing a dark background, `Txt_Result` ("YOU WIN!" / "TIME UP!"), and a **Button** `Btn_Restart` ("Play Again").
3. In `WBP_HUD`'s **Event Construct**, bind to `GM_CoinRush`'s **On HUD Updated** and **On Match Ended** dispatchers (never use property polling on Tick for HUD text!).
4. Bind `Btn_Restart → On Clicked` to **Open Level (by Name)** (`L_Arena`) and reset **Set Input Mode Game Only** + **Show Mouse Cursor = false**.
5. In `GM_CoinRush`'s **Event BeginPlay**, call **Create Widget (`WBP_HUD`) → Add to Viewport**.
:::

```blueprint
{
  "id": "minigame-hud-update",
  "graph": "Event Graph",
  "title": "Event-driven HUD update from GameMode dispatcher",
  "caption": "Bind WBP_HUD once in Event Construct to GM_CoinRush's OnHUDUpdated dispatcher and format Score, Best Score, and Timer text only when values change.",
  "gapX": 60,
  "rowGap": 48,
  "nodes": [
    {"id":"ev","type":"event","title":"On HUD Updated (Bound)","col":0,"row":0,"outputs":["exec","int:Score","int:Best Score","float:Time Left"]},
    {"id":"fmt1","type":"pure","title":"Format Text","col":1,"row":1,"inputs":["text:Format=Score: {S} | Best: {B}","int:S","int:B"],"outputs":["text:Result"]},
    {"id":"set1","type":"function","title":"Set Text (Txt_Score)","col":2,"row":0,"inputs":["exec","object:Target","text:In Text"],"outputs":["exec"]},
    {"id":"fmt2","type":"pure","title":"Format Text","col":1,"row":2,"inputs":["text:Format={T}s","float:T"],"outputs":["text:Result"]},
    {"id":"set2","type":"function","title":"Set Text (Txt_Timer)","col":3,"row":0,"inputs":["exec","object:Target","text:In Text"],"outputs":["exec"]}
  ],
  "links": [
    "ev -> set1",
    "ev.score -> fmt1.s",
    "ev.bestscore -> fmt1.b",
    "fmt1.result -> set1.intext",
    "set1 -> set2",
    "ev.timeleft -> fmt2.t",
    "fmt2.result -> set2.intext"
  ]
}
```

Play-test in the editor (`Alt + P`): collect coins, watch the timer tick down, finish a run, click **Play Again**, and verify your **Best Score** persists even after stopping and restarting PIE.

---

## Step 6: Package & Test Your Standalone Build

:::steps
1. Open **Project Settings → Project → Packaging**:
   - Under **Build Configuration**, choose **Development** for your first test (keeps console access) or **Shipping** for final distribution (smallest, fastest, strips debug strings).
   - Expand **Packaging → List of maps to include in a packaged build** and add `/Game/CoinRush/Maps/L_Arena`.
2. Open **Project Settings → Project → Description** and fill in **Project Name** (`Coin Rush`) and **Project Version** (`1.0.0`).
3. In the main toolbar, click **Platforms → Windows → Package Project** and pick an empty output folder (e.g., `C:\Builds\CoinRush\`).
4. Watch the **Output Log** until you see `BUILD SUCCESSFUL`.
5. Open `C:\Builds\CoinRush\Windows\` and double-click **`CoinRush.exe`**. Play a full round, close the executable, relaunch it, and verify your saved `BestScore` is still there under `Saved/SaveGames/CoinRushSave.sav`.
:::

:::note Shipping checklist
Before sending your build folder to friends, test it on a machine without Unreal Engine installed—include the `Engine/Extras/Redist/` prerequisite installer (enabled by default via **Include Prerequisites Installer** in Packaging Settings) so DirectX/VC++ runtimes install cleanly.
:::

## Where to Go Next

- [Packaging, Cooking & Shipping](doc:build/packaging) — Deeper dive into chunking, patching, signing, and reducing build size.
- [Saving & Loading](doc:gameplay/save-load) — Async save slots, JSON serialization, and save-file versioning.
- [Blueprint Node Quick Reference](doc:reference/blueprint-node-reference) — Keep the everyday node cheat sheet handy while expanding your game.
- [Data Assets, Data Tables & Asset Manager](doc:gameplay/data-assets-tables) — Move your coin types, levels, and power-ups into scalable data assets.
