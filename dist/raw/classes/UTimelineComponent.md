# UTimelineComponent — Unreal Engine 5.9 Class Reference

> Curve-driven playback component for smooth doors, elevators, camera blends, material dissolves, and UI/gameplay animations in C++ or Blueprints.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Components/TimelineComponent.h"`
- **Category:** Lighting, Sky & Subsystems
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UTimelineComponent/

## Overview

UTimelineComponent evaluates one or more UCurveFloat, UCurveVector, or UCurveLinearColor assets over time with Play, Reverse, PlayFromStart, Stop, and Looping controls — firing delegates every tick and when finished. It is the C++ equivalent of the beloved Blueprint Timeline node.

**When to use:** Use UTimelineComponent for opening/closing doors, smoothly lerping platforms, recoil recovery curves, or driving material dissolve parameters over a UCurveFloat.

## Key Properties

- `TheTimeline` (`FTimeline`): Internal timeline state storing tracks, playback position, play rate, and delegates.

## Key Lifecycle Events

- `PlayFromStart() / Reverse()`: Starts curve evaluation forward or backward and ticks bound float/vector callbacks.

## Core Functions

### AddInterpFloat

```cpp
void AddInterpFloat(UCurveFloat* FloatCurve, FOnTimelineFloat InterpFunc, FName PropertyName = NAME_None, FName TrackName = NAME_None)
```

Binds a UCurveFloat asset to a callback function that receives the interpolated float value every tick.

- `FloatCurve`: The UCurveFloat asset defining the motion curve (e.g. 0→1 ease-in-out).
- `InterpFunc`: FOnTimelineFloat delegate bound to a UFUNCTION(float Value) handler.
- `PropertyName`: Optional property name.
- `TrackName`: Optional track identifier.

**Blueprint node:** Timeline Node (Float Track)

**Gotcha:** The callback bound via BindUFunction() MUST be marked with UFUNCTION(), otherwise Unreal silently fails to invoke it!

```cpp
void ASlidingDoor::BeginPlay()
{
    Super::BeginPlay();
    if (DoorCurve)
    {
        FOnTimelineFloat ProgressDelegate;
        ProgressDelegate.BindUFunction(this, FName("HandleDoorProgress"));
        DoorTimeline->AddInterpFloat(DoorCurve, ProgressDelegate);
    }
}

void ASlidingDoor::ToggleDoor(bool bOpen)
{
    if (bOpen) DoorTimeline->Play();
    else DoorTimeline->Reverse();
}

void ASlidingDoor::HandleDoorProgress(float Alpha)
{
    DoorMesh->SetRelativeLocation(FMath::Lerp(ClosedLoc, OpenLoc, Alpha));
}
```

### PlayFromStart

```cpp
void PlayFromStart()
```

Resets playback position to 0.0 and plays the timeline forward.

**Blueprint node:** Play from Start

**Gotcha:** Use Play() instead of PlayFromStart() on toggleable doors so reversing mid-open resumes smoothly from the current angle.

```cpp
DissolveTimeline->PlayFromStart();
```

### Reverse

```cpp
void Reverse()
```

Plays the timeline backward from its current playback position down to 0.0.

**Blueprint node:** Reverse

**Gotcha:** Works seamlessly even if called mid-Play(), preventing jarring snaps.

```cpp
BridgeTimeline->Reverse();
```

### SetTimelineFinishedFunc

```cpp
void SetTimelineFinishedFunc(FOnTimelineEvent NewTimelineFinishedFunc)
```

Binds a callback invoked when the timeline finishes playing forward or reversing back to 0.

- `NewTimelineFinishedFunc`: FOnTimelineEvent delegate bound to a UFUNCTION() handler.

**Blueprint node:** Finished (Timeline exec pin)

**Gotcha:** Fires both when Play() reaches the end AND when Reverse() reaches 0 — check GetPlaybackPosition() if you need to distinguish them.

```cpp
FOnTimelineEvent Finished;
Finished.BindUFunction(this, FName("OnDissolveFinished"));
DissolveTimeline->SetTimelineFinishedFunc(Finished);
```
