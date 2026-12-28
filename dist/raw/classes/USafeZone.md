# USafeZone — Unreal Engine 5.9 Class Reference

> A UMG container that pads its content away from screen edges that are cut off by TV overscan, notches, or rounded corners.

- **Module:** `UMG` (`PublicDependencyModuleNames.Add("UMG");`)
- **Include:** `#include "Components/SafeZone.h"`
- **Category:** Learning Path Essentials
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/USafeZone/

## Overview

USafeZone wraps one child and insets it so important UI stays inside the platform safe area. It is especially useful for console and mobile HUDs, where the edges of the display may be hidden. You can choose which sides are padded.

**When to use:** Use USafeZone around HUD and menu roots when the game ships on TV, console, or mobile devices with unsafe screen edges.

## Core Functions

### SetSidesToPad

```cpp
void SetSidesToPad(bool InPadLeft, bool InPadRight, bool InPadTop, bool InPadBottom)
```

Chooses which sides of the safe zone apply padding.

- `InPadLeft`: Pad the left side.
- `InPadRight`: Pad the right side.
- `InPadTop`: Pad the top side.
- `InPadBottom`: Pad the bottom side.

**Blueprint node:** Set Sides to Pad

**Gotcha:** Disabling a side lets decorative backgrounds bleed to the edge while text stays safe only if that content is inside the safe zone.

```cpp
HUDSafeZone->SetSidesToPad(true, true, true, true);
```

### SetPadLeft

```cpp
void SetPadLeft(bool InPadLeft)
```

Enables or disables left-side safe-zone padding.

- `InPadLeft`: Whether to pad the left side.

**Blueprint node:** Set Pad Left

**Gotcha:** Changing one side does not change the others.

```cpp
HUDSafeZone->SetPadLeft(false);
```

### SetPadRight

```cpp
void SetPadRight(bool InPadRight)
```

Enables or disables right-side safe-zone padding.

- `InPadRight`: Whether to pad the right side.

**Blueprint node:** Set Pad Right

**Gotcha:** Test on the target device; desktop windows often report no safe-zone inset.

```cpp
HUDSafeZone->SetPadRight(true);
```

### SetPadBottom

```cpp
void SetPadBottom(bool InPadBottom)
```

Enables or disables bottom-side safe-zone padding.

- `InPadBottom`: Whether to pad the bottom side.

**Blueprint node:** Set Pad Bottom

**Gotcha:** Bottom padding matters on phones with a home indicator.

```cpp
HUDSafeZone->SetPadBottom(true);
```
