# UReplicationSystem — Unreal Engine 5.9 Class Reference

> Central object of the Iris replication system, managing replicated objects, filters, prioritizers, and connections.

- **Module:** `IrisCore` (`PublicDependencyModuleNames.Add("IrisCore");`)
- **Include:** `#include "Iris/ReplicationSystem/ReplicationSystem.h"`
- **Category:** Multiplayer Deep-Dive & Iris Replication
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UReplicationSystem/

## Overview

Iris is Unreal's newer replication system designed for better scalability than the classic replication path. UReplicationSystem is its main runtime object. It tracks replicated objects by handles, supports filtering (which connections receive which objects), prioritization (which objects are sent first), and replication groups. Most gameplay code does not call it directly, but advanced multiplayer games use it to control relevancy and priority at scale.

**When to use:** Use UReplicationSystem when your project enables Iris and you need custom filtering, prioritization, or diagnostics beyond default actor replication.

## Core Functions

### SetCullDistanceOverride

```cpp
void SetCullDistanceOverride(FNetRefHandle Handle, float Dist)
```

Overrides the network cull distance for a replicated object.

- `Handle (FNetRefHandle)`: Iris handle of the replicated object.
- `Dist (float)`: Cull distance in world units.

**Blueprint node:** C++ only

**Gotcha:** Iris must be enabled (net.Iris.UseIrisReplication) for this system to exist.

```cpp
#include "Iris/ReplicationSystem/ReplicationSystem.h"

if (UReplicationSystem* Iris = GetReplicationSystem())
{
    Iris->SetCullDistanceOverride(ObjectiveHandle, 50000.f);
}
```

### SetStaticPriority

```cpp
void SetStaticPriority(FNetRefHandle Handle, float Priority)
```

Assigns a fixed priority used when deciding which objects to replicate first.

- `Handle (FNetRefHandle)`: Replicated object handle.
- `Priority (float)`: Static priority value.

**Blueprint node:** C++ only

**Gotcha:** Higher priority objects are scheduled sooner when bandwidth is limited.

```cpp
Iris->SetStaticPriority(PlayerHandle, 2.0f);
Iris->SetStaticPriority(DecorHandle, 0.5f);
```

### ForceNetUpdate

```cpp
void ForceNetUpdate(FNetRefHandle Handle)
```

Requests that the object be considered for replication as soon as possible.

- `Handle (FNetRefHandle)`: Replicated object handle.

**Blueprint node:** C++ only

**Gotcha:** Similar in spirit to AActor::ForceNetUpdate() in the classic system.

```cpp
Iris->ForceNetUpdate(BombHandle);
```
