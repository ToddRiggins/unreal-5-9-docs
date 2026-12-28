# FFastArraySerializerItem — Unreal Engine 5.9 Class Reference

> Base struct for items stored in an FFastArraySerializer, tracking replication IDs and client callbacks.

- **Module:** `NetCore` (`PublicDependencyModuleNames.Add("NetCore");`)
- **Include:** `#include "Net/Serialization/FastArraySerializer.h"`
- **Category:** Multiplayer Deep-Dive & Iris Replication
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FFastArraySerializerItem/

## Overview

Each element of a fast array derives from FFastArraySerializerItem. The base stores ReplicationID and ReplicationKey values that let the server and clients match items across updates. Items can define PostReplicatedAdd(), PostReplicatedChange(), and PreReplicatedRemove() so client code reacts when an item appears, changes, or is removed.

**When to use:** Derive your replicated list element structs from FFastArraySerializerItem when using FFastArraySerializer.

## Key Properties

- `ReplicationID` (`int32`): Unique ID assigned by the server to identify this item across updates.
- `ReplicationKey` (`int32`): Key incremented when the item changes.
- `MostRecentArrayReplicationKey` (`int32`): Array key at the time this item was last changed.

## Core Functions

### PostReplicatedAdd

```cpp
void PostReplicatedAdd(const struct FFastArraySerializer& InArraySerializer)
```

Optional client callback invoked after this item is added by replication.

- `InArraySerializer (const FFastArraySerializer&)`: The owning fast array serializer.

**Blueprint node:** C++ only

**Gotcha:** Runs on clients only. Do not assume it runs on the server that made the change.

```cpp
void FInventoryEntry::PostReplicatedAdd(const FFastArraySerializer& Serializer)
{
    // Client-side reaction, e.g. refresh the inventory UI.
}
```

### PostReplicatedChange

```cpp
void PostReplicatedChange(const struct FFastArraySerializer& InArraySerializer)
```

Optional client callback invoked after this item's data changes.

- `InArraySerializer (const FFastArraySerializer&)`: The owning fast array serializer.

**Blueprint node:** C++ only

**Gotcha:** Only called when the item actually changed on the server and was marked dirty.

```cpp
void FInventoryEntry::PostReplicatedChange(const FFastArraySerializer& Serializer)
{
    // Refresh the slot widget for this entry.
}
```

### PreReplicatedRemove

```cpp
void PreReplicatedRemove(const struct FFastArraySerializer& InArraySerializer)
```

Optional client callback invoked just before this item is removed.

- `InArraySerializer (const FFastArraySerializer&)`: The owning fast array serializer.

**Blueprint node:** C++ only

**Gotcha:** The item is still valid during this call, so read its data here.

```cpp
void FInventoryEntry::PreReplicatedRemove(const FFastArraySerializer& Serializer)
{
    // Remove UI for ItemId before the entry is deleted.
}
```
