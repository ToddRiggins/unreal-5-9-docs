# USpacer — Unreal Engine 5.9 Class Reference

> Ultra-lightweight invisible widget that inserts fixed or flexible empty space between siblings in box layouts.

- **Module:** `UMG` (`PublicDependencyModuleNames.Add("UMG");`)
- **Include:** `#include "Components/Spacer.h"`
- **Category:** UMG Layout, Lists & Input Widgets
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/USpacer/

## Overview

USpacer renders nothing and takes zero draw calls—its sole job is occupying layout space inside a `UVerticalBox` or `UHorizontalBox`. Give it a fixed `Size` (like `0 × 16`) for clean vertical breathing room between HUD sections, or set its slot size rule to `Fill` to push a right-aligned value all the way to the opposite edge of a row (just like CSS flexbox `justify-content: space-between`).

**When to use:** Use USpacer inside UVerticalBox and UHorizontalBox layouts to create clean gaps or push left/right labels to opposite edges without nesting extra Canvas Panels.

## Key Properties

- `Size` (`FVector2D`): Fixed X/Y space reserved by the spacer when its parent slot uses Auto sizing.

## Core Functions

### SetSize

```cpp
void SetSize(FVector2D InSize)
```

Sets the fixed width and height of the invisible spacer in Slate units.

- `InSize`: Desired X/Y dimensions of the empty gap.

**Blueprint node:** Set Size

**Gotcha:** In a UVerticalBox, only the Y value matters for Auto spacing; in a UHorizontalBox, only X matters—unless you set the slot to Fill, which ignores Size and eats remaining space.

```cpp
SectionSpacer->SetSize(FVector2D(0.f, 20.f));
```

### SetVisibility

```cpp
virtual void SetVisibility(ESlateVisibility InVisibility)
```

Shows or collapses the spacer; Collapsed removes its reserved space completely.

- `InVisibility`: Collapsed removes the gap; Hidden keeps the gap; SelfHitTestInvisible is normal.

**Blueprint node:** Set Visibility

**Gotcha:** Always keep Spacers set to HitTestInvisible or SelfHitTestInvisible (never Visible) so they never accidentally block mouse clicks.

```cpp
BonusSpacer->SetVisibility(bShowBonus ? ESlateVisibility::HitTestInvisible : ESlateVisibility::Collapsed);
```

### GetDesiredSize

```cpp
FVector2D GetDesiredSize() const
```

Returns the computed layout size of the spacer after the current Slate layout pass.

**Blueprint node:** Get Desired Size

**Gotcha:** Desired size is only valid after Slate has run at least one layout pre-pass (not immediately inside NativeConstruct).

```cpp
const FVector2D CurrentGap = SectionSpacer->GetDesiredSize();
```
