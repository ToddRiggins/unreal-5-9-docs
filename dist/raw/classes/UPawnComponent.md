# UPawnComponent — Unreal Engine 5.9 Class Reference

> Modular actor component base class built for Pawns—providing typed GetPawn<T>(), GetController<T>(), and GetPlayerState<T>() helpers so combat, inventory, and health stay out of one monolithic Character class.

- **Module:** `ModularGameplay` (`PublicDependencyModuleNames.Add("ModularGameplay");`)
- **Include:** `#include "Components/PawnComponent.h"`
- **Category:** Modular Gameplay & Movement Bases
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UPawnComponent/

## Overview

UPawnComponent (from the ModularGameplay plugin) replaces ad-hoc UActorComponent subclasses attached to characters. It guarantees its owner is an APawn and gives clean templated accessors to the Pawn, owning Controller, and PlayerState—making it easy to split Health, Stamina, Equipment, Interaction, and Camera logic into clean, reusable components.

**When to use:** Subclass UPawnComponent for every reusable gameplay feature attached to a Pawn or Character (HealthComponent, CombatComponent, InteractionComponent, InventoryComponent).

## Key Lifecycle Events

- `OnRegister()`: Validates that the owning actor is an APawn.
- `BeginPlay()`: Bind to Pawn or AbilitySystem delegates once the component initializes.

## Core Functions

### GetPawn

```cpp
template <class T> T* GetPawn() const
```

Returns the owning actor already cast to your Pawn or Character subclass T (or nullptr if it does not match).

**Blueprint node:** Get Owner -> Cast to Pawn

**Gotcha:** Use GetPawnChecked<T>() when your component strictly requires a specific character subclass and should assert loudly if misattached.

```cpp
void UMyHealthComponent::HandleOutOfHealth()
{
    if (AMyHeroCharacter* Hero = GetPawn<AMyHeroCharacter>())
    {
        Hero->TriggerDeathSequence();
    }
}
```

### GetController

```cpp
template <class T> T* GetController() const
```

Returns the owning Pawn's current AController cast to T (such as APlayerController or AAIController).

**Blueprint node:** Get Controller (via Pawn)

**Gotcha:** Returns nullptr on simulated network proxies (other players' characters on a client) because only the server and owning client have a PlayerController.

```cpp
if (APlayerController* PC = GetController<APlayerController>())
{
    PC->ClientStartCameraShake(DamageShakeClass);
}
```

### GetPlayerState

```cpp
template <class T> T* GetPlayerState() const
```

Returns the owning Pawn's replicated APlayerState cast to your game's PlayerState subclass.

**Blueprint node:** Get Player State (via Pawn)

**Gotcha:** PlayerState may still be nullptr during early BeginPlay on network clients; wait for OnRep_PlayerState or a GameFrameworkComponentManager extension event.

```cpp
if (AMyPlayerState* PS = GetPlayerState<AMyPlayerState>())
{
    UAbilitySystemComponent* ASC = PS->GetAbilitySystemComponent();
}
```

### GetPawnChecked

```cpp
template <class T> T* GetPawnChecked() const
```

Returns the owning Pawn cast to T with a runtime check assertion, guaranteeing non-null in valid configurations.

**Blueprint node:** N/A (C++ assertion helper)

**Gotcha:** Only use GetPawnChecked<T>() when the component is exclusively valid on T; use GetPawn<T>() if it might also be attached to simpler pawns or AI.

```cpp
AMyCharacter* Char = GetPawnChecked<AMyCharacter>();
const bool bSprinting = Char->GetCharacterMovement()->Velocity.Size2D() > 500.0f;
```
