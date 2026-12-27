# USmartObjectSubsystem — Unreal Engine 5.9 Class Reference

> World subsystem that lets AI agents and Mass crowds discover, claim, use, and release interactive world slots (benches, workbenches, cover points, vending machines).

- **Module:** `SmartObjectsModule` (`PublicDependencyModuleNames.Add("SmartObjectsModule");`)
- **Include:** `#include "SmartObjectSubsystem.h"`
- **Category:** AI EQS, Smart Objects & Nav Extras
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/USmartObjectSubsystem/

## Overview

USmartObjectSubsystem powers Unreal's Smart Objects framework — decoupling "what an object offers" from "who uses it." Level objects expose typed slots with Gameplay Tag filters and behavior definitions; AI agents query USmartObjectSubsystem::FindSmartObjects(), claim an exclusive slot via MarkSlotAsClaimed(), navigate to GetSlotLocation(), run the interaction, and release it when done. Add "SmartObjectsModule" to Build.cs.

**When to use:** Use USmartObjectSubsystem for living-world NPC routines (sitting on benches, leaning on railings, operating consoles), Mass crowd interactions, or shared tactical slots without hardcoding actor classes.

## Key Lifecycle Events

- `Initialize()`: Builds the spatial Smart Object index for the current world.

## Core Functions

### FindSmartObjects

```cpp
bool FindSmartObjects(const FSmartObjectRequest& Request, TArray<FSmartObjectRequestResult>& OutResults, const FConstStructView UserData = FConstStructView()) const
```

Searches a 3D bounding box for available Smart Object slots matching a Gameplay Tag query and behavior definition.

- `Request`: FSmartObjectRequest defining QueryBox and FSmartObjectRequestFilter (ActivityRequirements, UserTags).
- `OutResults`: Output array of matching Smart Object + Slot handles.
- `UserData`: Optional struct view with caller context for slot validation.

**Blueprint node:** Find Smart Objects

**Gotcha:** Always filter by ActivityRequirements Gameplay Tags so a civilian NPC does not claim a military turret slot.

```cpp
USmartObjectSubsystem* SOSub = GetWorld()->GetSubsystem<USmartObjectSubsystem>();
FSmartObjectRequest Req;
Req.QueryBox = FBox::BuildAABB(NPC->GetActorLocation(), FVector(1500.f));
Req.Filter.ActivityRequirements = FGameplayTagQuery::MakeQuery_MatchTag(
    FGameplayTag::RequestGameplayTag(TEXT("Activity.Sit")));

TArray<FSmartObjectRequestResult> Results;
if (SOSub && SOSub->FindSmartObjects(Req, Results) && Results.Num() > 0)
{
    const FSmartObjectClaimHandle Claim = SOSub->MarkSlotAsClaimed(
        Results[0].SlotHandle, ESmartObjectClaimPriority::Normal);
}
```

### MarkSlotAsClaimed

```cpp
FSmartObjectClaimHandle MarkSlotAsClaimed(const FSmartObjectSlotHandle SlotHandle, ESmartObjectClaimPriority ClaimPriority, const FConstStructView UserData = FConstStructView())
```

Reserves a Smart Object slot exclusively for an agent so no other AI claims it while this agent walks over.

- `SlotHandle`: Slot handle returned from FindSmartObjects().
- `ClaimPriority`: Priority level (None, Low, BelowNormal, Normal, AboveNormal, High).
- `UserData`: Optional user context data.

**Blueprint node:** Claim Smart Object

**Gotcha:** Always check ClaimHandle.IsValid() — another AI may have claimed the slot on the same frame. Always pair with MarkSlotAsReleased()!

```cpp
FSmartObjectClaimHandle Claim = SOSub->MarkSlotAsClaimed(SlotHandle, ESmartObjectClaimPriority::Normal);
if (Claim.IsValid())
{
    ActiveClaim = Claim;
}
```

### MarkSlotAsOccupied

```cpp
const USmartObjectBehaviorDefinition* MarkSlotAsOccupied(const FSmartObjectClaimHandle ClaimHandle, TSubclassOf<USmartObjectBehaviorDefinition> DefinitionClass)
```

Transitions a claimed slot to Occupied once the agent arrives and returns its behavior definition (such as a StateTree or animation asset).

- `ClaimHandle`: Valid handle returned by MarkSlotAsClaimed().
- `DefinitionClass`: Expected USmartObjectBehaviorDefinition subclass.

**Blueprint node:** Use Smart Object

**Gotcha:** Call MarkSlotAsOccupied() only after the agent reaches the slot location, not when first claiming it.

```cpp
if (const UMyInteractBehaviorDef* Def = Cast<UMyInteractBehaviorDef>(
        SOSub->MarkSlotAsOccupied(ActiveClaim, UMyInteractBehaviorDef::StaticClass())))
{
    NPC->PlayAnimMontage(Def->InteractionMontage);
}
```

### MarkSlotAsReleased

```cpp
bool MarkSlotAsReleased(const FSmartObjectClaimHandle ClaimHandle)
```

Frees a claimed or occupied Smart Object slot so other AI agents can use it.

- `ClaimHandle`: The handle to release.

**Blueprint node:** Release Smart Object

**Gotcha:** Call MarkSlotAsReleased() in EndPlay / OnDeath / OnInterrupted too, or dead NPCs will permanently lock world benches and cover points.

```cpp
if (ActiveClaim.IsValid())
{
    SOSub->MarkSlotAsReleased(ActiveClaim);
    ActiveClaim.Invalidate();
}
```
