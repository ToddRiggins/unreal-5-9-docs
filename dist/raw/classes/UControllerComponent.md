# UControllerComponent — Unreal Engine 5.9 Class Reference

> Modular component base class for AController / APlayerController—ideal for persistent per-player features like quest trackers, quick-bar inventory, HUD managers, and input routers.

- **Module:** `ModularGameplay` (`PublicDependencyModuleNames.Add("ModularGameplay");`)
- **Include:** `#include "Components/ControllerComponent.h"`
- **Category:** Modular Gameplay & Movement Bases
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UControllerComponent/

## Overview

Because APlayerController survives pawn death and respawns, placing persistent player systems (such as a QuestLogComponent, QuickBarComponent, or MatchStatsComponent) in UControllerComponent subclasses keeps your player state intact across respawns without bloating APlayerController itself.

**When to use:** Subclass UControllerComponent for modular systems that belong to the player's Controller rather than their temporary Pawn (inventory hotbars, quest logs, ping systems, HUD routers).

## Key Lifecycle Events

- `OnRegister()`: Ensures the owning actor is an AController.
- `ReceivedPlayer()`: PlayerController-owned components can safely query LocalPlayer once the controller is initialized.

## Core Functions

### GetController

```cpp
template <class T> T* GetController() const
```

Returns the owning AController cast to T (e.g. AMyPlayerController or AAIController).

**Blueprint node:** Get Owner -> Cast to Controller

**Gotcha:** Check GetController<APlayerController>()->IsLocalController() before creating UMG widgets so a listen server does not create HUD widgets for remote clients.

```cpp
void UMyHUDControllerComponent::BeginPlay()
{
    Super::BeginPlay();
    if (APlayerController* PC = GetController<APlayerController>())
    {
        if (PC->IsLocalController() && HUDClass)
        {
            HUDWidget = CreateWidget<UUserWidget>(PC, HUDClass);
            HUDWidget->AddToViewport();
        }
    }
}
```

### GetPawn

```cpp
template <class T> T* GetPawn() const
```

Returns the Pawn currently possessed by the owning Controller, cast to T.

**Blueprint node:** Get Controlled Pawn

**Gotcha:** The possessed Pawn changes on respawn or entering a vehicle—subscribe to Controller->GetOnNewPawnNotifier() to react whenever it swaps.

```cpp
if (AMyHeroCharacter* Hero = GetPawn<AMyHeroCharacter>())
{
    Hero->EquipWeaponSlot(ActiveSlotIndex);
}
```

### GetPlayerState

```cpp
template <class T> T* GetPlayerState() const
```

Returns the owning Controller's replicated APlayerState cast to T.

**Blueprint node:** Get Player State

**Gotcha:** AI Controllers have no PlayerState by default unless bWantsPlayerState = true is set in their constructor.

```cpp
if (AMyPlayerState* PS = GetPlayerState<AMyPlayerState>())
{
    PS->ServerAddExperience(QuestRewardXP);
}
```

### HasAuthority

```cpp
bool HasAuthority() const
```

Returns true if the owning Controller has network authority (running on the server or standalone).

**Blueprint node:** Switch Has Authority

**Gotcha:** Perform inventory mutations and quest completions inside HasAuthority() checks so clients cannot spoof rewards.

```cpp
if (HasAuthority())
{
    CompleteObjectiveInternal(ObjectiveTag);
}
```
