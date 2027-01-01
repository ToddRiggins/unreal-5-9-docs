# UBlackboardData — Unreal Engine 5.9 Class Reference

> Asset that defines the named memory keys an AI character uses, with optional inheritance from a parent Blackboard.

- **Module:** `AIModule` (`PublicDependencyModuleNames.Add("AIModule");`)
- **Include:** `#include "BehaviorTree/BlackboardData.h"`
- **Category:** AI Controllers, Perception Setup & Behavior Tree Assets
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UBlackboardData/

## Overview

UBlackboardData is the definition of an AI memory layout. Each entry has a name and a key type, for example an Object key named TargetActor or a Vector key named LastKnownLocation. A UBlackboardComponent stores the actual values for each AI character. A child Blackboard can reference a Parent, allowing all enemies to share common keys while specialists add their own.

**When to use:** Use UBlackboardData to inspect which keys exist and what types they have. Use UBlackboardComponent to read and write the current values while the game runs.

## Key Properties

- `Parent` (`TObjectPtr<UBlackboardData>`): Parent Blackboard asset whose keys are included. Child entries can override parent keys.
- `Keys` (`TArray<FBlackboardEntry>`): Key entries declared directly in this asset. Each FBlackboardEntry contains EntryName, KeyType, and bInstanceSynced.
- `ParentKeys` (`TArray<FBlackboardEntry>`): Editor-only list of keys inherited through the parent chain.
- `bHasSynchronizedKeys` (`uint32`): Private flag indicating whether this Blackboard has synchronized keys. Read it with HasSynchronizedKeys().
- `FirstKeyID` (`FBlackboard::FKey`): Protected identifier of the first key declared in this asset; inherited parent keys come first.

## Core Functions

### GetKeyID

```cpp
FBlackboard::FKey GetKeyID(const FName& KeyName) const
```

Looks up the numeric identifier of a key by its name.

- `KeyName`: Name of the Blackboard key.

**Blueprint node:** C++ only

```cpp
#include "BehaviorTree/BlackboardData.h"
#include "BehaviorTree/BlackboardComponent.h"

bool HasTargetKey(UBlackboardComponent* Blackboard)
{
    UBlackboardData* Data = Blackboard ? Blackboard->GetBlackboardAsset() : nullptr;
    if (!Data) return false;
    const FBlackboard::FKey Key = Data->GetKeyID(TEXT("TargetActor"));
    return Data->IsValidKey(Key);
}
```

### GetKeyName

```cpp
FName GetKeyName(FBlackboard::FKey KeyID) const
```

Returns the name of the key with the given identifier.

**Blueprint node:** C++ only

```cpp
#include "BehaviorTree/BlackboardData.h"

void LogBlackboardKeys(UBlackboardData* Data)
{
    if (!Data) return;
    for (int32 Index = 0; Index < Data->GetNumKeys(); ++Index)
    {
        const FBlackboard::FKey Key = static_cast<FBlackboard::FKey>(Index);
        UE_LOG(LogTemp, Log, TEXT("Blackboard key %d: %s"), Index, *Data->GetKeyName(Key).ToString());
    }
}
```

### GetKeyType

```cpp
TSubclassOf<UBlackboardKeyType> GetKeyType(FBlackboard::FKey KeyID) const
```

Returns the class that defines what kind of value the key stores.

**Blueprint node:** C++ only

**Gotcha:** Check that the key is valid before looking up its type.

```cpp
#include "BehaviorTree/BlackboardData.h"
#include "BehaviorTree/Blackboard/BlackboardKeyType_Object.h"

bool IsObjectTarget(UBlackboardData* Data)
{
    if (!Data) return false;
    const FBlackboard::FKey Key = Data->GetKeyID(TEXT("TargetActor"));
    if (!Data->IsValidKey(Key)) return false;
    UClass* Type = Data->GetKeyType(Key).Get();
    return Type && Type->IsChildOf(UBlackboardKeyType_Object::StaticClass());
}
```

### GetNumKeys

```cpp
int32 GetNumKeys() const
```

Returns the number of defined keys, including keys inherited from parent Blackboards.

**Blueprint node:** C++ only

**Gotcha:** GetKeys() returns only the Keys array of this asset, whereas GetNumKeys() counts inherited keys too.

```cpp
#include "BehaviorTree/BlackboardData.h"

void CompareKeyCounts(UBlackboardData* Data)
{
    if (Data)
    {
        UE_LOG(LogTemp, Log, TEXT("%d local keys, %d total keys"),
            Data->GetKeys().Num(), Data->GetNumKeys());
    }
}
```

### IsChildOf

```cpp
bool IsChildOf(const UBlackboardData& OtherAsset) const
```

Returns true if OtherAsset is somewhere in this asset's parent chain. An asset is not considered a child of itself.

- `OtherAsset`: Asset to look for among this Blackboard’s ancestors.

**Blueprint node:** C++ only

```cpp
#include "BehaviorTree/BlackboardData.h"

bool ExtendsBaseMemory(const UBlackboardData* EnemyMemory, const UBlackboardData* BaseMemory)
{
    return EnemyMemory && BaseMemory && EnemyMemory->IsChildOf(*BaseMemory);
}
```

### IsKeyInstanceSynced

```cpp
bool IsKeyInstanceSynced(FBlackboard::FKey KeyID) const
```

Returns true if the key is synchronized across all instances of this Blackboard.

**Blueprint node:** C++ only

```cpp
#include "BehaviorTree/BlackboardData.h"

void LogAlarmSharing(UBlackboardData* Data)
{
    if (!Data) return;
    const FBlackboard::FKey Key = Data->GetKeyID(TEXT("BaseAlarm"));
    if (Data->IsValidKey(Key))
    {
        UE_LOG(LogTemp, Log, TEXT("Shared alarm: %d"), Data->IsKeyInstanceSynced(Key));
    }
}
```
