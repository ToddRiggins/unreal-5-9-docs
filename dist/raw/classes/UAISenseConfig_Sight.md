# UAISenseConfig_Sight — Unreal Engine 5.9 Class Reference

> Settings that define how far an AI character can see, the width of its view, and which teams it notices.

- **Module:** `AIModule` (`PublicDependencyModuleNames.Add("AIModule");`)
- **Include:** `#include "Perception/AISenseConfig_Sight.h"`
- **Category:** AI Controllers, Perception Setup & Behavior Tree Assets
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UAISenseConfig_Sight/

## Overview

UAISenseConfig_Sight configures the sight sense of a UAIPerceptionComponent. A stealth guard might first notice the player within 1,500 cm in front of it and keep tracking the player until 2,000 cm. The separate LoseSightRadius prevents a target at the edge of the view from flickering between seen and unseen. Configure the object and pass it to the perception component with ConfigureSense.

**When to use:** Use this class to configure vision. UAISense_Sight is the engine system that performs the sight tests, and UAIPerceptionComponent receives and stores the results.

## Key Properties

- `Implementation` (`TSubclassOf<UAISense_Sight>`): Sight implementation to use. Choose a custom subclass if your game changes how visibility is tested.
- `SightRadius` (`float`): Maximum distance, in centimeters, at which the AI can first notice a target.
- `LoseSightRadius` (`float`): Maximum distance, in centimeters, at which the AI can still see a target it has already seen.
- `PeripheralVisionAngleDegrees` (`float`): Half-angle of vision in degrees, measured from the forward direction to one side. A value of 70 means a total field of view of 140 degrees.
- `DetectionByAffiliation` (`FAISenseAffiliationFilter`): Chooses whether to detect enemies, neutral actors, and friendly actors. Each of these flags defaults to false in a default-constructed affiliation filter.
- `AutoSuccessRangeFromLastSeenLocation` (`float`): If set to a valid range, an already seen target remains visible while it stays within this distance of its last seen location.
- `PointOfViewBackwardOffset` (`float`): Moves the point of view backward when calculating the sight cone. Together with NearClippingRadius, it provides awareness of nearby and peripheral targets.
- `NearClippingRadius` (`float`): Near clipping distance used with PointOfViewBackwardOffset for close-range and peripheral awareness.

## Core Functions

### GetSenseImplementation

```cpp
virtual TSubclassOf<UAISense> GetSenseImplementation() const override
```

Returns the sight implementation selected in Implementation.

**Blueprint node:** C++ only

```cpp
#include "Perception/AISenseConfig_Sight.h"

void LogSightClass(const UAISenseConfig_Sight* Sight)
{
    if (Sight && Sight->GetSenseImplementation())
    {
        UE_LOG(LogTemp, Log, TEXT("Sight: %s"), *Sight->GetSenseImplementation()->GetName());
    }
}
```

### SetMaxAge

```cpp
void SetMaxAge(const float NewMaxAge)
```

Inherited from UAISenseConfig. Sets how long sight stimuli remain valid. The example creates and registers a complete vision setup for a guard.

- `NewMaxAge`: Stimulus lifetime in seconds, or 0 for no expiry.

**Blueprint node:** C++ only

**Gotcha:** PeripheralVisionAngleDegrees is a half-angle. Do not enter the full width of the desired view cone. If a guard fails to detect the player, check the affiliation filter as well as the radius.

```cpp
#include "Perception/AIPerceptionComponent.h"
#include "Perception/AISenseConfig_Sight.h"
#include "Perception/AISense_Sight.h"

void ConfigureGuardSight(UAIPerceptionComponent* Perception)
{
    if (!Perception) return;
    UAISenseConfig_Sight* Sight = NewObject<UAISenseConfig_Sight>(Perception);
    Sight->Implementation = UAISense_Sight::StaticClass();
    Sight->SightRadius = 1500.f;
    Sight->LoseSightRadius = 2000.f;
    Sight->PeripheralVisionAngleDegrees = 70.f;
    Sight->DetectionByAffiliation = FAISenseAffiliationFilter(true, true, false);
    Sight->SetMaxAge(5.f);
    Perception->ConfigureSense(*Sight);
    Perception->SetDominantSense(UAISense_Sight::StaticClass());
    Perception->RequestStimuliListenerUpdate();
}
```

### SetStartsEnabled

```cpp
void SetStartsEnabled(bool bEnabled)
```

Inherited from UAISenseConfig. Determines whether sight is enabled when the configuration is first registered.

**Blueprint node:** C++ only

**Gotcha:** Set this before calling ConfigureSense.

```cpp
#include "Perception/AIPerceptionComponent.h"
#include "Perception/AISenseConfig_Sight.h"

void ConfigureBlindCreature(UAIPerceptionComponent* Perception)
{
    if (!Perception) return;
    UAISenseConfig_Sight* Sight = NewObject<UAISenseConfig_Sight>(Perception);
    Sight->SetStartsEnabled(false);
    Perception->ConfigureSense(*Sight);
}
```
