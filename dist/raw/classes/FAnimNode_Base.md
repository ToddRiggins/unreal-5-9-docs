# FAnimNode_Base — Unreal Engine 5.9 Class Reference

> Base struct for Anim Graph nodes. Custom animation nodes override its initialize, update, and evaluate functions.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Animation/AnimNodeBase.h"`
- **Category:** Animation Assets, Blend Spaces & Anim Nodes
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FAnimNode_Base/

## Overview

FAnimNode_Base is the base of Anim Blueprint nodes, including sequence players, blend spaces, and custom nodes. It is a plain struct, not a UObject. The animation system calls Initialize_AnyThread, Update_AnyThread, and Evaluate_AnyThread, and those calls can run on worker threads. Custom nodes usually also have an editor graph node wrapper.

**When to use:** Derive from FAnimNode_Base, or a more specific node base, when you write a custom Anim Graph node in C++. Gameplay code should talk to UAnimInstance instead of driving nodes directly.

## Key Properties

- `InitialUpdateFunction` (`FAnimNodeFunctionRef`): Optional function called when the node is initialized.
- `BecomeRelevantFunction` (`FAnimNodeFunctionRef`): Optional function called when the node becomes relevant.
- `UpdateFunction` (`FAnimNodeFunctionRef`): Optional function called when the node is updated.

## Core Functions

### Initialize_AnyThread

```cpp
virtual void Initialize_AnyThread(const FAnimationInitializeContext& Context)
```

Initializes the node. May run on a worker thread.

- `Context (const FAnimationInitializeContext&)`: Initialization context, including the anim instance proxy.

**Blueprint node:** C++ only (can run off the game thread)

**Gotcha:** Do not touch game-thread-only UObjects here unless they are safe to access.

```cpp
#include "Animation/AnimNodeBase.h"

void FAnimNode_MyCustom::Initialize_AnyThread(const FAnimationInitializeContext& Context)
{
    FAnimNode_Base::Initialize_AnyThread(Context);
}
```

### Update_AnyThread

```cpp
virtual void Update_AnyThread(const FAnimationUpdateContext& Context)
```

Updates node weights and time. May run on a worker thread.

- `Context (const FAnimationUpdateContext&)`: Update context with delta time and blend weight.

**Blueprint node:** C++ only (can run off the game thread)

**Gotcha:** Keep this cheap; it runs for every relevant node.

```cpp
void FAnimNode_MyCustom::Update_AnyThread(const FAnimationUpdateContext& Context)
{
    FAnimNode_Base::Update_AnyThread(Context);
}
```

### Evaluate_AnyThread

```cpp
virtual void Evaluate_AnyThread(FPoseContext& Output)
```

Evaluates the node and writes the output pose.

- `Output (FPoseContext&)`: Pose to fill in.

**Blueprint node:** C++ only (can run off the game thread)

**Gotcha:** Component-space nodes override EvaluateComponentSpace_AnyThread instead.

```cpp
void FAnimNode_MyCustom::Evaluate_AnyThread(FPoseContext& Output)
{
    Output.ResetToRefPose();
}
```
