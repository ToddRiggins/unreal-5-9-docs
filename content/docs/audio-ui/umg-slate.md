---
title: "UMG, Slate & Common UI"
description: "Build UE 5.9 interfaces with UMG Widget Blueprints, Slate C++, invalidation and DPI scaling — plus Common UI input routing, C++ subclasses, and performance tips."
section: audio-ui
order: 3
level: Intermediate
tags: [umg, slate, common-ui, widgets, invalidation-box, cpp, dpi-scaling]
updated: "2026-12-17"
official:
  - title: "Creating User Interfaces With UMG and Slate in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/creating-user-interfaces-with-umg-and-slate-in-unreal-engine?application_version=5.9"
  - title: "UMG UI Designer Quick Start Guide in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/umg-ui-designer-quick-start-guide-in-unreal-engine?application_version=5.9"
  - title: "Slate Overview for Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/slate-overview-for-unreal-engine?application_version=5.9"
  - title: "Using the Invalidation Box for UMG in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/using-the-invalidation-box-for-umg-in-unreal-engine?application_version=5.9"
  - title: "Overview of Advanced Multiplatform User Interfaces With Common UI for Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/overview-of-advanced-multiplatform-user-interfaces-with-common-ui-for-unreal-engine?application_version=5.9"
---

Unreal's UI stack has two layers. **Slate** is the C++ framework behind the Unreal Editor and runtime UI. **UMG (Unreal Motion Graphics)** wraps Slate widgets in garbage-collected `UObject` wrappers and exposes them through the visual **Widget Blueprint** editor. Choose UMG for gameplay HUDs and menus; drop to Slate C++ for editor tools or custom widgets needing direct layout/painting control. **Common UI** is an optional UMG plugin for layered, cross-platform menus.

## UMG vs Slate

| Concern | UMG | Slate |
| --- | --- | --- |
| Authoring | WYSIWYG Widget Blueprint (Designer + Graph) | Declarative C++ macros: `SLATE_BEGIN_ARGS`, `SLATE_END_ARGS`, `SNew`, `SAssignNew` |
| Runtime object | `UWidget` / `UUserWidget` wrapping an `SWidget` | `SWidget` / `SCompoundWidget`, constructed directly |
| Designer workflow | Edit layout, styles, animations, and bindings live | Recompile in C++ to see changes; arguments are not inherited by subclasses |
| Data binding | Blueprint bindings or View Bindings (MVVM) | Direct C++ lambdas, attributes, and delegates |
| Best fit | Gameplay HUDs, menus, tooltips | Editor panels, custom widgets, tools requiring tight control |

Each exposed Slate widget has a matching `UWidget` wrapper that creates and owns its `SWidget`. Subclass `UUserWidget` in C++ to keep a Widget Blueprint layout, or subclass `UWidget` to expose a custom Slate widget to designers.

## Widget Blueprints and the editor

Create one with **Add (+) → User Interface → Widget Blueprint** (or **Blueprint Class → User Widget**) and open it.

![Create a Widget Blueprint in the Content Browser](media/umg-00.png "Create a Widget Blueprint from the Content Browser and name it HUD")

- **Designer** hosts the Palette (Common, Editor, Input, Lists, Misc, Panel, Optimization), Hierarchy, Details, and preview viewport. Use **Screen Size** to preview resolutions and DPI scales.
- **Graph** holds variables, **Event Construct** (runs after the Slate widget exists), binding functions, and input events. **Event Pre Construct** runs when the widget is built, before the Slate widget exists.
- **Animations** hosts the UMG timeline; **View Bindings** (UMG Viewmodel plugin) holds MVVM bindings. See [UMG ViewModel & In-World Widgets in 5.9](doc:audio-ui/viewmodel-commonui).

Bases include **User Widget**, Common UI's `CommonUserWidget` / `CommonActivatableWidget`, and native C++ `UUserWidget` subclasses.

## Layout, anchors, and DPI scaling

| Panel / widget | Use |
| --- | --- |
| **Canvas Panel** | Absolute placement with per-child anchors, alignment, position, size, and ZOrder. Flexible but costs multiple draw calls; use mainly as a HUD/menu root. |
| **Horizontal / Vertical Box** | Stack children along one axis with `Auto`/`Fill` sizing, padding, and alignment; consolidates layer IDs for batching. |
| **Overlay** | Layers children; increments layer IDs, so use sparingly. |
| **Size Box / Scale Box** | Fixed/constrained size or uniform scaling. Avoid combining them (they can fight over size each frame). |
| **Scroll Box / Grid Panel / Wrap Box** | Scrolling and structured layouts. |
| **Spacer** | Cheap fixed-size filler; prefer it over Size Box for spacing. |

The HUD_AmmoCount hierarchy below is a typical Canvas Panel root with a Horizontal Box of Text children:

![HUD_AmmoCount widget hierarchy](media/umg-34.png "A Canvas Panel root containing a Horizontal Box of four Text widgets: Ammo :, 25, /, 25")

**Anchors and pivot.** The anchor medallion pins a widget to corners, edges, or center so it keeps a constant offset when the viewport resizes. Configure **Anchors**, **Position X/Y**, **Size X/Y**, **Alignment**, and **ZOrder** in the slot section of Details. Alignment chooses which widget point sits at the anchor. **Render Transform Pivot** is a normalized 0–1 point for rotation and scaling.

![Anchor presets in the Details panel](media/umg-36.png "Anchor presets in the Details panel; the top-right anchor is selected for the ammo Horizontal Box")

**DPI scaling.** In **Project Settings → User Interface → DPI Scaling**, **Application Scale** multiplies the whole UI; **DPI Scale Rule** picks the axis: **Shortest Side** (most common), **Longest Side**, **Horizontal**, **Vertical**, **Scale to Fit**, or **Custom**. **DPI Curve** maps resolution to scale; **Scale to Fit** ignores the curve and scales relative to **Design Screen Size**. **Allow High DPI in Game Mode** enables desktop high-DPI awareness, useful when players change 3D resolution scaling. Design at DPI scale 1.0 and preview several resolutions.

## Common widgets, styling, and visibility

Common widgets include **Text**, **Rich Text** (powerful but expensive — prefer styled Text unless inline formatting is needed), **Image**, **Button**, **Check Box**, **Slider**, **Progress Bar**, **Editable Text**, **Combo Box**, **Border**, **Widget Switcher**, **Safe Zone**, and list widgets **ListView**, **TileView**, and **TreeView**.

Styling comes from widget styles, brushes, fonts, and material instances. The default engine font supports only a limited language set; import custom fonts and font composites for localized projects, and prefer `FText`/`LOCTEXT` over raw strings. Common UI adds shared style assets (`CommonTextStyle`, `CommonButtonStyle`, `CommonBorderStyle`).

**Visibility and hit-testing.** The Visibility property determines drawing, layout space, and pointer hit-testing:

| `ESlateVisibility` | Visible? | Takes layout space? | Hit-testable? |
| --- | --- | --- | --- |
| `Visible` | Yes | Yes | Self and children |
| `Collapsed` | No | No | No |
| `Hidden` | No | Yes | No |
| `HitTestInvisible` | Yes | Yes | No — decoration only; children are also ignored |
| `SelfHitTestInvisible` | Yes | Yes | Children only; the widget itself is not hit-tested |

Use `SelfHitTestInvisible` on non-interactive containers (Overlays, decoration roots) so clicks pass through to interactive children; use `HitTestInvisible` on purely visual effects like full-screen vignettes.

## Animations and invalidation

UMG's animation editor is built on Sequencer. Add an animation, keyframe properties, then call **Play Animation** / **Stop Animation**. Cost varies widely:

| Approach | Relative cost |
| --- | --- |
| Material-only animation (glow, scrolling texture) | Cheapest — runs on the GPU |
| Blueprint-scripted tweens (damage numbers, short fades) | Low, no Sequencer startup cost |
| UMG animation editor (Sequencer) | Higher; property paths resolve before playing |
| Animations changing layout or render transforms | Most expensive; layout invalidates each frame |

**Invalidation Box** caches child geometry so Slate skips prepass, tick, and paint while nothing changes; children repaint only when invalidated. It suits complex, mostly static HUD regions, especially on mobile.

- **Cache Relative Transforms** saves redraw overhead when the box moves every frame; **Is Volatile** excludes a frequently changing widget while static siblings stay cached.
- Call **Invalidate Layout and Volatility** (or C++ `Invalidate`) when data changes, or mark changing elements volatile.
- Debug with the **Widget Reflector** (`Ctrl+Shift+W`) plus **Invalidation Debugging**, or `SlateDebugger.Invalidate.Enable 1` and `SlateDebugger.Invalidate.ToggleLegend`.
- Global Invalidation (`Slate.EnableGlobalInvalidation 1`) treats the `SWindow` as one root and deactivates inner boxes. **Retainer Box** flattens children to a texture with frame-rate limiting; it costs more memory, so try Invalidation Boxes first.

## Hands-on: HUD quick start

Epic's UMG quick start builds `HUD` (health and energy bars) and `HUD_AmmoCount` (ammo text) for the First Person template.

:::steps
1. Create `HUD` and `HUD_AmmoCount` Widget Blueprints. In `BP_FirstPersonCharacter`, add Floats `Health` and `Energy` (default `1.0`) and Integers `Ammo` and `MaxAmmo` (default `25`).
2. In the character's Event Graph, wire **Event Begin Play → Create Widget (Class = HUD) → Set HUD Reference → Add to Viewport**. Do the same in `BP_Rifle` on pickup for `HUD_AmmoCount`.
3. In `HUD`'s Designer, add a Horizontal Box under the Canvas Panel, two Vertical Boxes inside it, then two Texts and two Progress Bars. Set the bars and their Vertical Box Size to **Fill**, label the texts `Health:` and `Energy:`, and set fill colors.
4. In `HUD_AmmoCount`, build the upper-right ammo layout and set its anchor preset to top-right.
5. Under **Event Construct**, add **Get Player Character → Cast to BP_FirstPersonCharacter** and promote it to a variable named `My Character`.
6. Select the Health Progress Bar, click **Bind → Create Binding** on **Percent**, and return `My Character → Get Health`. Repeat for Energy; bind ammo texts to `Get Ammo` and `Get MaxAmmo`.
:::

![HUD health and energy layout](media/umg-33.png "The finished HUD layout: a Horizontal Box holding health and energy labels and Progress Bars")

![Binding the Health Progress Bar Percent](media/umg-42.png "Binding the Health Progress Bar Percent to the character's Health through My Character")

```blueprint
{
  "id": "create-hud",
  "graph": "Event Graph",
  "gapX": 56,
  "rowGap": 60,
  "title": "BP_FirstPersonCharacter's Event BeginPlay creates the HUD widget with Create Widget (owning player from Get Player Controller), stores it in HUD Reference, and calls Add to Viewport",
  "caption": "Step 2 in BP_FirstPersonCharacter: Create Widget makes a HUD instance owned by the local player, and SET HUD Reference keeps it so you can reach it later (for example, to remove it). Add to Viewport then draws it. BP_Rifle does the same with HUD_AmmoCount when the rifle is picked up.",
  "nodes": [
    {"id":"bp","type":"event","title":"Event BeginPlay","col":0,"row":0,"outputs":["exec"]},
    {"id":"gpc","type":"pure","title":"Get Player Controller","subtitle":"Target is Gameplay Statics","col":0,"row":0,"dy":40,"inputs":["int:Player Index=0"],"outputs":["object:Return Value"]},
    {"id":"cw","type":"function","title":"Create HUD Widget","subtitle":"Create Widget","col":1,"row":0,"inputs":["exec","class:Class=HUD","object:Owning Player"],"outputs":["exec","object:Return Value"]},
    {"id":"set","type":"set","col":2,"row":0,"inputs":["exec","object:HUD Reference"],"outputs":["exec","object"]},
    {"id":"atv","type":"function","title":"Add to Viewport","subtitle":"Target is User Widget","col":3,"row":0,"inputs":["exec","object:Target","int:ZOrder=0"],"outputs":["exec"]}
  ],
  "links": ["bp -> cw","gpc.returnvalue -> cw.owningplayer","cw -> set","cw.returnvalue -> set.hudreference","set -> atv","set.out -> atv.target"],
  "comments": [
    {"title":"BP_FirstPersonCharacter · create and show the HUD","nodes":["bp","gpc","cw","set","atv"],"color":"#3d86c6"}
  ]
}
```

```blueprint
{
  "id": "on-clicked",
  "graph": "Event Graph",
  "gapX": 40,
  "rowGap": 60,
  "title": "In a pause-menu Widget Blueprint, the On Clicked (Resume Button) event removes the widget from its parent, restores Game Only input on the owning player, and hides the mouse cursor",
  "caption": "Button events: select the Button in the Designer, make sure Is Variable is checked, and click + next to On Clicked to create the bound event. Here Resume removes the menu, hands input back to the game, and hides the cursor. If the menu paused the game, also call Set Game Paused (false).",
  "nodes": [
    {"id":"oc","type":"event","title":"On Clicked (Resume Button)","col":0,"row":0,"outputs":["exec"]},
    {"id":"rfp","type":"function","title":"Remove from Parent","subtitle":"Target is Widget","col":1,"row":0,"inputs":["exec","object:Target=self"],"outputs":["exec"]},
    {"id":"gop","type":"pure","title":"Get Owning Player","subtitle":"Target is User Widget","col":1,"row":0,"dy":60,"inputs":["object:Target=self"],"outputs":["object:Return Value"]},
    {"id":"sim","type":"function","title":"Set Input Mode Game Only","subtitle":"Target is Widget Blueprint Library","col":2,"row":0,"inputs":["exec","object:Player Controller","bool:Flush Input=false"],"outputs":["exec"]},
    {"id":"gop2","type":"pure","title":"Get Owning Player","subtitle":"Target is User Widget","col":2,"row":0,"dy":30,"inputs":["object:Target=self"],"outputs":["object:Return Value"]},
    {"id":"smc","type":"function","title":"Set Show Mouse Cursor","subtitle":"Target is Player Controller","col":3,"row":0,"inputs":["exec","object:Target","bool:Show Mouse Cursor=false"],"outputs":["exec"]}
  ],
  "links": ["oc -> rfp","rfp -> sim","gop.returnvalue -> sim.playercontroller","sim -> smc","gop2.returnvalue -> smc.target"],
  "comments": [
    {"title":"WBP_PauseMenu · Resume button","nodes":["oc","rfp","gop","sim","smc","gop2"],"color":"#3fa35f"}
  ]
}
```

Construct once, promote references, then bind values. For an event-driven alternative to per-frame bindings, see [UMG ViewModel & In-World Widgets in 5.9](doc:audio-ui/viewmodel-commonui).

## UMG in C++

Subclass `UUserWidget` when gameplay code needs to drive a Widget Blueprint. `BindWidget` requires a child with the same name and matching type in the Widget Blueprint's hierarchy; `BindWidgetOptional` makes it optional.

```cpp
// MyHUD.h
#pragma once
#include "CoreMinimal.h"
#include "Blueprint/UserWidget.h"
#include "MyHUD.generated.h"

class UProgressBar;

UCLASS()
class MYGAME_API UMyHUD : public UUserWidget
{
    GENERATED_BODY()
protected:
    virtual void NativeConstruct() override;

    UPROPERTY(meta = (BindWidget))
    TObjectPtr<UProgressBar> HealthBar;
};
```
```cpp
// MyHUD.cpp
#include "MyHUD.h"
#include "Components/ProgressBar.h"

void UMyHUD::NativeConstruct()
{
    Super::NativeConstruct();
    if (HealthBar)
    {
        HealthBar->SetPercent(1.0f);
    }
}

// Spawn from an actor or controller:
HUDWidget = CreateWidget<UMyHUD>(GetWorld(), MyHUDClass);
if (HUDWidget)
{
    HUDWidget->AddToViewport(0);
}
```

`CreateWidget` is templated on the `UUserWidget` subclass; store it in a `UPROPERTY(Transient) TObjectPtr<UMyHUD>` so it is rooted. `AddToViewport(ZOrder)` adds it to the game viewport; `AddToPlayerScreen(ZOrder)` targets split-screen players. Lifecycle notes: `NativeOnInitialized` runs once, `NativeConstruct` runs when added to a viewport or parent, `NativeDestruct` when removed, and `NativeTick` runs each frame (disable with `meta=(DisableNativeTick)` if unused).

## Slate in C++

A custom Slate widget derives from `SCompoundWidget` and declares arguments with `SLATE_BEGIN_ARGS` / `SLATE_END_ARGS`.

```cpp
// SHealthBarWidget.h
#pragma once
#include "CoreMinimal.h"
#include "Widgets/SCompoundWidget.h"
#include "Widgets/DeclarativeSyntaxSupport.h"

class SHealthBarWidget : public SCompoundWidget
{
public:
    SLATE_BEGIN_ARGS(SHealthBarWidget) : _Percent(1.0f) {}
        SLATE_ARGUMENT(float, Percent)
    SLATE_END_ARGS()

    void Construct(const FArguments& InArgs);
};
```
```cpp
// SHealthBarWidget.cpp
#include "SHealthBarWidget.h"
#include "Widgets/Notifications/SProgressBar.h"

void SHealthBarWidget::Construct(const FArguments& InArgs)
{
    ChildSlot
    [
        SNew(SProgressBar)
        .Percent(FMath::Clamp(InArgs._Percent, 0.0f, 1.0f))
    ];
}
```
```cpp
// Usage
TSharedPtr<SHealthBarWidget> HealthBar;
SAssignNew(HealthBar, SHealthBarWidget)
    .Percent(0.75f);

if (GEngine && GEngine->GameViewport)
{
    TSharedRef<SHealthBarWidget> Bar = SNew(SHealthBarWidget).Percent(1.0f);
    GEngine->GameViewport->AddViewportWidgetContent(Bar, 10);
}
```

`SNew` constructs a shared widget; `SAssignNew` constructs and assigns to an existing `TSharedPtr`. Slate arguments are not inherited, so a derived widget re-declares and forwards the base `FArguments` it needs. Call `RemoveViewportWidgetContent` before dropping the last reference to an added widget.

**Build.cs modules.** A game module using UMG and Slate typically declares:

```csharp
PublicDependencyModuleNames.AddRange(new[] { "Core", "CoreUObject", "Engine", "InputCore" });
PrivateDependencyModuleNames.AddRange(new[] { "UMG", "Slate", "SlateCore" });
```

Add `"CommonUI"` and `"CommonInput"` if you use Common UI in C++; use `"ModelViewViewModel"` for ViewModel classes. See [Build Rules, Modules & Debugging](doc:cpp/build-debugging).

## Common UI overview

Common UI targets complex, multi-layered interfaces and cross-platform input; skip it for a single-layer PC-only HUD.

- **Setup:** enable the plugin, set **Game Viewport Client Class** to `CommonGameViewportClient` under **Project Settings → Engine → General Settings**, and create Input Action Data Tables (`CommonInputActionDataBase`) for platform glyphs and navigation actions.
- **Activatable widgets:** `UCommonActivatableWidget` widgets activate/deactivate and become input-routing nodes. Only active widgets count; the topmost painted tree receives input and forwards it to children or bound actions. `UCommonUserWidget` and `UCommonButtonBase` are not activatable nodes unless they affect routing.
- **Input Configs:** `FUIInputConfig` sets `InputMode` (`Menu`, `Game`, `All`), mouse capture, cursor visibility, and move/look suppression; override `GetDesiredInputConfig`. A synthetic analog cursor handles gamepad navigation.
- **5.9 beta:** activatable widgets add/remove Enhanced Input input-mode tags as they activate; editor keybinding pass-through is configurable; Player Controllers can keep receiving input in menu mode; console commands manage input type locks; Blueprints can read focus reasons; and an optional gamepad input thread is off by default.

:::warning Common UI and Widget Components
Common UI relies on cursor focus, activation order, and paint layers, and does not work with widgets placed in the world through Widget Components. Use it for 2D viewport UI, not in-world widgets.
:::

Common UI also does not support simultaneous mouse navigation and gamepad-style keyboard navigation; players toggle between input methods instead. The 5.9 input routing workflow is covered in detail on [UMG ViewModel & In-World Widgets in 5.9](doc:audio-ui/viewmodel-commonui).

## Performance and accessibility

- Avoid **Tick** and **OnPaint** logic; use event-driven updates and dispatchers. Raw property bindings poll every frame — prefer events or View Bindings.
- Remove unused widgets: every child loads and constructs even when hidden. Split large screens and async-load rarely used panels.
- Use Canvas Panels sparingly, Spacers instead of Size Boxes, and avoid nesting Scale Boxes and Size Boxes.
- Use Invalidation Boxes for static groups, mark dynamic elements volatile, and add Retainer Boxes only when draw-call savings outweigh memory cost.
- For accessibility, set each interactive widget's **Accessible Behavior**, **Accessible Text**, and summary text, configure **Can Children Be Accessible** on containers, support keyboard focus navigation, and avoid color-only state cues.
- Debug with **Widget Reflector**, `stat slate`, Unreal Slate Insights, and the experimental 5.9 **WidgetFinder**.

## Where to go next

- [UMG ViewModel & In-World Widgets in 5.9](doc:audio-ui/viewmodel-commonui) — MVVM bindings, in-world widget compositing, and the 5.9 Common UI input routing beta.
- [Hands-On: Build a HUD with UMG & Blueprints](doc:blueprints/hands-on-hud) — extended HUD tutorial.
- [Enhanced Input in 5.9](doc:gameplay/enhanced-input) — input actions and mapping contexts for UI and gameplay.
- [UMG GUI Mastery: Slots, Anchors, BindWidget & Input Modes](doc:audio-ui/umg-gui-mastery) — practical C++ guide to Slots, Anchors, DPI scaling, Input Modes, and fixing unclickable widgets.
