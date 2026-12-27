# ANavLinkProxy — Unreal Engine 5.9 Class Reference

> Level actor that bridges disconnected NavMesh islands — letting AI jump gaps, drop off ledges, climb ladders, or use teleporters.

- **Module:** `AIModule` (`PublicDependencyModuleNames.Add("AIModule");`)
- **Include:** `#include "Navigation/NavLinkProxy.h"`
- **Category:** AI EQS, Smart Objects & Nav Extras
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/ANavLinkProxy/

## Overview

ANavLinkProxy connects two points on a NavMesh that ordinary walking cannot bridge. Simple links let the NavMesh pathfinder route across the gap automatically, while Smart Links (bSmartLinkIsRelevant = true) fire OnSmartLinkReached so you can trigger custom jump arcs, mantle animations, or elevator rides and then resume navigation.

**When to use:** Place ANavLinkProxy wherever AI agents need to jump across chasms, hop down from balconies, climb ladders, or cross dynamic drawbridges.

## Key Properties

- `PointLinks` (`TArray<FNavigationLink>`): Simple point-to-point NavMesh links editable in the viewport.
- `bSmartLinkIsRelevant` (`bool`): Enables the runtime-toggleable Smart Link component and OnSmartLinkReached event.
- `OnSmartLinkReached` (`FSmartLinkReachedSignature`): Delegate broadcast when an AI agent reaches the start of the Smart Link.

## Key Lifecycle Events

- `ReceiveSmartLinkReached(AActor* Agent, const FVector& Destination)`: Blueprint/C++ hook triggered when an agent arrives at the link entrance.

## Core Functions

### SetSmartLinkEnabled

```cpp
void SetSmartLinkEnabled(bool bEnabled)
```

Enables or disables the Smart Link at runtime (for example, raising/lowering a drawbridge or locking a shortcut).

- `bEnabled`: True to allow AI pathfinding across this link; false to block it.

**Blueprint node:** Set Smart Link Enabled

**Gotcha:** Only affects the Smart Link component; clear PointLinks (size 0) if you want SetSmartLinkEnabled(false) to completely block the gap.

```cpp
void ADrawbridge::SetBridgeLowered(bool bLowered)
{
    if (BridgeNavLink)
    {
        BridgeNavLink->SetSmartLinkEnabled(bLowered);
    }
}
```

### ResumePathFollowing

```cpp
void ResumePathFollowing(AActor* Agent)
```

Tells the agent's PathFollowingComponent that your custom jump/climb finished so it can continue along the rest of its path.

- `Agent`: The AI pawn or character that just finished traversing the link.

**Blueprint node:** Resume Path Following

**Gotcha:** Always call ResumePathFollowing(Agent) after launching or animating the AI across the gap, or the AI will stall at the landing point.

```cpp
void AJumpNavLinkProxy::HandleSmartLinkReached(AActor* Agent, const FVector& DestPoint)
{
    if (ACharacter* Char = Cast<ACharacter>(Agent))
    {
        FVector LaunchVel;
        UGameplayStatics::SuggestProjectileVelocity_CustomArc(
            this, LaunchVel, Char->GetActorLocation(), DestPoint, 0.f, 0.5f);
        Char->LaunchCharacter(LaunchVel, true, true);
        ResumePathFollowing(Agent);
    }
}
```

### IsSmartLinkEnabled

```cpp
bool IsSmartLinkEnabled() const
```

Returns true if the Smart Link is currently open for AI pathfinding.

**Blueprint node:** Is Smart Link Enabled

**Gotcha:** Requires bSmartLinkIsRelevant = true on the actor to participate in NavMesh queries.

```cpp
const bool bCanClimb = LadderNavLink->IsSmartLinkEnabled();
```

### HasMovingAgents

```cpp
bool HasMovingAgents() const
```

Returns true if one or more AI agents are actively traversing this Smart Link right now.

**Blueprint node:** Has Moving Agents

**Gotcha:** Check HasMovingAgents() before closing a drawbridge or disabling a moving platform link so you don't strand an AI mid-jump.

```cpp
if (!BridgeNavLink->HasMovingAgents())
{
    BridgeNavLink->SetSmartLinkEnabled(false);
    RetractBridge();
}
```
