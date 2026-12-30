# End-to-End Mini-Game: Blank Project to Packaged Build

> Build a complete 3D Coin Rush mini-game in Unreal Engine 5.9 from blank project to packaged Windows build—covering Enhanced Input, pickups, audio/VFX, UMG HUD, and SaveGame.

Canonical URL: https://toddriggins.github.io/unreal-5-9-docs/dist/docs/start/end-to-end-mini-game/
Section: Getting Started
Updated: 2026-12-30

This walkthrough ties the entire Unreal Engine 5.9 beginner pipeline into one cohesive playable project: **Coin Rush**, a 60-second 3D collectible sprint with Enhanced Input movement, spinning coin pickups with sound and particle bursts, a live UMG HUD, persistent **SaveGame** high scores, and a **packaged standalone executable** you can zip and share.

![Third Person character facing upright gold coins, ramps, and platforms in a Basic level, with the score, best score, and timer displayed](media/coin-rush-preview.png "What you'll build: Coin Rush, with spinning gold coins and a live HUD")

## What You Will Build

- **Project & Level:** Clean folder structure and a playable arena with a start map.
- **Character & Controls:** Third-Person Character driven by Enhanced Input (`WASD`, mouse look, Space jump).
- **Collectible Actor (`BP_Coin`):** Rotating coin that plays a sound, spawns a Niagara burst, increments the score, and destroys itself on overlap.
- **Game Rules (`GM_CoinRush`):** 60-second countdown timer, win/lose detection, and persistent best-score saving via `SG_CoinRush`.
- **UI (`WBP_HUD`):** One Widget Blueprint that shows the live score, best score, and countdown timer, plus an `EndOverlay` panel with the result text ("YOU WIN!" or "TIME'S UP") and a **Play Again** button.
- **Packaged Build:** A standalone Windows `.exe` cooked and verified outside the editor.

---

## Step 1: Project Setup & Folder Structure

:::steps
1. Open the **Unreal Project Browser**, choose **Games → Third Person** (Blueprint, **Starter Content** checked), name it `CoinRush`, and click **Create**.
2. In the **Content Browser**, create a clean top-level folder `Content/CoinRush/` with five subfolders:
   - `Blueprints/` (GameMode, Coin, SaveGame)
   - `Maps/` (Main arena level)
   - `UI/` (HUD widget)
   - `Audio/` (Pickup and Victory sounds)
   - `VFX/` (Coin sparkle burst)
3. Open **File → New Level → Basic**, save it as `Content/CoinRush/Maps/L_Arena`, and build a few platforms. In the Content Browser, open `Content/LevelPrototyping/Meshes/` (the Third Person template's blockout meshes) and drag `SM_Cube`, `SM_Ramp`, and `SM_Cylinder` into the level. Scale and move them with the transform tools (**W** move, **E** rotate, **R** scale) so the character can jump between them.
4. Open **Project Settings → Project → Maps & Modes** and set both **Editor Startup Map** and **Game Default Map** to `L_Arena`.
:::

---

## Step 2: Verify Enhanced Input & Third-Person Character

The UE 5.9 Third Person template already ships with **Enhanced Input** controls. Look in the Content Browser to see the pieces:

- `Content/Input/IMC_Default` — the main **Input Mapping Context**. It maps `IA_Move`, `IA_Jump`, and the gamepad's `IA_Look`.
- `Content/Input/IMC_MouseLook` — a second mapping context used only for mouse look.
- `Content/Input/Actions/` — the **Input Actions** themselves: `IA_Move`, `IA_Jump`, `IA_Look`, and `IA_MouseLook`.

The template's [Player Controller](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/APlayerController/), `BP_ThirdPersonPlayerController` (in `Content/ThirdPerson/Blueprints/`), adds both mapping contexts when play starts. That is why Step 4 sets it as the game mode's Player Controller Class.

Press **Play (`Alt + P`)** in `L_Arena` and verify you can run, orbit the camera with the mouse, and jump across your platforms.

:::tip Want to build controls from scratch?
If you started from a **Blank** template instead of Third Person, follow [Enhanced Input in 5.9](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/gameplay/enhanced-input/) to create `IA_Move` (Axis2D), `IA_Look` (Axis2D), and `IA_Jump` (Digital), add them to a mapping context, and add that context to the local player through the [Enhanced Input Local Player Subsystem](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UEnhancedInputLocalPlayerSubsystem/).
:::

---

## Step 3: Create the Coin (`BP_Coin`)

Build the coin first, so the game mode in Step 4 can count coins that already exist.

:::steps
1. In `CoinRush/Blueprints/`, right-click → **Blueprint Class → Actor**, and name it `BP_Coin`.
2. Add three components:
   - `Sphere` (**Sphere Collision**, radius `60`, Collision Preset = `OverlapOnlyPawn`) as root.
   - `CoinMesh` (**Static Mesh**, Collision Preset = `NoCollision`). Attach it to `Sphere`; you will set its mesh and material below.
   - `RotatingMovement` (**Rotating Movement Component**, **Rotation Rate** = `(0, 0, 120)`) so the coin spins smoothly without using `Event Tick`.
3. Add variables `Points` (**Integer**, default `1`), `PickupSound` (**Sound Base**), and `PickupVFX` (**Niagara System**). Pick a sound and a Niagara system in the **Details** panel, or leave them empty for now; empty values simply play nothing.
4. Select `Sphere` and, in the **Details** panel under **Events**, click **+** next to **On Component Begin Overlap**. Wire it to check that the overlapping actor is the player, play audio/VFX at the coin's location, notify `GM_CoinRush`, and destroy the coin.
5. Compile and Save.
:::

### Set up the coin mesh and gold material

In `BP_Coin`, select `CoinMesh` in the **Components** panel. The engine cylinder is a good choice for a coin because its pivot is at its center, so the coin turns in place.

:::steps
1. In the **Details** panel, click the dropdown next to **Static Mesh**. In the picker, click the **gear icon** to the right of the **Search Assets** box and enable **Content → Engine Content**. (If your picker shows **Show Engine Content** instead, enable that.) Type `Cylinder` in the search box and choose the **Cylinder** at `/Engine/BasicShapes/Cylinder`. Hover over an entry to check its path if several cylinders appear.
2. Under **Transform**, leave **Location** at `(0, 0, 0)`. Set **Scale** to **X** `0.62`, **Y** `0.62`, and **Z** `0.13`. The engine cylinder is 100 cm wide and 100 cm tall, so this makes a coin about 62 cm wide and 13 cm thick.
3. Set **Rotation X** to `90`, and leave **Y** and **Z** at `0`. The cylinder now stands upright. Rotate `CoinMesh` only, not the `Sphere` root.
4. Select `RotatingMovement` and, under **Rotating Component**, set **Rotation Rate** to **X** `0`, **Y** `0`, **Z** `120`. Leave **Pivot Translation** at `(0, 0, 0)`. This component rotates the `Sphere` root, which carries `CoinMesh` with it. The coin completes one turn every three seconds while staying in the same place. See [URotatingMovementComponent](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/URotatingMovementComponent/) and [UStaticMeshComponent](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UStaticMeshComponent/).
:::

Next, create the gold material. [Materials & Substrate](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/rendering/materials/) explains the Material Editor in more detail.

:::steps
1. In the **Content Browser**, open `Content/CoinRush/Blueprints/`. Right-click an empty area, choose **Material**, and name the new asset `M_CoinGold`. Double-click it to open the Material Editor (see [UMaterial](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UMaterial/)).
2. Right-click an empty area of the graph and add a **Constant3Vector** node. Select the node and expand **Constant** in **Details**. Set **R** to `1.0`, **G** to `0.74`, and **B** to `0.12` (linear color values). Drag the node's first output pin to **Base Color** on the main material output node.
3. Right-click the graph and add a **Constant** node. Select it and set **Value** in **Details** to `0.88`. Connect its output to **Metallic**.
4. Add another **Constant** node, set its **Value** to `0.24`, and connect its output to **Roughness**. The metallic value gives the coin a metal finish, and the low roughness gives it a polished shine.
5. Click **Apply**, then **Save**, and close the Material Editor.
6. Return to `BP_Coin` and select `CoinMesh`. Under **Materials**, open the **Element 0** dropdown and choose `M_CoinGold`. Click **Compile** and **Save**.
:::

When you drag `BP_Coin` into the level, place each coin above the floor or a platform. The actor's origin is the center of the coin, so a coin about 65 cm above the surface floats clearly above it.

`OverlapOnlyPawn` already ignores everything that is not a pawn, but the overlap can still come from another pawn, so the graph checks the **Other Actor** with **Cast To BP_ThirdPersonCharacter**. If the cast fails, nothing happens. The **Add Score** call passes the coin's own `Points` variable, so a coin worth more points only needs a different `Points` value.

`GM_CoinRush` does not exist yet. When you reach the **Cast To GM_CoinRush** node, you can build the rest of the graph now and add that cast in Step 4, or come back to this graph after Step 4. Either way, the finished graph looks like this:

```blueprint
{
  "id": "minigame-coin-pickup",
  "graph": "Event Graph",
  "title": "BP_Coin overlap: player check, audio, Niagara burst, score update, and destroy",
  "caption": "The overlap first checks that the Other Actor is the player character. If it is, the coin plays a 3D sound and a Niagara burst, calls Add Score on GM_CoinRush with its own Points value, and destroys itself.",
  "gapX": 58,
  "rowGap": 50,
  "nodes": [
    {"id":"ov","type":"event","title":"On Component Begin Overlap","col":0,"row":0,"outputs":["exec","actor:Other Actor"]},
    {"id":"pcast","type":"cast","title":"Cast To BP_ThirdPersonCharacter","col":1,"row":0,"inputs":["exec","object:Object"],"outputs":["exec","exec:Cast Failed","object:As BP Third Person Character"]},
    {"id":"gm","type":"pure","title":"Get Game Mode","col":1,"row":2,"outputs":["object:Return Value"]},
    {"id":"cast","type":"cast","title":"Cast To GM_CoinRush","col":2,"row":0,"inputs":["exec","object:Object"],"outputs":["exec","exec:Cast Failed","object:As GM Coin Rush"]},
    {"id":"loc","type":"pure","title":"Get Actor Location","col":2,"row":1,"outputs":["vector:Return Value"]},
    {"id":"pts","type":"variable","title":"Points","col":2,"row":2,"outputs":["int"]},
    {"id":"sfx","type":"function","title":"Play Sound at Location","col":3,"row":0,"inputs":["exec","object:Sound=PickupSound","vector:Location"],"outputs":["exec"]},
    {"id":"rrloc","type":"reroute","col":3,"row":1,"align":"center"},
    {"id":"rrgm0","type":"reroute","col":3,"row":2,"align":"center"},
    {"id":"rrpts0","type":"reroute","col":3,"row":3,"align":"center"},
    {"id":"vfx","type":"function","title":"Spawn System at Location","col":4,"row":0,"inputs":["exec","object:System Template=PickupVFX","vector:Location"],"outputs":["exec"]},
    {"id":"rrgm","type":"reroute","col":4,"row":2,"align":"center"},
    {"id":"rrpts","type":"reroute","col":4,"row":3,"align":"center"},
    {"id":"add","type":"function","title":"Add Score","subtitle":"Target is GM Coin Rush","col":5,"row":0,"inputs":["exec","object:Target","int:Points"],"outputs":["exec"]},
    {"id":"kill","type":"function","title":"Destroy Actor","col":6,"row":0,"inputs":["exec","actor:Target=self"],"outputs":["exec"]}
  ],
  "links": [
    "ov -> pcast",
    "ov.otheractor -> pcast.object",
    "pcast -> cast",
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
    "pts.out -> rrpts0",
    "rrpts0 -> rrpts",
    "rrpts -> add.points",
    "add -> kill"
  ]
}
```

Place **10 to 15** `BP_Coin` actors around your arena and across your jump platforms.

---

## Step 4: Build the SaveGame & GameMode (`SG_CoinRush` & `GM_CoinRush`)

First, create the persistent high-score object:

1. In `CoinRush/Blueprints/`, right-click → **Blueprint Class → All Classes → SaveGame**, name it `SG_CoinRush`. A [SaveGame](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/USaveGame/) object is a small container whose variables Unreal writes to a `.sav` file.
2. Add one **Integer** variable `BestScore` (default `0`). Compile and Save.

Next, create the rules manager:

1. Create a **Blueprint Class → GameModeBase** named `GM_CoinRush`. The game mode ([AGameModeBase](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/AGameModeBase/)) decides which classes the level uses for the player.
2. Click **Class Defaults** in the toolbar. In the **Details** panel, find the **Classes** section and set:
   - **Default Pawn Class** = `BP_ThirdPersonCharacter`
   - **Player Controller Class** = `BP_ThirdPersonPlayerController`

   Both settings matter. The pawn is the character you see and move. The Player Controller is the invisible object that receives keyboard, mouse, and gamepad input and passes it to the pawn. In the 5.9 Third Person template, `BP_ThirdPersonPlayerController` is the class that adds `IMC_Default` and `IMC_MouseLook`. A plain `GameModeBase` uses the basic `PlayerController` class, which never adds those mapping contexts, so the character would stand still and ignore the mouse. Setting the Player Controller Class fixes that.
3. Add these variables to `GM_CoinRush`:
   - `Score` (**Integer**, default `0`)
   - `BestScore` (**Integer**, default `0`)
   - `TimeRemaining` (**Float**, default `60.0`)
   - `TotalCoins` (**Integer**, default `0`)
   - `CountdownTimer` (**Timer Handle**)
   - `SaveSlotName` (**String**, default `CoinRushSave`)
4. Add two **Event Dispatchers** (the **Event Dispatchers** list is in the **My Blueprint** panel):
   - `OnHUDUpdated` (inputs: `Score: int`, `BestScore: int`, `TimeLeft: float`)
   - `OnMatchEnded` (inputs: `bWon: bool`, `FinalScore: int`, `BestScore: int`)

### The Countdown Tick

Add a custom event named `OnCountdownTick`. Every second it subtracts `1.0` from `TimeRemaining`, broadcasts `OnHUDUpdated` with the current `Score`, `BestScore`, and `TimeRemaining`, and calls `End Match` with `bWon = false` when the clock reaches zero. Drag `Score` and `BestScore` from **My Blueprint** into the graph as **Get** nodes and wire them into the matching pins of **Call On HUD Updated**.

```blueprint
{
  "id": "minigame-gamemode-timer",
  "graph": "Event Graph",
  "title": "GameMode 1-second countdown timer and end-of-match trigger",
  "caption": "Every second, decrement TimeRemaining, broadcast Score, Best Score, and the new time to the HUD, and end the match cleanly when the clock hits zero.",
  "gapX": 58,
  "rowGap": 46,
  "nodes": [
    {"id":"ev","type":"event","title":"Custom Event: OnCountdownTick","col":0,"row":0,"outputs":["exec"]},
    {"id":"tget","type":"variable","title":"Time Remaining","col":0,"row":1,"outputs":["float"]},
    {"id":"sub","type":"pure","title":"Float - Float","col":2,"row":1,"inputs":["float:A","float:B=1.0"],"outputs":["float:Return Value"]},
    {"id":"tset","type":"set","title":"SET Time Remaining","col":1,"row":0,"inputs":["exec","float:Time Remaining"],"outputs":["exec","float:Out"]},
    {"id":"sget","type":"variable","title":"Score","col":1,"row":2,"outputs":["int"]},
    {"id":"bget","type":"variable","title":"Best Score","col":1,"row":3,"outputs":["int"]},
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
    "sget.out -> hud.score",
    "bget.out -> hud.bestscore",
    "tset.out -> hud.timeleft",
    "tset.out -> lte.a",
    "hud -> br",
    "lte.returnvalue -> br.condition",
    "br.true -> end"
  ]
}
```

### Ending the Match and Saving the High Score

Add a custom event `End Match` with a **Boolean** input `bWon`. It stops the countdown, and if `Score` is higher than `BestScore`, it copies `Score` into the game mode's own `BestScore` and saves it. Either way, it then calls **On Match Ended** so the HUD can show the result.

:::steps
1. From `End Match`, call **Clear and Invalidate Timer by Handle** and wire the `CountdownTimer` variable into **Handle**.
2. Add an **integer > integer** node. Wire `Score` into **A** and `BestScore` into **B**, then wire its result into a **Branch**.
3. On **True**: set the game mode's `BestScore` to `Score` (drag `BestScore` in as a **Set**). Then **Create Save Game Object** with **Save Game Class** = `SG_CoinRush`, **Cast To SG_CoinRush**, and use **Set Best Score** on the cast result with `Score` as the value.
4. Call **Save Game to Slot**. Wire the cast result into **Save Game Object** and the `SaveSlotName` variable into **Slot Name**. Leave **User Index** at `0`.
5. From the save node, and from the Branch's **False** pin, call **On Match Ended**. Wire `bWon` from the event, `Score` into **Final Score**, and `BestScore` into **Best Score**. Because `BestScore` was updated on the True path, the HUD receives the new best score.
:::

```blueprint
{
  "id": "minigame-save-highscore",
  "graph": "Event Graph",
  "title": "End Match: stop the timer, persist a new high score, and broadcast On Match Ended",
  "caption": "End Match clears the countdown timer. When Score beats BestScore, it updates the game mode's BestScore, writes it into an SG_CoinRush object, and saves that object to the slot named by SaveSlotName. Both paths then call On Match Ended with bWon, the final Score, and BestScore.",
  "gapX": 56,
  "rowGap": 46,
  "nodes": [
    {"id":"ev","type":"event","title":"Custom Event: End Match","col":0,"row":2,"outputs":["exec","bool:bWon"]},
    {"id":"hget","type":"variable","title":"Countdown Timer","col":0,"row":1,"outputs":["struct"]},
    {"id":"clear","type":"function","title":"Clear and Invalidate Timer by Handle","subtitle":"Target is Kismet System Library","col":1,"row":0,"inputs":["exec","struct:Handle"],"outputs":["exec"]},
    {"id":"sget","type":"variable","title":"Score","col":1,"row":1,"outputs":["int"]},
    {"id":"bget","type":"variable","title":"Best Score","col":1,"row":2,"outputs":["int"]},
    {"id":"gt","type":"pure","title":"integer > integer","col":2,"row":1,"inputs":["int:A","int:B"],"outputs":["bool:Return Value"]},
    {"id":"br","type":"flow","title":"Branch","col":2,"row":1,"inputs":["exec","bool:Condition"],"outputs":["exec:True","exec:False"]},
    {"id":"setgm","type":"set","title":"SET Best Score","col":3,"row":0,"inputs":["exec","int:Best Score"],"outputs":["exec","int:Out"]},
    {"id":"rrs0","type":"reroute","col":2,"row":0,"align":"center","dy":40},
    {"id":"create","type":"function","title":"Create Save Game Object","col":4,"row":0,"inputs":["exec","class:Save Game Class=SG_CoinRush"],"outputs":["exec","object:Return Value"]},
    {"id":"rrs1","type":"reroute","col":4,"row":2,"align":"center"},
    {"id":"scast","type":"cast","title":"Cast To SG_CoinRush","col":5,"row":0,"inputs":["exec","object:Object"],"outputs":["exec","exec:Cast Failed","object:As SG Coin Rush"]},
    {"id":"rrs2","type":"reroute","col":5,"row":1,"align":"center"},
    {"id":"setbest","type":"set","title":"SET Best Score","subtitle":"Target is SG Coin Rush","col":7,"row":2,"inputs":["exec","object:Target","int:Best Score"],"outputs":["exec"]},
    {"id":"rrobj0","type":"reroute","col":6,"row":1,"align":"center"},
    {"id":"slot","type":"variable","title":"Save Slot Name","col":6,"row":3,"outputs":["string"]},
    {"id":"save","type":"function","title":"Save Game to Slot","col":7,"row":0,"inputs":["exec","object:Save Game Object","string:Slot Name","int:User Index=0"],"outputs":["exec","bool:Return Value"]},
    {"id":"rrobj1","type":"reroute","col":7,"row":1,"align":"center"},
    {"id":"rrw0","type":"reroute","col":7,"row":2,"align":"center"},
    {"id":"rrwon","type":"reroute","col":2,"row":3,"align":"center"},
    {"id":"rrwon2","type":"reroute","col":7,"row":4,"align":"center"},
    {"id":"fsget","type":"variable","title":"Score","col":7,"row":4,"outputs":["int"]},
    {"id":"fbget","type":"variable","title":"Best Score","col":7,"row":5,"outputs":["int"]},
    {"id":"call","type":"function","title":"Call On Match Ended","icon":"envelope","col":8,"row":0,"inputs":["exec","bool:bWon","int:Final Score","int:Best Score"],"outputs":["exec"]}
  ],
  "links": [
    "ev -> clear",
    "hget.out -> clear.handle",
    "clear -> br",
    "sget.out -> gt.a",
    "bget.out -> gt.b",
    "gt.returnvalue -> br.condition",
    "br.true -> setgm",
    "sget.out -> rrs0",
    "rrs0 -> setgm.bestscore",
    "setgm -> create",
    "create -> scast",
    "create.returnvalue -> scast.object",
    "scast -> setbest",
    "scast.assgcoinrush -> rrobj0",
    "rrobj0 -> setbest.target",
    "rrs0 -> rrs1",
    "rrs1 -> rrs2",
    "rrs2 -> setbest.bestscore",
    "setbest -> save",
    "rrobj0 -> rrobj1",
    "rrobj1 -> save.savegameobject",
    "slot.out -> save.slotname",
    "save -> call",
    "br.false -> rrw0",
    "rrw0 -> call",
    "ev.bwon -> rrwon",
    "rrwon -> rrwon2",
    "rrwon2 -> call.bwon",
    "fsget.out -> call.finalscore",
    "fbget.out -> call.bestscore"
  ]
}
```

The wire from **False** into **Call On Match Ended** joins the wire from the save node. In Blueprint, one execution input can receive several wires, so both paths run the same call.

### Adding Score

Create a Function `AddScore` on `GM_CoinRush` with one **Integer** input, `Points`. It adds `Points` to `Score`, broadcasts `OnHUDUpdated` (wire `Score`, `BestScore`, and `TimeRemaining` into it, as in the countdown diagram), and calls `End Match` with `bWon = true` if `Score >= TotalCoins`.

Finally, open `L_Arena`, open **Window → World Settings**, and set **GameMode Override** to `GM_CoinRush`. Press **Play** and check that you can still run, look around, and jump. The match logic that starts the timer and shows the HUD is added in Step 5, after the HUD exists.

---

## Step 5: Build the UMG HUD & End Overlay (`WBP_HUD`)

This step builds one Widget Blueprint, `WBP_HUD`. It shows the score, best score, and timer during play, and it contains a hidden `EndOverlay` panel that appears when the match ends. The [UMG & Slate UI](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/audio-ui/umg-slate/) guide explains the Widget editor in more depth; every click you need is listed here.

### 5.1 Create the widget and learn the editor

:::steps
1. In `CoinRush/UI/`, right-click → **User Interface → Widget Blueprint**. In the **Pick Parent Class** window, choose **User Widget**, and name the asset `WBP_HUD`. Double-click it to open it. [UUserWidget](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UUserWidget/) is the base class of every Widget Blueprint.
2. Look at the top-right corner of the editor. Two tabs switch modes: **Designer** (layout) and **Graph** (Blueprint logic). Stay in **Designer** for now.
3. The Designer has four panels:
   - **Palette** (top-left): every widget you can add, with a search box at the top.
   - **Hierarchy** (bottom-left): a tree of the widgets you have added and what is inside what.
   - The large preview in the middle.
   - **Details** (right): the properties of the selected widget.
4. A new Widget Blueprint may start with an empty preview. If the Hierarchy is empty, type `Canvas Panel` in the Palette search box and drag **Canvas Panel** into the Hierarchy or the preview. A Canvas Panel lets you place children anywhere and anchor them to screen edges.
:::

### 5.2 Add the score, best score, and timer text

:::steps
1. In the Palette search box, type `Horizontal Box`. Drag **Horizontal Box** from the **Panel** group onto the **Canvas Panel** in the Hierarchy.
2. Type `Text` in the Palette search. Drag two **Text** widgets from **Common** onto the **Horizontal Box** in the Hierarchy, so they sit side by side.
3. Click the first Text in the Hierarchy. At the very top of the **Details** panel there is a name box with a small checkbox labeled **Is Variable** to its right. Rename the widget to `Txt_Score` and tick **Is Variable**. Do the same for the second Text: name it `Txt_Best` and tick **Is Variable**. Ticking **Is Variable** makes the widget appear in the Graph as a variable, so Blueprint nodes can change its text.
4. With `Txt_Score` selected, find **Content → Text** in Details and type `Score: 0`. With `Txt_Score` still selected, under **Slot (Horizontal Box Slot) → Padding**, set **Right** to `24` so there is a clear gap between the score and the best score. Padding has four boxes, in this order: Left, Top, Right, Bottom; leave the other three at `0`. Then select `Txt_Best` and set its Text to `Best: 0`.
5. Select the **Horizontal Box**. In Details, under **Slot (Canvas Panel Slot)**, click the **Anchors** dropdown and pick the top-left preset. Set **Position X** and **Position Y** to about `24`, and tick **Size To Content** so the box grows to fit its text.
6. Drag a third **Text** onto the **Canvas Panel**. Name it `Txt_Timer`, tick **Is Variable**, and set its Text to `60s`.
7. Select `Txt_Timer`, open **Anchors**, and pick the top-center preset. Set **Alignment** X to `0.5`, **Position X** to `0`, and **Position Y** to about `24`. Alignment `0.5` puts the middle of the text on the anchor, so it stays centered.
8. Select `Txt_Score`, and in **Details** go to **Appearance**. Set **Shadow Offset** to **X** `1.5` and **Y** `1.5`. Expand **Shadow Color** and set **R**, **G**, and **B** to `0`, and **A** (opacity) to `0.65`. Repeat this for `Txt_Best` and `Txt_Timer`. The dark shadow keeps the white text readable against the bright sky and clouds. See [UTextBlock](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UTextBlock/) and [UMG & Slate UI](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/audio-ui/umg-slate/) for more about text and widgets.
:::

### 5.3 Build the End Overlay

The overlay is a dark panel in the middle of the screen. Inside it, a Vertical Box stacks the result text above the button so they do not cover each other.

:::steps
1. Type `Overlay` in the Palette search and drag **Overlay** from **Panel** onto the **Canvas Panel**. Name it `EndOverlay` and tick **Is Variable**.
2. Select `EndOverlay`. Set **Anchors** to the center preset, set **Alignment** X and Y to `0.5`, set **Position X** and **Position Y** to `0`, and set **Size X** to `360` and **Size Y** to `200`.
3. In Details, find **Behavior → Visibility** and choose **Collapsed**. Collapsed hides the widget and takes up no space, so the overlay stays invisible until the match ends.
4. Drag an **Image** from **Common** onto `EndOverlay` in the Hierarchy. Name it `Img_EndBackground`. In its Overlay slot, set **Horizontal Alignment** and **Vertical Alignment** to **Fill**, so it covers the whole panel. Under **Appearance → Brush**, set **Tint** to a dark color and lower the alpha to about `0.8`.
5. Drag a **Vertical Box** from **Panel** onto `EndOverlay`. Name it `EndBox`. Set its Overlay slot **Horizontal Alignment** and **Vertical Alignment** to **Center**.
6. Drag a **Text** onto `EndBox`. Name it `Txt_Result`, tick **Is Variable**, set its Text to `YOU WIN!`, and make the font larger under **Appearance → Font**.
7. Drag a **Button** from **Common** onto `EndBox`, below `Txt_Result`. Name it `Btn_Restart` and tick **Is Variable**. Then drag one more **Text** onto `Btn_Restart`, so it becomes the button's label, and set its Text to `Play Again`.
8. On both `Txt_Result` and `Btn_Restart`, set the Vertical Box slot **Horizontal Alignment** to **Center**, and add a little **Padding** (for example `8`) so they do not touch.
9. Click **Compile** and **Save**.
:::

Your Hierarchy should now look like this:

```text
[Canvas Panel]
├── HorizontalBox
│   ├── Txt_Score        (Is Variable)
│   └── Txt_Best         (Is Variable)
├── Txt_Timer            (Is Variable)
└── EndOverlay           (Is Variable, Visibility = Collapsed)
    ├── Img_EndBackground
    └── EndBox (Vertical Box)
        ├── Txt_Result   (Is Variable)
        └── Btn_Restart  (Is Variable)
            └── Text "Play Again"
```

To preview the overlay, temporarily set its Visibility to **Visible**, check the layout, then set it back to **Collapsed** and compile.

### 5.4 Bind the HUD to the game mode

Switch to the **Graph** tab (top-right). The widgets you marked **Is Variable** are listed under **Variables**.

:::steps
1. Find **Event Construct**. It runs once when the widget is created. If it is not on the graph, right-click and search for `Event Construct`.
2. From Event Construct, add **Get Game Mode**, then **Cast To GM_CoinRush**.
3. Drag from the **As GM Coin Rush** pin and search for `Bind Event to On HUD Updated`. Drag from the Bind node's output execution pin and add `Bind Event to On Match Ended`, wiring **As GM Coin Rush** into its **Target** as well.
4. Drag from the red **Event** pin of **Bind Event to On HUD Updated** and choose **Add Custom Event**. Name it `HandleHUDUpdated`. It automatically gets the dispatcher's inputs: `Score`, `Best Score`, and `Time Left`.
5. Drag from the **Event** pin of **Bind Event to On Match Ended** and add a custom event named `HandleMatchEnded`.
:::

```blueprint
{
  "id": "minigame-hud-bind",
  "graph": "Event Graph",
  "title": "WBP_HUD Event Construct binds to the GM_CoinRush dispatchers",
  "caption": "In Event Construct, WBP_HUD gets the game mode, casts it to GM_CoinRush, and binds two custom events to its OnHUDUpdated and OnMatchEnded dispatchers. The HUD then reacts only when the game mode broadcasts a change.",
  "gapX": 56,
  "rowGap": 44,
  "nodes": [
    {"id":"ev","type":"event","title":"Event Construct","col":0,"row":0,"outputs":["exec"]},
    {"id":"gm","type":"pure","title":"Get Game Mode","col":0,"row":1,"outputs":["object:Return Value"]},
    {"id":"cast","type":"cast","title":"Cast To GM_CoinRush","col":1,"row":0,"inputs":["exec","object:Object"],"outputs":["exec","exec:Cast Failed","object:As GM Coin Rush"]},
    {"id":"b1","type":"function","title":"Bind Event to On HUD Updated","subtitle":"Target is GM Coin Rush","col":2,"row":0,"inputs":["exec","object:Target","delegate:Event"],"outputs":["exec"]},
    {"id":"b2","type":"function","title":"Bind Event to On Match Ended","subtitle":"Target is GM Coin Rush","col":3,"row":0,"inputs":["exec","object:Target","delegate:Event"],"outputs":["exec"]},
    {"id":"rr0","type":"reroute","col":2,"row":1,"align":"center","dy":40},
    {"id":"rr1","type":"reroute","col":3,"row":1,"align":"center"},
    {"id":"h1","type":"event","title":"HandleHUDUpdated","subtitle":"Custom Event","col":1,"row":2,"outputs":["delegate","exec","int:Score","int:Best Score","float:Time Left"]},
    {"id":"h2","type":"event","title":"HandleMatchEnded","subtitle":"Custom Event","col":2,"row":3,"outputs":["delegate","exec","bool:bWon","int:Final Score","int:Best Score"]}
  ],
  "links": [
    "ev -> cast",
    "gm.returnvalue -> cast.object",
    "cast -> b1",
    "cast.asgmcoinrush -> b1.target",
    "b1 -> b2",
    "cast.asgmcoinrush -> rr0",
    "rr0 -> rr1",
    "rr1 -> b2.target",
    "h1.out -> b1.event",
    "h2.out -> b2.event"
  ]
}
```

### 5.5 Update the score, best score, and timer text

Continue from `HandleHUDUpdated`. Each text block gets its own **Format Text** node, so `Txt_Score` shows only the score and `Txt_Best` shows only the best score.

:::steps
1. Add a **Format Text** node. Type `Score: {S}` in its **Format** pin. A pin named **S** appears; wire `Score` from `HandleHUDUpdated` into it.
2. Drag `Txt_Score` from **Variables** into the graph as a **Get**. Drag from it and add **Set Text (Text)**. Connect `HandleHUDUpdated` to this node, and wire the Format Text **Result** into **In Text**.
3. Add a second **Format Text** with the format `Best: {B}`, and wire `Best Score` into **B**. Add **Set Text (Text)** with `Txt_Best` as the target, and connect it after the first Set Text.
4. Add a third **Format Text** with the format `{T}s`, and wire `Time Left` into **T**. Add **Set Text (Text)** with `Txt_Timer` as the target, and connect it after the second Set Text.
5. Compile. If a Set Text node says the target is missing, check that the text block has **Is Variable** ticked in the Designer.
:::

```blueprint
{
  "id": "minigame-hud-update",
  "graph": "Event Graph",
  "title": "Event-driven HUD update from GameMode dispatcher",
  "caption": "HandleHUDUpdated runs whenever GM_CoinRush broadcasts OnHUDUpdated. It writes \"Score: {S}\" into Txt_Score, \"Best: {B}\" into Txt_Best, and the remaining seconds into Txt_Timer.",
  "gapX": 60,
  "rowGap": 48,
  "nodes": [
    {"id":"ev","type":"event","title":"HandleHUDUpdated","subtitle":"Custom Event","col":0,"row":1,"outputs":["exec","int:Score","int:Best Score","float:Time Left"]},
    {"id":"fmt1","type":"pure","title":"Format Text","col":1,"row":2,"inputs":["text:Format=Score: {S}","int:S"],"outputs":["text:Result"]},
    {"id":"set1","type":"function","title":"Set Text (Txt_Score)","col":2,"row":1,"inputs":["exec","object:Target","text:In Text"],"outputs":["exec"]},
    {"id":"fmt2","type":"pure","title":"Format Text","col":1,"row":3,"inputs":["text:Format=Best: {B}","int:B"],"outputs":["text:Result"]},
    {"id":"set2","type":"function","title":"Set Text (Txt_Best)","col":3,"row":1,"inputs":["exec","object:Target","text:In Text"],"outputs":["exec"]},
    {"id":"fmt3","type":"pure","title":"Format Text","col":1,"row":4,"inputs":["text:Format={T}s","float:T"],"outputs":["text:Result"]},
    {"id":"set3","type":"function","title":"Set Text (Txt_Timer)","col":4,"row":1,"inputs":["exec","object:Target","text:In Text"],"outputs":["exec"]},
    {"id":"vs","type":"variable","title":"Txt_Score","col":1,"row":0,"align":"right","outputs":["object"]},
    {"id":"vb","type":"variable","title":"Txt_Best","col":2,"row":0,"align":"right","outputs":["object"]},
    {"id":"vt","type":"variable","title":"Txt_Timer","col":3,"row":0,"align":"right","outputs":["object"]},
    {"id":"rrtimer","type":"reroute","col":3,"row":3,"align":"center"}
  ],
  "links": [
    "ev -> set1",
    "ev.score -> fmt1.s",
    "fmt1.result -> set1.intext",
    "set1 -> set2",
    "ev.bestscore -> fmt2.b",
    "fmt2.result -> set2.intext",
    "set2 -> set3",
    "ev.timeleft -> fmt3.t",
    "fmt3.result -> rrtimer",
    "rrtimer -> set3.intext",
    "vs.out -> set1.target",
    "vb.out -> set2.target",
    "vt.out -> set3.target"
  ]
}
```

### 5.6 Show the end overlay

Continue from `HandleMatchEnded`. It chooses the result text, shows the overlay, and switches input to the UI so the player can click **Play Again**.

:::steps
1. Right-click and search for `Select`. A Select node picks one value based on an index. Wire `bWon` into its **Index** pin (if the index is not a Boolean, right-click the node, or change the option pins, until it is). Type `TIME'S UP` in the **False** option and `YOU WIN!` in the **True** option. If the option pins are wildcards, connecting one to a Text pin turns them into Text.
2. Drag `Txt_Result` in as a Get. Drag from it and add **Set Text (Text)**, which connects `Txt_Result` to its **Target** pin. Connect `HandleMatchEnded` to the Set Text node, and wire the Select **Return Value** into **In Text**.
3. Drag `Txt_Best` in as a Get and add **Set Text (Text)**. Use a **Format Text** with `Best: {B}` fed by `Best Score`, so the best score shown at the end includes a new record.
4. Drag `EndOverlay` in as a Get, add **Set Visibility**, connect it next, and set **In Visibility** to **Visible**.
5. Add **Get Owning Player**, then **Set Input Mode UI Only**. Wire the owning player into **Player Controller** and `self` into **In Widget to Focus** (drag from the pin and choose **Get a reference to self** if needed). This sends mouse and keyboard input to the widget instead of the character.
6. Drag from **Get Owning Player** again and add **Set Show Mouse Cursor**. Tick **Show Mouse Cursor** so it is true.
:::

```blueprint
{
  "id": "minigame-match-ended",
  "graph": "Event Graph",
  "title": "WBP_HUD HandleMatchEnded: result text, show EndOverlay, UI input, mouse cursor",
  "caption": "When the match ends, the HUD picks \"YOU WIN!\" or \"TIME'S UP\" with a Select driven by bWon, writes it into Txt_Result, refreshes Txt_Best, shows EndOverlay, switches to UI Only input, and shows the mouse cursor.",
  "gapX": 56,
  "rowGap": 46,
  "nodes": [
    {"id":"ev","type":"event","title":"HandleMatchEnded","subtitle":"Custom Event","col":0,"row":1,"outputs":["exec","bool:bWon","int:Final Score","int:Best Score"]},
    {"id":"sel","type":"pure","title":"Select","col":1,"row":2,"inputs":["text:False=TIME'S UP","text:True=YOU WIN!","bool:Index"],"outputs":["text:Return Value"]},
    {"id":"setr","type":"function","title":"Set Text (Txt_Result)","col":2,"row":1,"inputs":["exec","object:Target","text:In Text"],"outputs":["exec"]},
    {"id":"fmtb","type":"pure","title":"Format Text","col":1,"row":3,"inputs":["text:Format=Best: {B}","int:B"],"outputs":["text:Result"]},
    {"id":"setb","type":"function","title":"Set Text (Txt_Best)","col":3,"row":1,"inputs":["exec","object:Target","text:In Text"],"outputs":["exec"]},
    {"id":"vis","type":"function","title":"Set Visibility","subtitle":"Target is Widget","col":4,"row":1,"inputs":["exec","object:Target","enum:In Visibility=Visible"],"outputs":["exec"]},
    {"id":"ovr","type":"variable","title":"End Overlay","col":3,"row":0,"outputs":["object"],"align":"right"},
    {"id":"own","type":"pure","title":"Get Owning Player","subtitle":"Target is User Widget","col":4,"row":2,"inputs":["object:Target=self"],"outputs":["object:Return Value"]},
    {"id":"ui","type":"function","title":"Set Input Mode UI Only","subtitle":"Target is Widget Blueprint Library","col":5,"row":1,"inputs":["exec","object:Player Controller","object:In Widget to Focus=self"],"outputs":["exec"]},
    {"id":"cur","type":"function","title":"Set Show Mouse Cursor","subtitle":"Target is Player Controller","col":6,"row":1,"inputs":["exec","object:Target","bool:Show Mouse Cursor=true"],"outputs":["exec"]},
    {"id":"vr","type":"variable","title":"Txt_Result","col":1,"row":0,"align":"right","outputs":["object"]},
    {"id":"vb","type":"variable","title":"Txt_Best","col":2,"row":0,"align":"right","outputs":["object"]},
    {"id":"rrown","type":"reroute","col":5,"row":2,"align":"right"}
  ],
  "links": [
    "ev -> setr",
    "ev.bwon -> sel.index",
    "sel.returnvalue -> setr.intext",
    "setr -> setb",
    "ev.bestscore -> fmtb.b",
    "fmtb.result -> setb.intext",
    "setb -> vis",
    "ovr.out -> vis.target",
    "vis -> ui",
    "own.returnvalue -> ui.playercontroller",
    "ui -> cur",
    "own.returnvalue -> rrown",
    "rrown -> cur.target",
    "vr.out -> setr.target",
    "vb.out -> setb.target"
  ]
}
```

### 5.7 Make the Play Again button restart the match

:::steps
1. Switch back to the **Designer** tab and select `Btn_Restart` in the Hierarchy.
2. Scroll to the bottom of the **Details** panel to the **Events** section, and click the green **+** next to **On Clicked**. The editor jumps to the Graph and creates an **On Clicked (Btn_Restart)** event.
3. From that event, add **Set Input Mode Game Only**, with **Get Owning Player** wired into **Player Controller**.
4. Add **Set Show Mouse Cursor** on the owning player, and leave **Show Mouse Cursor** unticked (false).
5. Drag from the output execution pin of **Set Show Mouse Cursor** and add **Get Current Level Name**. This is a blue node with execution pins; leave **bRemovePrefixString** ticked (true). Connect its output execution pin to **Open Level (by Name)**, and wire its **Return Value** into **Level Name**. Reloading the level starts a fresh match: the score resets, the timer starts again, and the overlay starts Collapsed.
:::

```blueprint
{
  "id": "minigame-restart",
  "graph": "Event Graph",
  "title": "Btn_Restart On Clicked restores game input and reloads the current level",
  "caption": "Clicking Play Again returns input to the game, hides the mouse cursor, gets the current level name, and reopens that level to start a new match.",
  "gapX": 56,
  "rowGap": 46,
  "nodes": [
    {"id":"oc","type":"event","title":"On Clicked (Btn_Restart)","col":0,"row":0,"outputs":["exec"]},
    {"id":"own","type":"pure","title":"Get Owning Player","subtitle":"Target is User Widget","col":0,"row":1,"inputs":["object:Target=self"],"outputs":["object:Return Value"]},
    {"id":"sim","type":"function","title":"Set Input Mode Game Only","subtitle":"Target is Widget Blueprint Library","col":1,"row":0,"inputs":["exec","object:Player Controller","bool:Flush Input=false"],"outputs":["exec"]},
    {"id":"own2","type":"pure","title":"Get Owning Player","subtitle":"Target is User Widget","col":2,"row":1,"inputs":["object:Target=self"],"outputs":["object:Return Value"]},
    {"id":"cur","type":"function","title":"Set Show Mouse Cursor","subtitle":"Target is Player Controller","col":2,"row":0,"inputs":["exec","object:Target","bool:Show Mouse Cursor=false"],"outputs":["exec"]},
    {"id":"lvl","type":"function","title":"Get Current Level Name","col":3,"row":0,"inputs":["exec","bool:bRemovePrefixString=true"],"outputs":["exec","string:Return Value"]},
    {"id":"open","type":"function","title":"Open Level (by Name)","col":4,"row":0,"inputs":["exec","string:Level Name","bool:bAbsolute=true"],"outputs":["exec"]}
  ],
  "links": [
    "oc -> sim",
    "own.returnvalue -> sim.playercontroller",
    "sim -> cur",
    "own2.returnvalue -> cur.target",
    "cur -> lvl",
    "lvl -> open",
    "lvl.returnvalue -> open.levelname"
  ]
}
```

Compile and Save `WBP_HUD`.

### 5.8 Start the match from the GameMode

Now that `BP_Coin` and `WBP_HUD` both exist, open `GM_CoinRush` and build **Event BeginPlay**. The order matters: the HUD must be created and added to the viewport before the first `OnHUDUpdated` broadcast, because the widget binds to the dispatcher in its Event Construct. A broadcast sent before that reaches nobody, and the HUD would keep its placeholder text until the next tick.

:::steps
1. From **Event BeginPlay**, call **Does Save Game Exist** and wire `SaveSlotName` into **Slot Name**. Connect the **Return Value** to a **Branch**.
2. On **True**, call **Load Game from Slot** (again with `SaveSlotName`), **Cast To SG_CoinRush**, and set the game mode's `BestScore` from the loaded object's **Best Score**. On **False**, leave `BestScore` at `0`.
3. Call **Get All Actors Of Class** with **Actor Class** = `BP_Coin`. Connect **Out Actors** to a **Length** node, and set `TotalCoins` to that length.
4. Call **Create Widget** with **Class** = `WBP_HUD`, then **Add to Viewport** on its **Return Value**.
5. Call **On HUD Updated** with `Score`, `BestScore`, and `TimeRemaining`.
6. Call **Set Timer by Event**. Drag from its **Event** pin, choose the red delegate pin of `OnCountdownTick`, set **Time** to `1.0`, and tick **Looping**. Store the **Return Value** in `CountdownTimer`.
:::

```blueprint
{
  "id": "minigame-gamemode-beginplay",
  "graph": "Event Graph",
  "title": "GM_CoinRush BeginPlay, part 1: load the best score and count the coins",
  "caption": "BeginPlay checks whether the save slot named by SaveSlotName exists. If it does, it loads the slot, casts it to SG_CoinRush, and copies its Best Score into the game mode. It then counts the BP_Coin actors in the level and stores the count in TotalCoins.",
  "gapX": 56,
  "rowGap": 46,
  "nodes": [
    {"id":"bp","type":"event","title":"Event BeginPlay","col":0,"row":0,"outputs":["exec"]},
    {"id":"slot0","type":"variable","title":"Save Slot Name","col":0,"row":1,"outputs":["string"]},
    {"id":"exists","type":"function","title":"Does Save Game Exist","col":1,"row":0,"inputs":["exec","string:Slot Name","int:User Index=0"],"outputs":["exec","bool:Return Value"]},
    {"id":"br","type":"flow","title":"Branch","col":2,"row":0,"inputs":["exec","bool:Condition"],"outputs":["exec:True","exec:False"],"dy":40},
    {"id":"slot1","type":"variable","title":"Save Slot Name","col":2,"row":1,"outputs":["string"]},
    {"id":"load","type":"function","title":"Load Game from Slot","col":3,"row":0,"inputs":["exec","string:Slot Name","int:User Index=0"],"outputs":["exec","object:Return Value"]},
    {"id":"lcast","type":"cast","title":"Cast To SG_CoinRush","col":4,"row":0,"inputs":["exec","object:Object"],"outputs":["exec","exec:Cast Failed","object:As SG Coin Rush"]},
    {"id":"lget","type":"function","title":"Get Best Score","subtitle":"Target is SG Coin Rush","col":4,"row":2,"inputs":["object:Target"],"outputs":["int:Best Score"]},
    {"id":"setb","type":"set","title":"SET Best Score","col":5,"row":0,"inputs":["exec","int:Best Score"],"outputs":["exec","int:Out"]},
    {"id":"rrf","type":"reroute","col":5,"row":1,"align":"center"},
    {"id":"count","type":"function","title":"Get All Actors Of Class","col":6,"row":0,"inputs":["exec","class:Actor Class=BP_Coin"],"outputs":["exec","actor[]:Out Actors"]},
    {"id":"len","type":"pure","title":"Length","col":6,"row":2,"inputs":["actor[]:Target Array"],"outputs":["int:Return Value"]},
    {"id":"sett","type":"set","title":"SET Total Coins","col":7,"row":0,"inputs":["exec","int:Total Coins"],"outputs":["exec","int:Out"]}
  ],
  "links": [
    "bp -> exists",
    "slot0.out -> exists.slotname",
    "exists -> br",
    "exists.returnvalue -> br.condition",
    "br.true -> load",
    "slot1.out -> load.slotname",
    "load -> lcast",
    "load.returnvalue -> lcast.object",
    "lcast -> setb",
    "lcast.assgcoinrush -> lget.target",
    "lget.bestscore -> setb.bestscore",
    "setb -> count",
    "br.false -> rrf",
    "rrf -> count",
    "count -> sett",
    "count.outactors -> len.targetarray",
    "len.returnvalue -> sett.totalcoins"
  ]
}
```

Then continue from **SET Total Coins**:

```blueprint
{
  "id": "minigame-gamemode-beginplay-hud",
  "graph": "Event Graph",
  "title": "GM_CoinRush BeginPlay, part 2: create the HUD, broadcast the first update, start the timer",
  "caption": "After the coins are counted, BeginPlay creates WBP_HUD and adds it to the viewport, which runs the widget's Event Construct and binds it to the dispatchers. Only then does it broadcast the first OnHUDUpdated, and finally it starts the 1-second looping countdown and stores the timer handle.",
  "gapX": 56,
  "rowGap": 46,
  "nodes": [
    {"id":"sett","type":"set","title":"SET Total Coins","col":0,"row":0,"inputs":["exec","int:Total Coins"],"outputs":["exec","int:Out"]},
    {"id":"cw","type":"function","title":"Create Widget","col":1,"row":0,"inputs":["exec","class:Class=WBP_HUD","object:Owning Player"],"outputs":["exec","object:Return Value"]},
    {"id":"pc","type":"pure","title":"Get Player Controller","col":1,"row":2,"inputs":["int:Player Index=0"],"outputs":["object:Return Value"]},
    {"id":"rrw","type":"reroute","col":1,"row":1,"align":"center"},
    {"id":"addv","type":"function","title":"Add to Viewport","subtitle":"Target is User Widget","col":2,"row":0,"inputs":["exec","object:Target","int:ZOrder=0"],"outputs":["exec"],"dy":40},
    {"id":"sg","type":"variable","title":"Score","col":2,"row":2,"outputs":["int"]},
    {"id":"bg","type":"variable","title":"Best Score","col":2,"row":3,"outputs":["int"]},
    {"id":"tg","type":"variable","title":"Time Remaining","col":2,"row":4,"outputs":["float"]},
    {"id":"hud","type":"function","title":"Call On HUD Updated","icon":"envelope","col":3,"row":0,"inputs":["exec","int:Score","int:Best Score","float:Time Left"],"outputs":["exec"]},
    {"id":"tick","type":"event","title":"OnCountdownTick","subtitle":"Custom Event","col":3,"row":2,"outputs":["delegate","exec"]},
    {"id":"timer","type":"function","title":"Set Timer by Event","subtitle":"Target is Kismet System Library","col":4,"row":0,"inputs":["exec","delegate:Event","float:Time=1.0","bool:Looping=true"],"outputs":["exec","struct:Return Value"]},
    {"id":"seth","type":"set","title":"SET Countdown Timer","col":5,"row":0,"inputs":["exec","struct:Countdown Timer"],"outputs":["exec"]}
  ],
  "links": [
    "sett -> cw",
    "pc.returnvalue -> cw.owningplayer",
    "cw -> addv",
    "cw.returnvalue -> rrw",
    "rrw -> addv.target",
    "addv -> hud",
    "sg.out -> hud.score",
    "bg.out -> hud.bestscore",
    "tg.out -> hud.timeleft",
    "hud -> timer",
    "tick.out -> timer.event",
    "timer -> seth",
    "timer.returnvalue -> seth.countdowntimer"
  ]
}
```

If `BP_Coin` was left unfinished in Step 3, open it now and make sure its **Cast To GM_CoinRush** and **Add Score** nodes are wired as shown in the Step 3 diagram.

Play-test in the editor (`Alt + P`): run and jump to collect coins, watch the score and timer change, finish a run, check that the end overlay appears with the mouse cursor, click **Play Again**, and verify your **Best Score** persists even after stopping and restarting PIE.

---

## Step 6: Package & Test Your Standalone Build

:::steps
1. Open **Project Settings → Project → Packaging**:
   - Under **Build Configuration**, choose **Development** for your first test (keeps console access) or **Shipping** for final distribution (smallest, fastest, strips debug strings).
   - Expand **Packaging → List of maps to include in a packaged build** and add `/Game/CoinRush/Maps/L_Arena`.
2. Open **Project Settings → Project → Description** and fill in **Project Name** (`Coin Rush`) and **Project Version** (`1.0.0`).
3. In the main toolbar, click **Platforms → Windows → Package Project** and pick an empty output folder (e.g., `C:\Builds\CoinRush\`).
4. Watch the **Output Log** until you see `BUILD SUCCESSFUL`.
5. Open `C:\Builds\CoinRush\Windows\` and double-click **`CoinRush.exe`**. Play a full round, close the executable, and relaunch it. Your saved `BestScore` should still be there. A Development package writes its save file to `C:\Builds\CoinRush\Windows\CoinRush\Saved\SaveGames\CoinRushSave.sav`.
:::

:::note Shipping checklist
Before sending your build folder to friends, test it on a machine without Unreal Engine installed—include the `Engine/Extras/Redist/` prerequisite installer (enabled by default via **Include Prerequisites Installer** in Packaging Settings) so DirectX/VC++ runtimes install cleanly.
:::

## Where to Go Next

- [Packaging, Cooking & Shipping](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/build/packaging/) — Deeper dive into chunking, patching, signing, and reducing build size.
- [Saving & Loading](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/gameplay/save-load/) — Async save slots, JSON serialization, and save-file versioning.
- [Blueprint Node Quick Reference](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/reference/blueprint-node-reference/) — Keep the everyday node cheat sheet handy while expanding your game.
- [Data Assets, Data Tables & Asset Manager](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/gameplay/data-assets-tables/) — Move your coin types, levels, and power-ups into scalable data assets.
