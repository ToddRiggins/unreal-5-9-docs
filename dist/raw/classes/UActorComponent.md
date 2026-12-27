# UActorComponent — Unreal Engine 5.9 Class Reference

> Reusable non-spatial behavior attached to an Actor (health, inventory, status effects, stamina).

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Components/ActorComponent.h"`
- **Category:** Components
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UActorComponent/

## Overview

UActorComponent is the base class for modular behaviors you attach to any Actor — similar to MonoBehaviour scripts in Unity. It has no 3D position or rotation of its own, which keeps it lightweight and ideal for pure logic systems like Health, Inventory, Interaction, or Quest Tracking.

**When to use:** Subclass UActorComponent for logic that does NOT need a 3D transform (health, stats, inventory, saving, cooldowns). If the component needs a location, rotation, or child attachments in the world, subclass USceneComponent instead.

## Key Properties

- `PrimaryComponentTick` (`FActorComponentTickFunction`): Controls per-frame TickComponent(). Set bCanEverTick = false when you only react to events.
- `bAutoActivate` (`uint8`): Whether this component starts active automatically on BeginPlay.

## Key Lifecycle Events

- `BeginPlay()`: Runs when the owning actor begins play. Cache references and bind delegates here.
- `TickComponent(float DeltaTime, ELevelTick TickType, FActorComponentTickFunction* ThisTickFunction)`: Per-frame update if PrimaryComponentTick.bCanEverTick is true.
- `EndPlay(const EEndPlayReason::Type Reason)`: Cleanup hook when the owning actor leaves the world.

## Core Functions

### GetOwner

```cpp
AActor* GetOwner() const
```

Returns the AActor that owns this component (always null-check in editor/preview contexts).

**Blueprint node:** Get Owner

```cpp
void UHealthComponent::ApplyDamage(float Amount)
{
    CurrentHealth = FMath::Max(0.f, CurrentHealth - Amount);
    if (CurrentHealth <= 0.f && GetOwner())
    {
        GetOwner()->Destroy();
    }
}
```

### Activate / Deactivate / IsActive

```cpp
virtual void Activate(bool bReset = false)
```

Turns a component's active state on or off (firing OnComponentActivated / OnComponentDeactivated).

- `bReset`: When true, re-activates the component even if it is already active.

**Blueprint node:** Activate / Deactivate / Is Active

```cpp
ShieldRegenComp->Deactivate();
// Later, after stun expires:
ShieldRegenComp->Activate(/*bReset=*/true);
```

### SetComponentTickEnabled

```cpp
virtual void SetComponentTickEnabled(bool bEnabled)
```

Dynamically turns TickComponent on or off at runtime so idle components cost zero CPU.

- `bEnabled`: True to start ticking; false to pause ticking.

**Blueprint node:** Set Component Tick Enabled

```cpp
void UStaminaComponent::SpendStamina(float Cost)
{
    Stamina = FMath::Max(0.f, Stamina - Cost);
    SetComponentTickEnabled(true); // Wake up TickComponent to regenerate
}
```

### RegisterComponent

```cpp
void RegisterComponent()
```

Registers a component created dynamically at runtime via NewObject<> so it enters the world and starts ticking/rendering.

**Blueprint node:** Add Component by Class (handled automatically)

**Gotcha:** Components created in a constructor via CreateDefaultSubobject are registered automatically; only runtime NewObject components need RegisterComponent().

```cpp
UBurnEffectComponent* Burn = NewObject<UBurnEffectComponent>(TargetActor);
Burn->RegisterComponent();
```
