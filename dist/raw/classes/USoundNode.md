# USoundNode — Unreal Engine 5.9 Class Reference

> Base class of nodes inside a Sound Cue graph, such as wave players, mixers, and random nodes.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Sound/SoundNode.h"`
- **Category:** Audio Assets, Submixes & MetaSounds
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/USoundNode/

## Overview

USoundNode is the base of the nodes that make up a USoundCue. Each node can have child nodes. At playback, the cue parses the node tree and produces wave instances. Gameplay code usually plays the cue rather than individual nodes.

**When to use:** Work with USoundNode when inspecting or extending Sound Cue graphs. For runtime playback, use USoundCue or UAudioComponent.

## Key Properties

- `ChildNodes` (`TArray<TObjectPtr<USoundNode>>`): Child nodes connected under this node.

## Core Functions

### GetMaxChildNodes

```cpp
virtual int32 GetMaxChildNodes()
```

Returns the maximum number of child nodes this node can have.

**Blueprint node:** C++ only

**Gotcha:** Leaf nodes such as wave players return 0.

```cpp
#include "Sound/SoundNode.h"

if (Node->GetMaxChildNodes() > 0)
{
    // This node can own child nodes.
}
```

### GetDuration

```cpp
virtual float GetDuration()
```

Returns the maximum duration this node will play for.

**Blueprint node:** C++ only

**Gotcha:** Random and looping nodes may report an indefinite duration.

```cpp
const float Duration = Node->GetDuration();
```

### InsertChildNode

```cpp
virtual void InsertChildNode(int32 Index)
```

Inserts a child slot at an index.

- `Index (int32)`: Child index to insert.

**Blueprint node:** C++ only (editor)

**Gotcha:** This changes graph structure and is an editor operation.

```cpp
Node->InsertChildNode(0);
```
