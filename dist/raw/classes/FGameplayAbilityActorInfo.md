# FGameplayAbilityActorInfo — Unreal Engine 5.9 Class Reference

> Cached information about the actors involved in running abilities: the owner, the avatar, controller, ability system, mesh, animation, and movement.

- **Module:** `GameplayAbilities` (`PublicDependencyModuleNames.Add("GameplayAbilities");`)
- **Include:** `#include "Abilities/GameplayAbilityTypes.h"`
- **Category:** Gameplay Abilities Attributes, Events & Effect Queries
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FGameplayAbilityActorInfo/

## Overview

FGameplayAbilityActorInfo connects an ability to the actors that use it. The owner is the actor that owns the abilities, which can be a PlayerState, while the avatar is the physical actor in the world, such as the character. Caching these references lets an ability find its animation or movement component without searching the actor every time it activates.

**When to use:** Read this struct inside UGameplayAbility to access the current avatar and its components. Use UAbilitySystemComponent to grant and activate abilities.

## Key Properties

- `OwnerActor` (`TWeakObjectPtr<AActor>`): Actor that owns the abilities.
- `AvatarActor` (`TWeakObjectPtr<AActor>`): Physical actor used for targeting and animation. May be null.
- `PlayerController` (`TWeakObjectPtr<APlayerController>`): Player controller associated with the owner. May be null.
- `AbilitySystemComponent` (`TWeakObjectPtr<UAbilitySystemComponent>`): Ability system component of the owner.
- `SkeletalMeshComponent` (`TWeakObjectPtr<USkeletalMeshComponent>`): Skeletal mesh of the avatar. May be null.
- `AnimInstance` (`TWeakObjectPtr<UAnimInstance>`): Animation instance of the avatar. May be null.
- `MovementComponent` (`TWeakObjectPtr<UMovementComponent>`): Movement component of the avatar. May be null.
- `AffectedAnimInstanceTag` (`FName`): Tag selecting the linked animation instance that plays montages. NAME_None selects the main animation instance.

## Core Functions

### GetAnimInstance

```cpp
UAnimInstance* GetAnimInstance() const
```

Returns the animation instance affected by the ability, taken from the skeletal mesh component.

**Blueprint node:** C++ only

**Gotcha:** The avatar, and therefore its animation instance, can be null. Check the result before using it.

```cpp
// Inside an instanced UGameplayAbility:
const FGameplayAbilityActorInfo* Info = GetCurrentActorInfo();
if (Info)
{
    if (UAnimInstance* Anim = Info->GetAnimInstance())
    {
        Anim->Montage_Play(AttackMontage);
    }
}
```

### IsLocallyControlled

```cpp
bool IsLocallyControlled() const
```

Returns true when the actor is locally controlled.

**Blueprint node:** C++ only

**Gotcha:** Use IsLocallyControlledPlayer() when the check must specifically require a locally controlled player controller.

```cpp
if (ActorInfo && ActorInfo->IsLocallyControlledPlayer())
{
    ShowTargetingReticle();
}
```

### IsLocallyControlledPlayer

```cpp
bool IsLocallyControlledPlayer() const
```

Returns true if the actor has a player controller and that controller is local.

**Blueprint node:** C++ only

```cpp
const bool bShowHUD = GetCurrentActorInfo() && GetCurrentActorInfo()->IsLocallyControlledPlayer();
UE_LOG(LogTemp, Verbose, TEXT("Show ability HUD: %d"), bShowHUD ? 1 : 0);
```

### IsNetAuthority

```cpp
bool IsNetAuthority() const
```

Returns true if the owning actor has network authority.

**Blueprint node:** C++ only

```cpp
if (ActorInfo && ActorInfo->IsNetAuthority())
{
    if (AActor* Avatar = ActorInfo->AvatarActor.Get())
    {
        SpawnFireball(Avatar->GetActorLocation());
    }
}
```

### InitFromActor

```cpp
virtual void InitFromActor(AActor* OwnerActor, AActor* AvatarActor, UAbilitySystemComponent* InAbilitySystemComponent)
```

Initializes the information from the owner, avatar, and ability system component.

- `OwnerActor (AActor*)`: Actor that owns the abilities.
- `AvatarActor (AActor*)`: Physical representation of the owner.
- `InAbilitySystemComponent (UAbilitySystemComponent*)`: Ability system belonging to the owner.

**Blueprint node:** C++ only

**Gotcha:** Normal characters initialize their ability system through UAbilitySystemComponent; the component maintains its own actor info.

```cpp
FGameplayAbilityActorInfo Info;
Info.InitFromActor(PlayerStateActor, HeroCharacter, HeroAbilitySystem);
```

### SetAvatarActor

```cpp
virtual void SetAvatarActor(AActor* AvatarActor)
```

Changes the avatar while keeping the same owner and ability system component.

- `AvatarActor (AActor*)`: New avatar actor.

**Blueprint node:** C++ only

**Gotcha:** Change the avatar through the owning ability system when updating a live character, so the component and its abilities stay consistent.

```cpp
// The player respawned into a new character body.
ActorInfoStruct.SetAvatarActor(NewHeroCharacter);
```

### ClearActorInfo

```cpp
virtual void ClearActorInfo()
```

Clears all stored actor information, including the owner and avatar.

**Blueprint node:** C++ only

**Gotcha:** UGameplayAbility actor information is normally managed by the owning ability system component.

```cpp
ActorInfoStruct.ClearActorInfo();
```
