# UWidget — Unreal Engine 5.9 Class Reference

> Common base class for every UMG UI element, controlling visibility, opacity, enabled state, layout transforms, and focus.

- **Module:** `UMG` (`PublicDependencyModuleNames.Add("UMG");`)
- **Include:** `#include "Components/Widget.h"`
- **Category:** UI & HUD
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UWidget/

## Overview

UWidget wraps a low-level Slate SWidget in a Blueprint- and Designer-friendly UObject. Every button, label, image, panel, and UserWidget inherits from UWidget, so learning its visibility, transform, and focus methods lets you manipulate any piece of your UI uniformly.

**When to use:** Use UWidget pointers when writing generic UI helpers (such as toggling visibility, fading opacity, or disabling a group of controls) without caring whether the target is a button, text block, or panel.

## Key Properties

- `Slot` (`TObjectPtr<UPanelSlot>`): Layout slot inside the parent panel (e.g. UCanvasPanelSlot, UHorizontalBoxSlot) controlling anchors, alignment, and padding.
- `RenderOpacity` (`float`): Alpha multiplier from 0.0 (transparent) to 1.0 (opaque) applied to this widget and its children.
- `bIsEnabled` (`bool`): When false, disables interaction and renders the widget in its disabled visual state.

## Key Lifecycle Events

- `RebuildWidget()`: Creates the underlying Slate TSharedRef<SWidget> when the widget is constructed.
- `SynchronizeProperties()`: Pushes UPROPERTY values from the UWidget down to the live Slate widget (runs in both editor preview and runtime).

## Core Functions

### SetVisibility / GetVisibility

```cpp
virtual void SetVisibility(ESlateVisibility InVisibility)
```

Controls whether the widget renders, occupies layout space, and intercepts mouse/touch hit tests.

- `InVisibility`: Visible, Collapsed (hidden + takes no layout space), Hidden (invisible + keeps layout space), HitTestInvisible, or SelfHitTestInvisible.

**Blueprint node:** Set Visibility / Get Visibility

**Gotcha:** Prefer SelfHitTestInvisible on HUD containers and decorative overlays so they do not accidentally block mouse clicks meant for the 3D world or buttons underneath.

```cpp
void UMyHudWidget::SetBossBarVisible(bool bShow)
{
    if (BossBarContainer)
    {
        BossBarContainer->SetVisibility(bShow ? ESlateVisibility::SelfHitTestInvisible : ESlateVisibility::Collapsed);
    }
}
```

### SetIsEnabled

```cpp
virtual void SetIsEnabled(bool bInIsEnabled)
```

Enables or disables user interaction with this widget and its descendants.

- `bInIsEnabled`: True to allow clicks/focus; false to grey out and ignore input.

**Blueprint node:** Set Is Enabled

**Gotcha:** Disabling a parent panel disables all child buttons inside it without altering each child's own saved flag.

```cpp
if (CraftButton)
{
    CraftButton->SetIsEnabled(PlayerInventory->HasRequiredIngredients(SelectedRecipe));
}
```

### SetRenderOpacity

```cpp
void SetRenderOpacity(float InOpacity)
```

Sets the visual transparency of the widget and all children without changing layout or hit-test visibility.

- `InOpacity`: Opacity value clamped between 0.0 and 1.0.

**Blueprint node:** Set Render Opacity

**Gotcha:** A widget with RenderOpacity == 0.0 still blocks mouse clicks if its Visibility is Visible — pair with Collapsed or HitTestInvisible when hiding.

```cpp
HitMarkerAlpha = FMath::FInterpTo(HitMarkerAlpha, 0.f, DeltaTime, 10.f);
HitMarkerImage->SetRenderOpacity(HitMarkerAlpha);
if (HitMarkerAlpha <= 0.01f)
{
    HitMarkerImage->SetVisibility(ESlateVisibility::Collapsed);
}
```

### SetRenderTranslation

```cpp
void SetRenderTranslation(FVector2D Translation)
```

Applies a GPU-friendly 2D pixel offset to the widget after layout, ideal for smooth sliding animations or screen-space markers.

- `Translation`: X/Y offset in Slate units (pixels at 1.0 DPI scale).

**Blueprint node:** Set Render Translation

**Gotcha:** Render transforms do not trigger expensive Slate layout recalculations, making them much faster than moving UCanvasPanelSlot positions every frame.

```cpp
const float ShakeX = FMath::Sin(Elapsed * 45.f) * 8.f * (1.f - Elapsed / 0.3f);
ErrorBanner->SetRenderTranslation(FVector2D(ShakeX, 0.f));
```

### SetFocus

```cpp
void SetFocus()
```

Moves keyboard and gamepad UI navigation focus to this widget.

**Blueprint node:** Set Focus

**Gotcha:** Call SetFocus() after the widget is added to the viewport and visible; focusing a Collapsed or non-focusable widget silently fails.

```cpp
void UMyPauseMenu::NativeConstruct()
{
    Super::NativeConstruct();
    if (ResumeButton)
    {
        ResumeButton->SetFocus();
    }
}
```
