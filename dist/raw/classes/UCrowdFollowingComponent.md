# UCrowdFollowingComponent — Unreal Engine 5.9 Class Reference

> Detour Crowd drop-in replacement for UPathFollowingComponent that steers groups of AI characters smoothly around each other without clumping or deadlocking.

- **Module:** `AIModule` (`PublicDependencyModuleNames.Add("AIModule");`)
- **Include:** `#include "Navigation/CrowdFollowingComponent.h"`
- **Category:** Custom AI Tasks, Senses & Dynamic Nav
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UCrowdFollowingComponent/

## Overview

Standard UPathFollowingComponent walks blindly along navmesh corridors, causing enemies to pile up in doorways. Swapping it for UCrowdFollowingComponent in your AAIController constructor enables Recast/Detour local crowd avoidance, separation forces, and obstacle anticipation across dozens of simultaneous AI agents.

**When to use:** Use UCrowdFollowingComponent (or inherit from ADetourCrowdAIController) whenever multiple AI agents navigate tight corridors, doorways, or melee swarms together.

## Key Properties

- `CrowdSimulationState` (`ECrowdSimulationState`): Enables or disables Detour crowd steering for this agent.

## Key Lifecycle Events

- `Initialize()`: Registers the AI agent with the world's UCrowdManager.
- `Cleanup()`: Unregisters the agent from UCrowdManager when destroyed or unpossessed.

## Core Functions

### SetCrowdSeparation

```cpp
void SetCrowdSeparation(bool bEnable, bool bFromCrowdManager = false)
```

Enables or disables local separation steering so nearby agents push gently away from one another.

- `bEnable`: True to enable separation steering.
- `bFromCrowdManager`: Internal flag; leave false in gameplay code.

**Blueprint node:** N/A (C++ AIController setup)

**Gotcha:** Install UCrowdFollowingComponent in your AAIController constructor using ObjectInitializer.SetDefaultSubobjectClass<UCrowdFollowingComponent>(TEXT("PathFollowingComponent")).

```cpp
AMyCrowdAIController::AMyCrowdAIController(const FObjectInitializer& ObjectInitializer)
    : Super(ObjectInitializer.SetDefaultSubobjectClass<UCrowdFollowingComponent>(TEXT("PathFollowingComponent")))
{
}

void AMyCrowdAIController::BeginPlay()
{
    Super::BeginPlay();
    if (auto* CrowdComp = Cast<UCrowdFollowingComponent>(GetPathFollowingComponent()))
    {
        CrowdComp->SetCrowdSeparation(true);
        CrowdComp->SetCrowdSeparationWeight(50.0f);
        CrowdComp->SetCrowdAvoidanceQuality(ECrowdAvoidanceQuality::Good);
    }
}
```

### SetCrowdSeparationWeight

```cpp
void SetCrowdSeparationWeight(float Weight, bool bFromCrowdManager = false)
```

Controls how strongly agents push apart from neighboring crowd members (higher values keep wider personal space).

- `Weight`: Separation weight (typical values 20.0 to 100.0).
- `bFromCrowdManager`: Leave false in gameplay code.

**Blueprint node:** N/A (C++ tuning)

**Gotcha:** Very high separation weights can push agents off narrow bridges or out of melee range; tune alongside CrowdAvoidanceRangeMultiplier.

```cpp
CrowdComp->SetCrowdSeparationWeight(15.0f);
CrowdComp->SetCrowdAvoidanceRangeMultiplier(0.8f);
```

### SetCrowdAvoidanceQuality

```cpp
void SetCrowdAvoidanceQuality(ECrowdAvoidanceQuality::Type Quality, bool bFromCrowdManager = false)
```

Selects the Detour velocity-obstacle sampling quality (Low, Medium, Good, High) trading CPU for smoother avoidance.

- `Quality`: Sampling quality tier from ECrowdAvoidanceQuality.
- `bFromCrowdManager`: Leave false in gameplay code.

**Blueprint node:** N/A (C++ tuning)

**Gotcha:** Use Medium or Good for 20–50 active agents; High quality is best reserved for hero companions or small squads.

```cpp
CrowdComp->SetCrowdAvoidanceQuality(ECrowdAvoidanceQuality::High);
```

### SetCrowdSimulationState

```cpp
void SetCrowdSimulationState(ECrowdSimulationState NewState)
```

Switches between full crowd steering (Enabled), obstacle-only avoidance (ObstacleOnly), or Disabled.

- `NewState`: Desired ECrowdSimulationState mode.

**Blueprint node:** N/A (C++ runtime control)

**Gotcha:** Temporarily set ObstacleOnly or Disabled when playing scripted root-motion cutscenes or synchronized finishers so crowd forces do not shove the actor.

```cpp
CrowdComp->SetCrowdSimulationState(ECrowdSimulationState::Disabled);
```
