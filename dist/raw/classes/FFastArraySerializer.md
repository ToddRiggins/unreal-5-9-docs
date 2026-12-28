# FFastArraySerializer — Unreal Engine 5.9 Class Reference

> Base struct for replicated arrays that sends only changed items instead of the whole array every update.

- **Module:** `NetCore` (`PublicDependencyModuleNames.Add("NetCore");`)
- **Include:** `#include "Net/Serialization/FastArraySerializer.h"`
- **Category:** Multiplayer Deep-Dive & Iris Replication
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FFastArraySerializer/

## Overview

A normal replicated TArray is compared and re-sent as a whole when anything changes, which is expensive for large lists such as inventories, buffs, or scoreboards. FFastArraySerializer is a base struct you derive from. Your derived struct holds a TArray of items derived from FFastArraySerializerItem, and you call MarkItemDirty() when one item changes or MarkArrayDirty() when items are added or removed. Replication then sends only the changed items. Clients can implement PostReplicatedAdd, PostReplicatedChange, and PreReplicatedRemove callbacks on the item to react.

**When to use:** Use fast arrays for replicated lists that change a few items at a time: inventory slots, active gameplay effects, quest objectives, or team scores.

## Key Properties

- `IDCounter` (`int32`): Counter used to assign replication IDs to items.
- `ArrayReplicationKey` (`int32`): Key incremented when the array structure changes (adds/removes).

## Core Functions

### MarkItemDirty

```cpp
void MarkItemDirty(FFastArraySerializerItem& Item)
```

Marks a single item as changed so only that item is replicated.

- `Item (FFastArraySerializerItem&)`: The changed item inside the array.

**Blueprint node:** C++ only

**Gotcha:** Call it on the server after changing an item, otherwise clients may not receive the change.

```cpp
#include "Net/Serialization/FastArraySerializer.h"

USTRUCT()
struct FInventoryEntry : public FFastArraySerializerItem
{
    GENERATED_BODY()

    UPROPERTY() int32 ItemId = 0;
    UPROPERTY() int32 Count = 0;
};

USTRUCT()
struct FInventoryList : public FFastArraySerializer
{
    GENERATED_BODY()

    UPROPERTY() TArray<FInventoryEntry> Entries;

    bool NetDeltaSerialize(FNetDeltaSerializeInfo& DeltaParms)
    {
        return FFastArraySerializer::FastArrayDeltaSerialize<FInventoryEntry, FInventoryList>(Entries, DeltaParms, *this);
    }
};

template<>
struct TStructOpsTypeTraits<FInventoryList> : public TStructOpsTypeTraitsBase2<FInventoryList>
{
    enum { WithNetDeltaSerializer = true };
};

void UInventoryComponent::AddToSlot(int32 Index, int32 Amount)
{
    Entries.Entries[Index].Count += Amount;
    Entries.MarkItemDirty(Entries.Entries[Index]);
}
```

### MarkArrayDirty

```cpp
void MarkArrayDirty()
```

Marks the array structure as changed, for example after adding or removing items.

**Blueprint node:** C++ only

**Gotcha:** Use MarkArrayDirty() for adds and removes; MarkItemDirty() is for changes to an existing item.

```cpp
FInventoryEntry& NewEntry = Inventory.Entries.AddDefaulted_GetRef();
NewEntry.ItemId = ItemId;
NewEntry.Count = 1;
Inventory.MarkArrayDirty();
```

### FastArrayDeltaSerialize

```cpp
template<typename ItemType, typename SerializerType> static bool FastArrayDeltaSerialize(TArray<ItemType>& Items, FNetDeltaSerializeInfo& Parms, SerializerType& ArraySerializer)
```

Helper that performs delta serialization; call it from your struct's NetDeltaSerialize().

- `Items (TArray<ItemType>&)`: The item array inside your serializer struct.
- `Parms (FNetDeltaSerializeInfo&)`: Serialization context provided by the engine.

**Blueprint node:** C++ only

**Gotcha:** Your struct must enable WithNetDeltaSerializer in TStructOpsTypeTraits, and the property must be replicated.

```cpp
bool NetDeltaSerialize(FNetDeltaSerializeInfo& DeltaParms)
{
    return FFastArraySerializer::FastArrayDeltaSerialize<FInventoryEntry, FInventoryList>(Entries, DeltaParms, *this);
}
```
