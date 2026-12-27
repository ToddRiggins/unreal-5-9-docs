# UOverlay — Unreal Engine 5.9 Class Reference

> Z-stacked layout container that layers multiple child widgets directly on top of one another—essential for icon badges, cooldown sweeps, and framed cards.

- **Module:** `UMG` (`PublicDependencyModuleNames.Add("UMG");`)
- **Include:** `#include "Components/Overlay.h"`
- **Category:** UMG Layout, Lists & Input Widgets
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UOverlay/

## Overview

UOverlay stacks all of its children in the exact same rectangular space, drawing later children on top of earlier ones. Unlike UCanvasPanel (which uses manual pixel anchors), UOverlay sizes cleanly to its content and aligns each layer via UOverlaySlot—perfect for layering a rarity glow, item icon, cooldown radial sweep, and stack-count badge.

**When to use:** Use UOverlay whenever widgets need to overlap cleanly (item icons + stack numbers, portraits + frames, HUD modals over dimmed backdrops).

## Core Functions

### AddChildToOverlay

```cpp
UOverlaySlot* AddChildToOverlay(UWidget* Content)
```

Layers a new widget on top of existing children and returns its UOverlaySlot for alignment and padding.

- `Content`: Widget to stack on top.

**Blueprint node:** Add Child to Overlay

**Gotcha:** Set HAlign_Fill and VAlign_Fill on background/glow layers, and HAlign_Right + VAlign_Bottom on corner badges like ammo or stack counts.

```cpp
if (UOverlaySlot* BadgeSlot = IconOverlay->AddChildToOverlay(UnreadBadgeWidget))
{
    BadgeSlot->SetHorizontalAlignment(HAlign_Right);
    BadgeSlot->SetVerticalAlignment(VAlign_Top);
    BadgeSlot->SetPadding(FMargin(0.f, 4.f, 4.f, 0.f));
}
```

### RemoveChild

```cpp
bool RemoveChild(UWidget* Content)
```

Removes a specific layered child widget from the overlay.

- `Content`: Child widget pointer to remove.

**Blueprint node:** Remove Child

**Gotcha:** Returns false if the widget is not a direct child of this overlay.

```cpp
if (ActiveModal)
{
    RootOverlay->RemoveChild(ActiveModal);
    ActiveModal = nullptr;
}
```

### ClearChildren

```cpp
virtual void ClearChildren()
```

Removes every layered child from the overlay.

**Blueprint node:** Clear Children

**Gotcha:** Set decorative overlays to ESlateVisibility::SelfHitTestInvisible so they don't accidentally swallow mouse clicks meant for widgets underneath.

```cpp
ToastOverlay->ClearChildren();
```

### HasAnyChildren

```cpp
bool HasAnyChildren() const
```

Returns true if at least one child widget is currently stacked inside the overlay.

**Blueprint node:** Has Any Children

**Gotcha:** Fast check to decide whether an input-blocking modal backdrop should stay visible.

```cpp
ModalBackdrop->SetVisibility(ModalOverlay->HasAnyChildren() ? ESlateVisibility::Visible : ESlateVisibility::Collapsed);
```
