# USmartObjectComponent — Unreal Engine 5.9 Class Reference

> Component placed on any world Actor (bench, terminal, turret, campfire) to expose Smart Object slots to AI and Mass crowds.

- **Module:** `SmartObjectsModule` (`PublicDependencyModuleNames.Add("SmartObjectsModule");`)
- **Include:** `#include "SmartObjectComponent.h"`
- **Category:** AI EQS, Smart Objects & Nav Extras
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/USmartObjectComponent/

## Overview

USmartObjectComponent registers an actor's USmartObjectDefinition asset with USmartObjectSubsystem when the actor spawns or streams in via World Partition. Designers can preview exact slot locations and facing arrows right in the level viewport, and toggle slot availability dynamically at runtime. Add "SmartObjectsModule" to Build.cs.

**When to use:** Add USmartObjectComponent to any interactive world prop or level actor that AI agents should discover and use without hardcoding references.

## Key Properties

- `DefinitionAsset` (`TObjectPtr<USmartObjectDefinition>`): Asset defining slot transforms, Gameplay Tags, and behavior definitions.
- `bCanBePartOfCollection` (`bool`): Allows this component's slots to be baked into a level Smart Object Collection for World Partition streaming.

## Key Lifecycle Events

- `OnRegister()`: Registers the component's slots with USmartObjectSubsystem.

## Core Functions

### GetRegisteredHandle

```cpp
FSmartObjectHandle GetRegisteredHandle() const
```

Returns the runtime FSmartObjectHandle identifying this component inside USmartObjectSubsystem.

**Blueprint node:** Get Registered Handle

**Gotcha:** Returns an invalid handle before BeginPlay or if DefinitionAsset is null.

```cpp
const FSmartObjectHandle Handle = SmartObjectComp->GetRegisteredHandle();
if (Handle.IsValid())
{
    UE_LOG(LogTemp, Log, TEXT("Bench Smart Object is live and queryable."));
}
```

### SetSmartObjectEnabled

```cpp
bool SetSmartObjectEnabled(const bool bEnable) const
```

Enables or disables all Smart Object slots on this component at runtime (e.g. when a terminal loses power or a chair breaks).

- `bEnable`: True to allow AI to find and claim slots; false to disable them.

**Blueprint node:** Set Smart Object Enabled

**Gotcha:** Disabling a Smart Object triggers slot invalidation events so any AI currently using it can cleanly abort.

```cpp
void AVendingMachine::OnDestroyedByPlayer()
{
    SmartObjectComp->SetSmartObjectEnabled(false);
}
```

### GetDefinition

```cpp
const USmartObjectDefinition* GetDefinition() const
```

Returns the assigned USmartObjectDefinition asset describing the slots on this component.

**Blueprint node:** Get Definition

**Gotcha:** Definition assets are shared across all instances — never mutate the asset at runtime; use slot Gameplay Tags or SetSmartObjectEnabled() instead.

```cpp
if (const USmartObjectDefinition* Def = SmartObjectComp->GetDefinition())
{
    UE_LOG(LogTemp, Log, TEXT("Slots available: %d"), Def->GetSlots().Num());
}
```
