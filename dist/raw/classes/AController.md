# AController — Unreal Engine 5.9 Class Reference

> Base class for the non-physical actors that decide what a Pawn does, shared by human players and AI.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "GameFramework/Controller.h"`
- **Category:** AI Controllers, Perception Setup & Behavior Tree Assets
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/AController/

## Overview

Every controlled Pawn has a controller behind it. APlayerController represents a human player, and AAIController represents an AI-controlled character. AController stores the controlled Pawn and the control rotation, which describes the direction the controller wants to aim. Code that works for both players and enemies, such as an interactable door or a cutscene that stops movement, can use AController without casting to a specific subclass.

**When to use:** Use AController for shared logic that applies to players and AI. Use APlayerController for camera, HUD, and player input, or AAIController for path following, perception, and Behavior Trees.

## Key Properties

- `Pawn` (`TObjectPtr<APawn>`): Private reference to the Pawn currently controlled. Read it with GetPawn().
- `Character` (`TObjectPtr<ACharacter>`): Private reference to the same Pawn when it is an ACharacter; otherwise null. Use GetCharacter() to read it publicly.
- `PlayerState` (`TObjectPtr<APlayerState>`): Replicated player state associated with this controller. The engine documents it as existing for players, not NPCs.
- `StateName` (`FName`): Current gameplay state of the controller.
- `OnPossessedPawnChanged` (`FOnPossessedPawnChanged`): Dynamic delegate broadcast on the server and clients when the possessed Pawn changes. Either the old or the new Pawn can be null.
- `OnInstigatedAnyDamage` (`FInstigatedAnyDamageSignature`): Dynamic delegate called when this controller instigates damage.

## Core Functions

### Possess

```cpp
virtual void Possess(APawn* InPawn) final
```

Takes control of a Pawn. It runs only on the network authority, such as the server in a multiplayer game.

- `InPawn`: Pawn that this controller should take control of.

**Blueprint node:** Possess

**Gotcha:** Call Possess to change control. To customize possession in a derived controller, override the protected OnPossess or OnUnPossess functions instead.

```cpp
#include "GameFramework/Controller.h"
#include "GameFramework/Pawn.h"

void EnterVehicle(AController* Driver, APawn* Vehicle)
{
    if (Driver && Vehicle && Driver->HasAuthority())
    {
        Driver->Possess(Vehicle);
    }
}
```

### UnPossess

```cpp
virtual void UnPossess() final
```

Releases the currently controlled Pawn, for example when a character is knocked out or the player leaves a vehicle.

**Blueprint node:** UnPossess

```cpp
#include "GameFramework/Controller.h"

void ReleasePawn(AController* Controller)
{
    if (Controller && Controller->HasAuthority() && Controller->GetPawn())
    {
        Controller->StopMovement();
        Controller->UnPossess();
    }
}
```

### GetPawn

```cpp
inline TObjectPtr<APawn> GetPawn() const
```

Returns the Pawn currently controlled, or null if there is none. A templated overload casts the result to a more specific Pawn type.

**Blueprint node:** Get Controlled Pawn (K2_GetPawn)

**Gotcha:** Controller use is not the only way a Pawn can lose its controller. Check for null after death, respawning, or switching Pawns.

```cpp
#include "GameFramework/Controller.h"
#include "GameFramework/Character.h"

ACharacter* FindControlledCharacter(const AController* Controller)
{
    return Controller ? Controller->GetPawn<ACharacter>() : nullptr;
}
```

### GetControlRotation

```cpp
virtual FRotator GetControlRotation() const
```

Returns the controller's full aim rotation. This can differ from the Pawn's visual rotation because a character may not pitch or roll with its aim.

**Blueprint node:** Get Control Rotation

```cpp
#include "GameFramework/Controller.h"
#include "GameFramework/Pawn.h"

FVector GetAimDirection(const AController* Controller)
{
    return Controller ? Controller->GetControlRotation().Vector() : FVector::ForwardVector;
}
```

### LineOfSightTo

```cpp
virtual bool LineOfSightTo(const class AActor* Other, FVector ViewPoint = FVector(ForceInit), bool bAlternateChecks = false) const
```

Checks visibility toward the center and top of another actor. A zero ViewPoint uses the eye position of the current view target.

- `Other`: Actor to test for visibility.
- `ViewPoint`: Eye position from which to check, or zero to use the current view target.
- `bAlternateChecks`: Switches to the alternate visibility checks.

**Blueprint node:** Line Of Sight To

**Gotcha:** This is a direct visibility test. For an enemy that also needs a view cone and awareness over time, use UAIPerceptionComponent with UAISenseConfig_Sight.

```cpp
#include "GameFramework/Controller.h"

bool CanTurretFire(const AController* Turret, const AActor* Target)
{
    return Turret && Target && Turret->LineOfSightTo(Target);
}
```

### StopMovement

```cpp
virtual void StopMovement()
```

Aborts the movement the controller is currently performing.

**Blueprint node:** Stop Movement

**Gotcha:** Stopping a move does not stop an AI brain. Pause or stop UBrainComponent as well if the AI should not immediately request another move.

```cpp
#include "GameFramework/Controller.h"

void FreezeForDialog(AController* Controller)
{
    if (Controller)
    {
        Controller->StopMovement();
    }
}
```
