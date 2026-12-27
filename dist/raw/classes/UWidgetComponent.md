# UWidgetComponent — Unreal Engine 5.9 Class Reference

> 3D scene component that renders any UUserWidget in world space (diegetic screens, VR terminals) or screen space (floating enemy health bars & interaction prompts).

- **Module:** `UMG` (`PublicDependencyModuleNames.Add("UMG");`)
- **Include:** `#include "Components/WidgetComponent.h"`
- **Category:** UMG Layout, Lists & Input Widgets
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UWidgetComponent/

## Overview

UWidgetComponent mounts a live UUserWidget onto an Actor in the 3D world. In EWidgetSpace::World mode, it renders the UI onto a 3D quad with lighting/depth (great for computer terminals, cockpit displays, and VR panels). In EWidgetSpace::Screen mode, it projects crisp, camera-facing 2D UI above an actor's head (floating health bars, nameplates, and loot prompts).

**When to use:** Use UWidgetComponent for floating enemy health bars, interact prompts, diegetic sci-fi screens, and VR/3D in-world UI.

## Key Properties

- `Space` (`EWidgetSpace`): World (3D quad in the scene) or Screen (crisp 2D billboard projected over the actor).
- `WidgetClass` (`TSubclassOf<UUserWidget>`): UUserWidget subclass instantiated automatically when the component initializes.
- `DrawSize` (`FIntPoint`): Render resolution in pixels for World-space widgets (e.g., 512x128).

## Key Lifecycle Events

- `InitWidget()`: Creates the UUserWidget instance if it hasn't been constructed yet.

## Core Functions

### GetUserWidgetObject

```cpp
UUserWidget* GetUserWidgetObject() const
```

Returns the live UUserWidget instance owned by this component so you can bind health, ammo, or terminal text.

**Blueprint node:** Get User Widget Object

**Gotcha:** During BeginPlay(), call InitWidget() first if GetUserWidgetObject() returns nullptr, or configure it after Super::BeginPlay().

```cpp
HealthBarComp->InitWidget();
if (UEnemyHealthBarWidget* Bar = Cast<UEnemyHealthBarWidget>(HealthBarComp->GetUserWidgetObject()))
{
    Bar->SetHealthPercent(CurrentHealth / MaxHealth);
}
```

### SetWidgetSpace

```cpp
void SetWidgetSpace(EWidgetSpace NewSpace)
```

Switches between EWidgetSpace::World (3D quad) and EWidgetSpace::Screen (camera-facing 2D overlay).

- `NewSpace`: EWidgetSpace::World or EWidgetSpace::Screen.

**Blueprint node:** Set Widget Space

**Gotcha:** Use EWidgetSpace::Screen for crisp floating nameplates/health bars so text never blurs or pixelates at distance, and set bDrawAtDesiredSize = true.

```cpp
NameplateComp = CreateDefaultSubobject<UWidgetComponent>(TEXT("Nameplate"));
NameplateComp->SetupAttachment(RootComponent);
NameplateComp->SetWidgetSpace(EWidgetSpace::Screen);
NameplateComp->SetDrawAtDesiredSize(true);
```

### SetDrawSize

```cpp
void SetDrawSize(FVector2D Size)
```

Sets the pixel dimensions of the underlying render target for World-space UI panels.

- `Size`: Width and height in pixels.

**Blueprint node:** Set Draw Size

**Gotcha:** Keep World-space DrawSize tight (e.g., 512x256) and set RedrawTime > 0 (or bManuallyRedraw = true) on dozens of in-world screens to avoid heavy Slate redraw overhead!

```cpp
TerminalScreenComp->SetWidgetSpace(EWidgetSpace::World);
TerminalScreenComp->SetDrawSize(FVector2D(1024.f, 512.f));
```

### RequestRedraw

```cpp
virtual void RequestRedraw()
```

Marks a manually-redrawn World-space widget dirty so it updates its render target on the next frame.

**Blueprint node:** Request Redraw

**Gotcha:** Setting bManuallyRedraw = true and calling RequestRedraw() only when displayed text changes makes static in-world signage virtually free on GPU.

```cpp
AmmoCounterWidgetComp->bManuallyRedraw = true;
// When weapon fires:
AmmoWidget->SetAmmoCount(CurrentAmmo);
AmmoCounterWidgetComp->RequestRedraw();
```
