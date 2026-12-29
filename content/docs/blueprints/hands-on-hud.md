---
title: "Hands-On: Build a HUD with UMG & Blueprints"
description: "Build a working UMG HUD in Blueprint: lay out health, energy, and ammo widgets, spawn them from the character, bind values, and test in PIE."
section: blueprints
order: 4
level: Beginner
badge: "Hands-on"
tags: [blueprints, umg, ui, hud, hands-on]
updated: "2026-12-28"
official:
  - title: "UMG UI Designer Quick Start Guide in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/umg-ui-designer-quick-start-guide-in-unreal-engine?application_version=5.9"
  - title: "Creating User Interfaces with UMG and Slate in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/creating-user-interfaces-with-umg-and-slate-in-unreal-engine?application_version=5.9"
---

This hands-on walkthrough adapts Epic's UMG UI Designer Quick Start: you will build a HUD with health and energy bars, an ammo counter that appears when the character picks up a rifle, and a working connection between the widgets and the character's variables. Everything is done with **Widget Blueprints** (UMG); the final section shows the equivalent structure in C++.

Start from a **Blueprint First Person** project with **Starter Content** enabled. The template provides `BP_FirstPersonCharacter`, `BP_Rifle`, and test effects. You will create four Widget Blueprints — `HUD` (health and energy bars, upper-left), `HUD_AmmoCount` (ammo text, upper-right), and placeholder `MainMenu` and `PauseMenu` assets wired later in [UMG, Slate & Common UI](doc:audio-ui/umg-slate) — plus a map named `Main`.

## 1. Create the widgets and the map

:::steps
1. In the Content Browser click **+ Add** (called **Add New** in some layouts) and choose **User Interface → Widget Blueprint**. Name it `HUD`.
2. Repeat for `HUD_AmmoCount`, `MainMenu`, and `PauseMenu`.
3. Right-click in the Content Browser, choose **Level**, and name it `Main`.
4. Save. Widget Blueprints open in the **Widget Blueprint Editor**: the **Designer** tab holds layout, the **Graph** tab holds script.
:::

![Content Browser Add menu showing User Interface and Widget Blueprint](media/umg-00.png "Creating a Widget Blueprint from the Content Browser's Add menu under User Interface.")

## 2. Add gameplay variables to BP_FirstPersonCharacter

Open `Content/FirstPerson/Blueprints/BP_FirstPersonCharacter`, click **+ Add** in **My Blueprint**, and create four variables (compile before entering defaults so Details refreshes):

| Variable | Type | Default | Used by |
| --- | --- | --- | --- |
| `Health` | Float | `1.0` | Health bar binding (1.0 = full) |
| `Energy` | Float | `1.0` | Energy bar binding (1.0 = full) |
| `Ammo` | Integer | `25` | Ammo text binding and firing check |
| `MaxAmmo` | Integer | `25` | Max ammo text binding and reload |

Add test hooks in the Event Graph: on Jump, subtract `0.25` from `Energy`; on an **F** key event, subtract `0.25` from `Health`; on **R**, set `Ammo` to `MaxAmmo`. Compile and save.

```blueprint
{
  "id": "test-hooks",
  "graph": "Event Graph",
  "gapX": 56,
  "rowGap": 34,
  "title": "Test hooks in BP_FirstPersonCharacter: On Jumped subtracts 0.25 from Energy, the F key subtracts 0.25 from Health, and R sets Ammo to MaxAmmo",
  "caption": "BP_FirstPersonCharacter test hooks: Event On Jumped drains Energy by 0.25, the F key drains Health by 0.25, and R refills Ammo from MaxAmmo (cyan integer wires). Each chain is read → math → SET, so the HUD bindings have something to show.",
  "nodes": [
    {"id":"j","type":"event","title":"Event On Jumped","col":0,"row":0,"outputs":["exec"]},
    {"id":"e","type":"variable","title":"Energy","col":0,"row":0,"outputs":["float"]},
    {"id":"s1","type":"math","title":"−","col":1,"row":0,"dy":58,"inputs":["float","float=0.25"],"outputs":["float"]},
    {"id":"set1","type":"set","col":2,"row":0,"inputs":["exec","float:Energy"],"outputs":["exec","float"]},
    {"id":"f","type":"event","title":"F","icon":"key","col":0,"row":1,"outputs":["exec:Pressed","exec:Released","struct:Key"]},
    {"id":"h","type":"variable","title":"Health","col":0,"row":1,"outputs":["float"]},
    {"id":"s2","type":"math","title":"−","col":1,"row":1,"dy":82,"inputs":["float","float=0.25"],"outputs":["float"]},
    {"id":"set2","type":"set","col":2,"row":1,"inputs":["exec","float:Health"],"outputs":["exec","float"]},
    {"id":"r","type":"event","title":"R","icon":"key","col":0,"row":2,"outputs":["exec:Pressed","exec:Released","struct:Key"]},
    {"id":"ma","type":"variable","title":"MaxAmmo","col":1,"row":2,"dy":82,"outputs":["int"]},
    {"id":"set3","type":"set","col":2,"row":2,"inputs":["exec","int:Ammo"],"outputs":["exec","int"]}
  ],
  "links": [
    "j -> set1",
    "e.out -> s1.in",
    "s1.out -> set1.energy",
    "f.pressed -> set2",
    "h.out -> s2.in",
    "s2.out -> set2.health",
    "r.pressed -> set3",
    "ma.out -> set3.ammo"
  ]
}
```

## 3. Spawn the HUD from BeginPlay

:::steps
1. In `BP_FirstPersonCharacter`'s Event Graph, add **Event Begin Play** followed by **Create Widget**, with **Class** set to `HUD`.
2. Right-click the **Return Value** pin, choose **Promote to Variable**, and name it `HUD Reference`.
3. Add **Add to Viewport** after the Set node, then compile and save.
:::

![Event Begin Play creating the HUD widget and adding it to the viewport](media/umg-08.png "Begin Play creates the HUD Widget, promotes its return value to HUD Reference, and adds it to the viewport.")

:::tip Owning Player
Leave **Owning Player** empty for a simple single-player HUD, or wire **Get Player Controller** into it for player-specific UI (split screen). `HUD Reference` gives you a handle for hiding, removing, or calling functions on the widget later.
:::

## 4. Lay out the HUD widget

Open `HUD` and work in the **Designer** tab (Palette holds widgets, Hierarchy shows nesting, Details shows properties):

:::steps
1. Drag a **Horizontal Box** from **Panel** onto the **Canvas Panel** in the Hierarchy, then drag two **Vertical Boxes** into that Horizontal Box.
2. From **Common**, drag two **Text** widgets into the first Vertical Box and two **Progress Bars** into the second Vertical Box.
3. Select the Horizontal Box, resize it, and place it in the upper-left corner.
4. Select both Progress Bars and set both to **Fill** under Size in Details; set the Vertical Box containing them to **Fill** as well. Resize the Horizontal Box so the bars line up with the text.
5. Set the top Text to `Health:` and the other to `Energy:` in Details under Content.
6. Set the Health Progress Bar's **Fill Color and Opacity** to green and the Energy bar to orange. Progress Bars start with **Percent** at `0.0`, so color only shows once fill is nonzero; the binding in section 6 drives it at runtime.
7. Compile and save `HUD`.
:::

![HUD Widget Designer showing Health and Energy labels beside their progress bars](media/umg-33.png "The finished HUD layout: two labels in one Vertical Box and two Progress Bars in a second Vertical Box, all inside a Horizontal Box.")

## 5. Lay out the ammo counter

Open `HUD_AmmoCount`:

:::steps
1. Add a **Horizontal Box** to the Canvas Panel containing four **Text** widgets: `Ammo:`, `25`, `/`, and `25`.
2. Resize it and move it to the upper-right corner, then choose the **upper-right** anchor preset under **Details → Anchors** so it keeps its margin when the screen size changes.
3. Test resolutions with **Preview Size** in the Designer toolbar; the box should stay pinned to the corner. Compile and save.
:::

![HUD_AmmoCount layout with four Text widgets in a Horizontal Box](media/umg-34.png "HUD_AmmoCount layout: a Horizontal Box containing 'Ammo:', the current count, '/', and the maximum count.")

![Selecting the upper-right anchor preset for the ammo Horizontal Box](media/umg-35.png "Setting the Horizontal Box's anchor to the upper-right corner in the Details panel.")

![Ammo counter pinned to the upper-right corner in the Designer](media/umg-36.png "The ammo counter after anchoring to the upper-right; Preview Size lets you verify it against different resolutions.")

## 6. Connect the widgets to the character

:::steps
1. Open `HUD` → **Graph**, add **Get Player Character** after **Event Construct**, and cast it with **Cast To BP_FirstPersonCharacter**.
2. Right-click the **As BP First Person Character** pin, choose **Promote to Variable**, and name it `My Character`. Compile; handle **Cast Failed** if your default pawn differs.
3. In the **Designer**, select the Progress Bar next to `Health:`, click **Bind → Create Binding** next to **Progress → Percent**, and confirm.
4. In the binding graph, drag a **Get** of `My Character`, choose **Get Health**, and connect the float output to the **Return Node**. Guard with **Is Valid** and return `0.0` if `My Character` can be null.
5. Repeat for the Energy Progress Bar using **Get Energy**. Compile and save `HUD`.
:::

![Event Construct casting the player character to BP_FirstPersonCharacter](media/umg-39.png "Event Construct → Get Player Character → Cast To BP_FirstPersonCharacter; the As pin is promoted to My Character.")

![Progress bar Percent binding reading Health from My Character](media/umg-42.png "A binding graph for a Progress Bar's Percent pin: My Character → Get Health → Return Node.")

```blueprint
{
  "id": "binding-guard",
  "graph": "Function · Get Health Percent",
  "gapX": 60,
  "title": "Progress bar binding function guarded with Is Valid: returns My Character's Health when valid and 0.0 when My Character is not valid",
  "caption": "A guarded Percent binding (the generated binding function, renamed Get Health Percent): Is Valid checks the cached My Character reference; the valid path returns its Health, the Is Not Valid path returns 0.0, so the bar never reads a null object.",
  "nodes": [
    {"id":"fn","type":"entry","title":"Get Health Percent","col":0,"outputs":["exec"]},
    {"id":"mc","type":"variable","title":"My Character","col":0,"dy":10,"outputs":["object"]},
    {"id":"iv","type":"macro","title":"Is Valid","col":1,"inputs":["exec","object:Input Object"],"outputs":["exec:Is Valid","exec:Is Not Valid"]},
    {"id":"hp","type":"variable","title":"Health","col":1,"dy":58,"inputs":["object:Target"],"outputs":["float"]},
    {"id":"ret1","type":"return","title":"Return Node","col":2,"inputs":["exec","float:Return Value"]},
    {"id":"ret2","type":"return","title":"Return Node","col":2,"inputs":["exec","float:Return Value=0.0"]}
  ],
  "links": [
    "fn -> iv",
    "mc.out -> iv.inputobject",
    "mc.out -> hp.target",
    "iv.isvalid -> ret1",
    "hp.out -> ret1.returnvalue",
    "iv.isnotvalid -> ret2"
  ]
}
```

Now do the same for the ammo counter. In `HUD_AmmoCount` → **Graph**, repeat the `Event Construct → Get Player Character → Cast To BP_FirstPersonCharacter → Set My Character` setup and compile. In the **Designer**, select the first `25` Text widget, click **Bind** for its text, and choose **Create Binding**. In the binding graph connect `My Character → Get Ammo` to the **Return Node** (a **To Text** conversion node is inserted automatically). Repeat for the second `25` text using **Get MaxAmmo**, or leave it static if max ammo never changes. Compile and save.

:::note Bindings run repeatedly
A binding function runs whenever UMG refreshes the widget, so keep bindings tiny and side-effect free. For busy HUDs, push updates from gameplay events or use a ViewModel — see [UMG ViewModel & In-World Widgets](doc:audio-ui/viewmodel-commonui).
:::

## 7. Show the ammo counter when the rifle is picked up

`HUD_AmmoCount` is created by `BP_Rifle` when the character overlaps its pickup sphere:

:::steps
1. Open `BP_Rifle`, find **On Component Begin Overlap (SphereCollision)**, right-click its exec output, and choose **Break All Pin Link(s)**.
2. Insert **Create Widget** (Class: `HUD_AmmoCount`) → promote Return Value to `HUD Ammo Count Ref` → **Add to Viewport**, then connect its output to the existing **Cast To BP_FirstPersonCharacter** node.
3. In **OnFireProjectile**, add a **Branch** on `FirstPersonCharacterReference → Get Ammo > 0` before the firing logic. After Montage Play, subtract `1` from `Ammo` and set it on the character. Compile and save.
:::

```blueprint
{
  "id": "rifle-pickup",
  "graph": "Event Graph",
  "gapX": 50,
  "rowGap": 40,
  "title": "BP_Rifle overlap: Create HUD Ammo Count Widget, promote it to HUD Ammo Count Ref, Add to Viewport, then continue to the existing Cast To BP_FirstPersonCharacter",
  "caption": "BP_Rifle's pickup overlap after the edit: Create Widget (shown as Create HUD Ammo Count Widget once Class is set) → SET HUD Ammo Count Ref → Add to Viewport, then on into the template's existing Cast To BP_FirstPersonCharacter, which still receives Other Actor through a reroute.",
  "nodes": [
    {"id":"ov","type":"event","title":"On Component Begin Overlap (SphereCollision)","col":0,"row":0,"outputs":["exec","object:Overlapped Component","actor:Other Actor","object:Other Comp","int:Other Body Index","bool:From Sweep","struct:Sweep Result"]},
    {"id":"cw","type":"function","title":"Create HUD Ammo Count Widget","col":1,"row":0,"inputs":["exec","class:Class=HUD_AmmoCount","object:Owning Player"],"outputs":["exec","object:Return Value"]},
    {"id":"set","type":"set","col":2,"row":0,"inputs":["exec","object:HUD Ammo Count Ref"],"outputs":["exec","object"]},
    {"id":"atv","type":"function","title":"Add to Viewport","subtitle":"Target is User Widget","col":3,"row":0,"inputs":["exec","object:Target","int:ZOrder=0"],"outputs":["exec"]},
    {"id":"rr","type":"reroute","col":1,"row":1,"align":"left","dy":120},
    {"id":"cast","type":"cast","title":"Cast To BP_FirstPersonCharacter","col":3,"row":1,"inputs":["exec","object:Object"],"outputs":["exec","exec:Cast Failed","object:As BP First Person Character"],"dx":60}
  ],
  "links": [
    "ov -> cw",
    "cw -> set",
    "cw.returnvalue -> set.hudammocountref",
    "set -> atv",
    "set.out -> atv.target",
    "atv -> cast",
    "ov.otheractor -> rr",
    "rr -> cast.object"
  ]
}
```

## 8. Test in PIE

Press **Play** (<kbd>Alt</kbd>+<kbd>P</kbd>). The health and energy bars appear upper-left at full. Jump (<kbd>Space</kbd>) to drain energy, press <kbd>F</kbd> to drain health, pick up the rifle to add the ammo counter, fire to decrement ammo, and press <kbd>R</kbd> to reload. If a bar does not move, check the cast and `My Character` validity; if the ammo widget never appears, verify the overlap wiring in `BP_Rifle`.

## The same HUD in C++ and Blueprint

### The C++ way

**`MyHUDWidget.h`**

```cpp
// MyHUDWidget.h
#pragma once
#include "CoreMinimal.h"
#include "Blueprint/UserWidget.h"
#include "MyHUDWidget.generated.h"

class UProgressBar;
class UTextBlock;

UCLASS()
class MYGAME_API UMyHUDWidget : public UUserWidget
{
    GENERATED_BODY()
public:
    void RefreshHUD(float Health, float Energy, int32 Ammo, int32 MaxAmmo);

protected:
    virtual void NativeConstruct() override;

    UPROPERTY(meta = (BindWidget))
    TObjectPtr<UProgressBar> HealthBar;

    UPROPERTY(meta = (BindWidget))
    TObjectPtr<UProgressBar> EnergyBar;

    UPROPERTY(meta = (BindWidget))
    TObjectPtr<UTextBlock> AmmoText;
};
```

**`MyHUDWidget.cpp`**

```cpp
// MyHUDWidget.cpp
#include "MyHUDWidget.h"
#include "Components/ProgressBar.h"
#include "Components/TextBlock.h"

void UMyHUDWidget::NativeConstruct()
{
    Super::NativeConstruct();
    RefreshHUD(1.f, 1.f, 0, 0); // Bound gameplay events drive updates; no Tick needed.
}

void UMyHUDWidget::RefreshHUD(float Health, float Energy, int32 Ammo, int32 MaxAmmo)
{
    if (HealthBar) { HealthBar->SetPercent(FMath::Clamp(Health, 0.f, 1.f)); }
    if (EnergyBar) { EnergyBar->SetPercent(FMath::Clamp(Energy, 0.f, 1.f)); }
    if (AmmoText)
    {
        AmmoText->SetText(FText::FromString(FString::Printf(TEXT("Ammo: %d / %d"), Ammo, MaxAmmo)));
    }
}

// In the character class:
UPROPERTY(EditDefaultsOnly, Category = "UI")
TSubclassOf<UMyHUDWidget> HUDWidgetClass;

UPROPERTY()
TObjectPtr<UMyHUDWidget> HUDWidget;

void AMyCharacter::BeginPlay()
{
    Super::BeginPlay();
    if (HUDWidgetClass)
    {
        HUDWidget = CreateWidget<UMyHUDWidget>(GetWorld(), HUDWidgetClass);
        if (HUDWidget) { HUDWidget->AddToViewport(); }
    }
}
```
Create a Widget Blueprint whose **Parent Class** is `UMyHUDWidget` and name its widgets `HealthBar`, `EnergyBar`, and `AmmoText`; `BindWidget` links them by name at compile time. Add `"UMG"` to `PublicDependencyModuleNames` in `Build.cs` (plus `"Slate"` and `"SlateCore"` if you build Slate widgets directly).

### The Blueprint way

The Blueprint version of the same architecture is what Steps 3–6 built: `Event Begin Play` creates the widget and adds it to the viewport; `Event Construct` finds the character; each widget's **Bind** function returns a value for the text or percent. The Blueprint equivalent of `NativeConstruct` is **Event Construct**, and the equivalent of `BindWidget` is selecting the widget in the Designer and using the **Bind** dropdowns on its properties.

## Pitfalls and checklist

- **Percent is 0–1, not 0–100.** A Health variable of `100` needs division by a max value before driving a Progress Bar.
- **Cast failure is silent.** If `Cast To BP_FirstPersonCharacter` fails, `Event Construct` stops; the binding then reads a null object. Wire `Cast Failed` or guard with **Is Valid**.
- **Bindings are evaluated often.** Do not put casts, loops, or gameplay logic inside binding functions; reference cached variables.
- **Text binding needs To Text.** Connecting an Integer directly to a Text return inserts the conversion; if it does not appear, add **To Text** explicitly.
- **Test each binding.** Jump, press F, pick up the rifle, fire, and reload; then resize the window to confirm the ammo counter stays anchored.

Next, read [UMG, Slate & Common UI](doc:audio-ui/umg-slate) for menus and input modes, and [Hands-On: A Reusable Interaction System](doc:blueprints/hands-on-interaction) for a trace-driven interaction that can trigger your HUD.
