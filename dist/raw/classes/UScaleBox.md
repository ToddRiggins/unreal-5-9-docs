# UScaleBox — Unreal Engine 5.9 Class Reference

> A UMG container that scales its single child to fit, fill, or match a user scale.

- **Module:** `UMG` (`PublicDependencyModuleNames.Add("UMG");`)
- **Include:** `#include "Components/ScaleBox.h"`
- **Category:** Learning Path Essentials
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UScaleBox/

## Overview

UScaleBox scales one child widget according to a stretch rule, such as scaling to fit or scaling to fill. It is useful for icons, logos, and panels that must keep their proportions across resolutions.

**When to use:** Use UScaleBox when a widget should grow or shrink uniformly instead of being stretched by its parent slot.

## Core Functions

### SetStretch

```cpp
void SetStretch(EStretch::Type InStretch)
```

Sets how the child is scaled, for example to fit or to fill.

- `InStretch`: Stretch rule to apply.

**Blueprint node:** Set Stretch

**Gotcha:** Scale to fill can crop the child. Use scale to fit when the whole child must remain visible.

```cpp
LogoScaleBox->SetStretch(EStretch::ScaleToFit);
```

### SetStretchDirection

```cpp
void SetStretchDirection(EStretchDirection::Type InStretchDirection)
```

Limits scaling to both directions, only up, or only down.

- `InStretchDirection`: Allowed scaling direction.

**Blueprint node:** Set Stretch Direction

**Gotcha:** Down-only prevents a small icon from being enlarged and looking blurry.

```cpp
PortraitScaleBox->SetStretchDirection(EStretchDirection::DownOnly);
```

### SetUserSpecifiedScale

```cpp
void SetUserSpecifiedScale(float InUserSpecifiedScale)
```

Sets the scale used when the stretch rule is user specified.

- `InUserSpecifiedScale`: Uniform scale factor.

**Blueprint node:** Set User Specified Scale

**Gotcha:** This value is ignored unless the stretch rule is User Specified.

```cpp
CalloutScaleBox->SetStretch(EStretch::UserSpecified);
CalloutScaleBox->SetUserSpecifiedScale(1.25f);
```

### SetIgnoreInheritedScale

```cpp
void SetIgnoreInheritedScale(bool bInIgnoreInheritedScale)
```

Controls whether the scale box ignores scale applied by parent widgets.

- `bInIgnoreInheritedScale`: True to ignore inherited scale.

**Blueprint node:** Set Ignore Inherited Scale

**Gotcha:** Ignoring inherited scale can make the child disagree with DPI scaling from parents.

```cpp
ReticleScaleBox->SetIgnoreInheritedScale(true);
```
