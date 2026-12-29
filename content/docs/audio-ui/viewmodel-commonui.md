---
title: "UMG ViewModel & In-World Widgets in 5.9"
description: "Use UMG Viewmodel (MVVM) bindings, 5.9 in-world widget compositing with depth and velocity, and the Common UI input routing beta in Unreal Engine 5.9."
section: audio-ui
order: 4
level: Intermediate
tags: [umg, mvvm, viewmodel, common-ui, in-world-widgets, enhanced-input, 5-9]
updated: "2026-12-28"
badge: "5.9"
official:
  - title: "UMG Viewmodel for Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/umg-viewmodel-for-unreal-engine?application_version=5.9"
  - title: "Unreal Engine 5.9 Release Notes"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-engine-5-9-release-notes?application_version=5.9"
  - title: "Overview of Advanced Multiplatform User Interfaces With Common UI for Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/overview-of-advanced-multiplatform-user-interfaces-with-common-ui-for-unreal-engine?application_version=5.9"
  - title: "CommonUI Input Technical Guide for Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/commonui-input-technical-guide-for-unreal-engine?application_version=5.9"
---

Unreal's **UMG Viewmodel** plugin brings a Model-View-Viewmodel (MVVM) workflow to UI. A **Viewmodel** is a `UObject` that exposes the data your interface needs; widgets **bind** to it and receive updates only when values change, letting designers change layout without touching gameplay code. This page covers Viewmodels, bindings, conversion functions, 5.9 in-world widgets, and the Common UI input routing beta. For the editor and Slate basics, see [UMG, Slate & Common UI](doc:audio-ui/umg-slate).

## How MVVM works

Instead of binding a health bar's Percent to a character getter that polls every frame, a Viewmodel holds `CurrentHealth` and `MaxHealth`, marks them as field notifications, and broadcasts when they change. Bound widgets update only then — event-driven UI without hand-written plumbing. Viewmodels also act as the manifest of variables and derived functions the UI needs and the channel between UI and application. Enable **Edit → Plugins → UMG Viewmodel**; in C++, add `"ModelViewViewModel"` to your module dependencies.

## Create a Viewmodel

### The C++ way

**`VMCharacterHealth.h`**

```cpp
// VMCharacterHealth.h
#pragma once
#include "CoreMinimal.h"
#include "MVVMViewModelBase.h"
#include "VMCharacterHealth.generated.h"

UCLASS(BlueprintType)
class MYGAME_API UVMCharacterHealth : public UMVVMViewModelBase
{
    GENERATED_BODY()
private:
    UPROPERTY(BlueprintReadWrite, FieldNotify, Setter, Getter, meta = (AllowPrivateAccess))
    int32 CurrentHealth = 100;

    UPROPERTY(BlueprintReadWrite, FieldNotify, Setter, Getter, meta = (AllowPrivateAccess))
    int32 MaxHealth = 100;

public:
    void SetCurrentHealth(int32 NewHealth);
    int32 GetCurrentHealth() const { return CurrentHealth; }
    void SetMaxHealth(int32 NewMaxHealth);
    int32 GetMaxHealth() const { return MaxHealth; }

    UFUNCTION(BlueprintPure, FieldNotify)
    float GetHealthPercent() const;
};
```

**`VMCharacterHealth.cpp`**

```cpp
// VMCharacterHealth.cpp
#include "VMCharacterHealth.h"

void UVMCharacterHealth::SetCurrentHealth(int32 NewHealth)
{
    if (UE_MVVM_SET_PROPERTY_VALUE(CurrentHealth, NewHealth))
    {
        UE_MVVM_BROADCAST_FIELD_VALUE_CHANGED(GetHealthPercent);
    }
}

void UVMCharacterHealth::SetMaxHealth(int32 NewMaxHealth)
{
    if (UE_MVVM_SET_PROPERTY_VALUE(MaxHealth, NewMaxHealth))
    {
        UE_MVVM_BROADCAST_FIELD_VALUE_CHANGED(GetHealthPercent);
    }
}

float UVMCharacterHealth::GetHealthPercent() const
{
    return MaxHealth != 0 ? static_cast<float>(CurrentHealth) / static_cast<float>(MaxHealth) : 0.0f;
}
```
`FieldNotify` exposes a property to the notification system. `Setter`/`Getter` use `SetMember`/`GetMember` accessors (or a custom name via `Setter="Name"`). Keep properties protected/private, make custom getters `const`, and do not mark custom setters/getters as `UFUNCTION` — the property already supplies Blueprint nodes. C++ must call `UE_MVVM_SET_PROPERTY_VALUE` or `UE_MVVM_BROADCAST_FIELD_VALUE_CHANGED` explicitly.

### The Blueprint way

:::steps
1. Create a Blueprint class deriving from **MVVMViewModelBase** (listed as **MVVM Base Viewmodel**).
2. Add variables such as `CurrentHealth` and `MaxHealth`.
3. Click the **bell icon** beside each variable to mark it **FieldNotify**. Its set node becomes **Set With Broadcast**.
4. Optionally add derived getter functions: a FieldNotify function must be pure, const, take no inputs, and return one value.
5. To trigger other notifications from a variable, select the FieldNotify variable, open the dropdown beside **Field Notify**, and check the fields/functions it should trigger (for example `CurrentHealth` triggering `GetHealthPercent`).
6. Add Setter functions so gameplay updates notify derived values correctly.
:::

Properties without `FieldNotify` can only use **One Time** bindings. Use a `UFUNCTION(BlueprintPure, FieldNotify)` function for derived values such as percentages or formatted text, and notify it when its inputs change.

## Add a Viewmodel to a widget

In the Designer, open **Window → Viewmodels**, click **+ Viewmodel**, choose the class, and click **Select**. Choose a **Creation Type**:

| Creation Type | Behavior |
| --- | --- |
| **Create Instance** | Each widget instance creates its own Viewmodel; copies have independent state. |
| **Manual** | Starts null. Create an instance in code or on the **Create Widget** node and assign it — use this to share one Viewmodel across widgets. |
| **Global Viewmodel Collection** | Uses the MVVM Game Subsystem list. Add an instance via **Get MVVM Game Subsystem → Get Viewmodel Collection → Add Viewmodel Instance**. The **Global Viewmodel Identifier** must match the Context Name, which should be the Viewmodel class name (for example `VM_GraphicsOptions`). |
| **Property Path** | Resolves a member/function chain relative to the widget, such as `GetPlayerController.Vehicle.ViewModel`. Do not include `Self`; pure Blueprint functions can shorten paths. |

Creation happens between **PreConstruct** and **Construct**, and bindings execute once in that window. You can assign a Viewmodel after `Initialize` in C++ or during `Initialize` in Blueprint; a new instance is created only if one is not already set. Populate global collections in the Game Instance. In C++, `UMVVMBlueprintLibrary::SetViewModelByClass(UserWidget, ViewModel)` assigns by class, and `UMVVMView::SetViewModel(ViewModelName, ViewModel)` assigns by name.

After assignment, access the Viewmodel in Blueprint under **Variables → Viewmodel**. **Arrays** are not directly exposed: create FieldNotify functions to add, remove, and get elements, and notify on add/remove/move — `ListView`, `TreeView`, and `TileView` require it.

```blueprint
{
  "id": "global-vm",
  "graph": "Event Graph",
  "gapX": 52,
  "rowGap": 60,
  "title": "In the Game Instance's Event Init, Construct Object from Class creates VM_GraphicsOptions, and Add Viewmodel Instance registers it in the MVVM Game Subsystem's global Viewmodel Collection under the context name VM_GraphicsOptions",
  "caption": "Global Viewmodel Collection setup, in the Game Instance: create the Viewmodel once, then register it with Add Viewmodel Instance. Its Context struct is split here into Context Class and Context Name, and Context Name must match the widget's Global Viewmodel Identifier. Every widget that uses that creation type then resolves the same instance, between PreConstruct and Construct.",
  "nodes": [
    {"id":"init","type":"event","title":"Event Init","col":0,"row":0,"outputs":["exec"]},
    {"id":"self","type":"variable","title":"Self","col":0,"row":0,"dy":40,"outputs":["object"]},
    {"id":"sub","type":"pure","title":"Get MVVM Game Subsystem","col":0,"row":0,"dy":60,"outputs":["object:Return Value"]},
    {"id":"co","type":"function","title":"Construct Object from Class","col":1,"row":0,"inputs":["exec","class:Class=VM_GraphicsOptions","object:Outer"],"outputs":["exec","object:Return Value"]},
    {"id":"col","type":"pure","title":"Get Viewmodel Collection","subtitle":"Target is MVVM Game Subsystem","col":1,"row":0,"dy":60,"inputs":["object:Target"],"outputs":["object:Return Value"]},
    {"id":"add","type":"function","title":"Add Viewmodel Instance","subtitle":"Target is MVVM View Model Collection Object","col":2,"row":0,"inputs":["exec","object:Target","class:Context Context Class=VM_GraphicsOptions","name:Context Context Name=VM_GraphicsOptions","object:View Model"],"outputs":["exec","bool:Return Value"]}
  ],
  "links": ["init -> co","self.out -> co.outer","co -> add","sub.returnvalue -> col.target","col.returnvalue -> add.target","co.returnvalue -> add.viewmodel"],
  "comments": [
    {"title":"GI_MyGame · register a global Viewmodel once","nodes":["init","self","sub","co","col","add"],"color":"#3d86c6"}
  ]
}
```

## View Bindings and conversion functions

Create bindings by dragging a FieldNotify variable or function from the Viewmodels window onto a property's **Bind** dropdown, or by selecting a widget, clicking **Bind** beside a property (such as a Progress Bar's **Percent**), and choosing a Viewmodel member. For full control, use **Window → View Binding**, click **+ Add Widget**, and add one entry per bound property: target widget/property, Viewmodel member, **Bind Direction**, update type, an **Enabled** toggle (disabled bindings are not compiled or available at runtime), and optional conversion functions.

| Bind Direction | Flow |
| --- | --- |
| **One Time to Widget** | Applies Viewmodel → widget once. |
| **One Way to Widget** | Viewmodel changes push to the widget; requires FieldNotify. |
| **One Way to Viewmodel** | Widget changes (user input) write back to the Viewmodel. |
| **Two Way** | Applies both directions. |

Bindings run once between PreConstruct and Construct; when a Viewmodel value changes, every binding using that Viewmodel executes. Disable the legacy system with **Project Settings → Editor → Widget Designer (Team) → Property Binding Rule = Prevent**, and optionally disable Details-panel binding creation under **Plugins → Model View Viewmodel → Allow Binding from Detail View** so the View Binding window is the only authoring path.

**Conversion functions** translate Viewmodel data into another type, such as an integer percentage into text. They appear below Viewmodels in the Viewmodel property dropdown; selecting one reveals argument fields whose link buttons bind to Viewmodel values. A conversion function must be Blueprint-visible, not an event/network/deprecated/editor-only function, take one input, and return one value. Global functions must be static; functions on a `UserWidget` must be pure and const.

## 5.9: Viewmodels and in-world widgets

The 5.9 release notes group these under **UMG View Models and In-World Widgets (Experimental)**. Expect experimental APIs to change.

- **Inherited viewmodels:** Viewmodels declared on a parent widget class are available to child Widget Blueprints. A binding is written once in the parent and inherited rather than repeated down the hierarchy.
- **Shared Viewmodel context:** Unrelated widgets can share a single Viewmodel context, complementing Manual assignment and the Global Viewmodel Collection.
- **BindWidget toggles:** `BindWidget` and `BindWidgetOptional` can be toggled directly on Blueprint widget variables.
- **In-world widget compositing:** Widget components output depth and velocity and separate world size, render resolution, and layout size, so a widget rendered in the scene composites with the frame instead of sitting flat on top of it.

In-world widgets are `UWidgetComponent` instances. The 5.9 properties decouple three previously coupled sizes:

| Property | Role |
| --- | --- |
| **DrawSize** | Displayed quad size in world units (cm); physics and hit-testing use this size. |
| **RenderTargetPixelsPerCentimeter** | Default `1.0` (min `0.01`). Render target resolution = `DrawSize * RenderTargetPixelsPerCentimeter`. Above 1 sharpens small quads without enlarging them; below 1 reduces GPU/memory cost for distant or low-detail widgets. |
| **SlateLayoutScale** | Default `1.0` (min `0.01`). Slate lays out the widget in a logical canvas of `DrawSize * SlateLayoutScale`; world quad and render target are unaffected. |
| **Output Depth And Velocity** | For **Transparent** blend-mode widgets. Writes depth and velocity so TSR/TAA reproject the quad sharply while the camera moves. |

```cpp
UWidgetComponent* WidgetComp = /* created or owned component */;
WidgetComp->SetDrawSize(FVector2D(200.0f, 60.0f));       // world-space quad size
WidgetComp->SetRenderTargetPixelsPerCentimeter(4.0f);    // sharper render target
WidgetComp->SetSlateLayoutScale(4.0f);                   // matching logical canvas
WidgetComp->SetOutputDepthAndVelocity(true);             // Transparent blend mode only
```

Raise `RenderTargetPixelsPerCentimeter` and `SlateLayoutScale` together so the widget has matching render resolution and layout room while the world quad stays at `DrawSize`. Depth/velocity output works best when the widget fills its quad: velocity is stamped over the whole quad, so large transparent margins can let the background ghost through. Disable `TickWhenOffscreen` for distant widgets where possible.

:::warning Common UI and in-world widgets do not mix
Common UI relies on cursor focus, activation order, and paint order, and does not work with widgets placed through Widget Components. Use it for 2D viewport UI, not in-world widgets.
:::

## Common UI input routing in 5.9 (Beta)

The 5.9 release notes label **Common UI and Input Routing** Beta. The base model is unchanged: activatable widgets (`UCommonActivatableWidget`) route input to the topmost painted active tree, and a synthetic cursor drives gamepad focus. The new capabilities tie that routing to Enhanced Input and diagnostics:

| 5.9 change | What it does |
| --- | --- |
| **Enhanced Input modes from activatable widgets** | As activatable widgets activate and deactivate, they add/remove Enhanced Input input-mode tags via `InputModeTagsToAdd` / `InputModeTagsToRemove` (with Enhanced Input support enabled). Input routing follows UI state instead of being managed alongside it. |
| **Editor keybind pass-through** | Projects choose which editor keybindings pass through during play (`EditorPassthroughCommands`; `bPassthroughStopPlaySession` controls the legacy stop-play behavior). |
| **Menu-mode input** | The Player Controller can keep receiving input while the game is in menu mode. The action router suppresses legacy input delegates without driving `APlayerController::SetInputMode`, so Enhanced Input keeps evaluating. |
| **Input type locks** | Console commands manage device locks: `CommonInput.ListInputTypeLocks`, `CommonInput.AddInputTypeLock <Reason> <MouseAndKeyboard&#124;Gamepad&#124;Touch>`, and `CommonInput.RemoveInputTypeLock <Reason>`. |
| **Focus diagnostics** | Blueprints can read why a widget received focus. Editor diagnostics expose reasons such as `AutoRestore`, `DesiredFocusTarget`, `LeafmostWidgetFallback`, `GameViewportFallback`, and `SelfSetFocusAccepted`, plus cvars (`CommonUI.Debug.TraceConfigChanges`, `CommonUI.Debug.TraceConfigOnScreen`, `CommonUI.DumpActivatableTree`, `CommonUI.DumpInputConfig`). |
| **Gamepad input thread** | An optional dedicated gamepad input thread is available and **off by default**. |

:::steps
1. Add input-mode tags to menu activatable widgets so opening a menu removes gameplay modes and closing restores them.
2. Configure **Editor Passthrough Commands** for editor shortcuts needed in PIE.
3. Override `GetDesiredInputConfig` on activatable widgets for `Menu`/`Game`/`All` modes, mouse capture, and cursor behavior; avoid mixing with manual `SetInputMode` calls.
4. Use `CommonInput.AddInputTypeLock` / `RemoveInputTypeLock` for debug or fixed-device sequences; inspect locks with `ListInputTypeLocks`.
5. When focus goes astray, check the focus redirect reason and verify `GetDesiredFocusTarget` and activation order.
:::

```blueprint
{
  "id": "push-widget",
  "graph": "Event Graph",
  "gapX": 56,
  "rowGap": 60,
  "title": "In a Common UI layout widget, the IA_Pause Enhanced Input event pushes WBP_PauseMenu onto the Menu Stack (a Common Activatable Widget Stack) with Push Widget; the pushed widget activates and applies its input config",
  "caption": "Open a menu by pushing an activatable widget class onto a Common Activatable Widget Stack, not with Add to Viewport. The stack creates (or reuses) the instance and activates it. Its Get Desired Input Config and input-mode tags then take over input routing. Deactivating the widget pops it and restores the widget below it.",
  "nodes": [
    {"id":"ia","type":"event","title":"EnhancedInputAction IA_Pause","icon":"input","col":0,"row":0,"outputs":["exec:Triggered","exec:Started","exec:Completed"]},
    {"id":"stack","type":"variable","title":"Menu Stack","col":0,"row":0,"dy":30,"outputs":["object"]},
    {"id":"push","type":"function","title":"Push Widget","subtitle":"Target is Common Activatable Widget Container Base","col":1,"row":0,"inputs":["exec","object:Target","class:Activatable Widget Class=WBP_PauseMenu"],"outputs":["exec","object:Return Value"]},
    {"id":"set","type":"set","col":2,"row":0,"inputs":["exec","object:Pause Menu"],"outputs":["exec","object"]}
  ],
  "links": ["ia.started -> push","stack.out -> push.target","push -> set","push.returnvalue -> set.pausemenu"],
  "comments": [
    {"title":"WBP_GameLayout · push the pause menu","nodes":["ia","stack","push","set"],"color":"#3d86c6"}
  ]
}
```

Common UI does not support simultaneous mouse and gamepad-style keyboard navigation.

## Workflow and limitations

Keep Viewmodels small and focused (`VM_Health`, `VM_Ammo`, `VM_GraphicsOptions`), create global instances in the Game Instance, assign actor-owned Viewmodels manually, and author bindings in the View Binding window. Nested Viewmodels help testing: a character Viewmodel can contain health and attributes Viewmodels while widgets bind only to the subset they need.

- **C++ notifies are manual.** Forgetting `UE_MVVM_SET_PROPERTY_VALUE` leaves widgets stale; custom setters/getters are not called from C++ and should not be `UFUNCTION`s.
- **Arrays require explicit add/remove/move notifications** for list views.
- **Reassigning a binding can break it.** If you bind through View Binding and later reassign the Viewmodel in Details, delete and recreate the binding.
- **Global identifier must match** the Context Name (Viewmodel class name).
- **Experimental and beta surface.** Viewmodels/in-world widgets are Experimental and Common UI input routing is Beta in 5.9; verify before shipping.
- **In-world cost.** Each widget component owns a render target and may tick offscreen; budget resolution and disable offscreen ticking where possible.

:::experimental 5.9 badges
The 5.9 release notes mark viewmodels and in-world widgets **Experimental** and Common UI input routing **Beta**. Treat APIs, property names, and settings as subject to change.
:::

## Where to go next

- [UMG, Slate & Common UI](doc:audio-ui/umg-slate) — Widget Blueprints, panels, invalidation, Slate C++, and Common UI basics.
- [Hands-On: Build a HUD with UMG & Blueprints](doc:blueprints/hands-on-hud) — build and bind a HUD end to end.
- [Enhanced Input in 5.9](doc:gameplay/enhanced-input) — input modes, mapping contexts, and input actions used by Common UI routing.
