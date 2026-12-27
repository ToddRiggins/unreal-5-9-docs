# AHUD — Unreal Engine 5.9 Class Reference

> Per-player client-side Actor owned by APlayerController for immediate-mode canvas drawing, RTS selection boxes, and coordinating UMG widgets.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "GameFramework/HUD.h"`
- **Category:** UI & HUD
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/AHUD/

## Overview

AHUD is spawned automatically on each local client by AGameModeBase::HUDClass and owned by APlayerController. While modern Unreal games draw most UI with UMG (UUserWidget), AHUD is still great as a central HUD manager (holding references to your main UUserWidget screens) and for ultra-fast immediate-mode 2D drawing like RTS marquee selection boxes, crosshairs, or custom debug overlays.

**When to use:** Use AHUD as the coordinator that creates and switches your UUserWidget layouts, or when you need fast immediate-mode 2D canvas drawing (crosshairs, RTS box selection, debug telemetry). Build interactive menus and HUD layouts in UUserWidget.

## Key Properties

- `PlayerOwner` (`TObjectPtr<APlayerController>`): The local APlayerController that owns this HUD actor.
- `Canvas` (`TObjectPtr<UCanvas>`): Valid only during DrawHUD(); provides 2D drawing primitives and viewport dimensions.
- `bShowHUD` (`uint8`): Master visibility toggle (can be toggled with the ShowHUD console command).

## Key Lifecycle Events

- `BeginPlay()`: Great place to instantiate and add your root UUserWidget HUD overlay.
- `DrawHUD()`: Called every frame on the client when bShowHUD is true. Call DrawText/DrawRect/DrawLine only inside DrawHUD().

## Core Functions

### DrawHUD

```cpp
virtual void DrawHUD() override
```

Per-frame client canvas callback where you draw immediate-mode 2D shapes, lines, textures, or RTS selection rectangles.

**Blueprint node:** Event Receive Draw HUD

**Gotcha:** Always call Super::DrawHUD() first so the engine's built-in debug displays and hit boxes continue working.

```cpp
void AMyGameHUD::DrawHUD()
{
    Super::DrawHUD();
    if (!Canvas) return;

    const float CX = Canvas->ClipX * 0.5f;
    const float CY = Canvas->ClipY * 0.5f;
    DrawLine(CX - 8.f, CY, CX + 8.f, CY, FLinearColor::White, 2.f);
    DrawLine(CX, CY - 8.f, CX, CY + 8.f, FLinearColor::White, 2.f);
}
```

### DrawRect / DrawText

```cpp
void DrawText(const FString& Text, FLinearColor TextColor, float ScreenX, float ScreenY, UFont* Font = nullptr, float Scale = 1.f, bool bScalePosition = false)
```

Draws a colored rectangle or text string directly onto the HUD canvas during DrawHUD().

- `Text`: String to render.
- `TextColor`: RGBA color of the text.
- `ScreenX / ScreenY`: Top-left pixel coordinates in viewport space.
- `Font`: Optional UFont* (nullptr uses the engine default font).
- `Scale`: Text scale multiplier.

**Blueprint node:** Draw Text / Draw Rect

**Gotcha:** Only call DrawText/DrawRect inside DrawHUD() — Canvas is nullptr outside that frame callback.

```cpp
if (APawn* Pawn = GetOwningPawn())
{
    const float Speed = Pawn->GetVelocity().Size();
    DrawText(FString::Printf(TEXT("Speed: %.0f cm/s"), Speed), FLinearColor::Yellow, 24.f, 24.f, nullptr, 1.3f);
}
```

### Project

```cpp
FVector Project(FVector Location, bool bClampToZeroPlane = true) const
```

Projects a 3D world-space location into 2D screen pixel coordinates (X, Y) plus depth (Z > 0 means in front of camera).

- `Location`: World-space position to project.
- `bClampToZeroPlane`: Clamps points behind the camera when true.

**Blueprint node:** Project

**Gotcha:** Only valid inside DrawHUD() because it reads Canvas. Outside DrawHUD(), use APlayerController::ProjectWorldLocationToScreen().

```cpp
const FVector ScreenPos = Project(TargetActor->GetActorLocation() + FVector(0, 0, 110.f));
if (ScreenPos.Z > 0.f)
{
    DrawText(TargetActor->GetName(), FLinearColor::White, ScreenPos.X, ScreenPos.Y);
}
```

### GetActorsInSelectionRectangle

```cpp
template <typename ClassFilter> bool GetActorsInSelectionRectangle(const FVector2D& FirstPoint, const FVector2D& SecondPoint, TArray<ClassFilter*>& OutActors, bool bIncludeNonCollidingComponents = true, bool bActorMustBeFullyEnclosed = false)
```

Finds all actors of a given class whose screen-projected bounds fall inside a 2D drag rectangle — built specifically for RTS unit selection.

- `FirstPoint / SecondPoint`: Opposite corners of the mouse drag box in viewport pixels.
- `OutActors`: Populated with matching actors inside the box.
- `bIncludeNonCollidingComponents`: Include visual-only components in bounds checks.
- `bActorMustBeFullyEnclosed`: If false, overlapping the box edge counts as selected.

**Blueprint node:** Get Actors in Selection Rectangle

**Gotcha:** Call this inside DrawHUD() when the player releases the marquee drag, then forward the resulting array to your PlayerController.

```cpp
TArray<AMyUnitCharacter*> SelectedUnits;
GetActorsInSelectionRectangle<AMyUnitCharacter>(DragStart, DragCurrent, SelectedUnits, false, false);
```
