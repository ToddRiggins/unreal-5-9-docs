# UBTFunctionLibrary — Unreal Engine 5.9 Class Reference

> Static helper functions that let a Behavior Tree node read, write, and clear the Blackboard values selected for that node.

- **Module:** `AIModule` (`PublicDependencyModuleNames.Add("AIModule");`)
- **Include:** `#include "BehaviorTree/BTFunctionLibrary.h"`
- **Category:** AI Controllers, Perception Setup & Behavior Tree Assets
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UBTFunctionLibrary/

## Overview

Behavior Tree nodes often expose an FBlackboardKeySelector, which lets a designer choose a memory key in the node's details. UBTFunctionLibrary uses that selector to access the Blackboard of the AI running the node. For example, a patrol task can read the selected patrol location, and an attack task can increment a counter or clear the target after the enemy escapes. In Blueprint, these functions are available inside Behavior Tree nodes and automatically use the current node.

**When to use:** Use UBTFunctionLibrary inside Behavior Tree nodes that work with Blackboard key selectors. Use UBlackboardComponent when working directly with a controller's Blackboard by key name.

## Core Functions

### GetOwnersBlackboard

```cpp
static UBlackboardComponent* GetOwnersBlackboard(UBTNode* NodeOwner)
```

Returns the Blackboard component belonging to the AI that is running the given node.

- `NodeOwner`: Behavior Tree node whose AI memory should be retrieved.

**Blueprint node:** Get Owners Blackboard

```cpp
#include "BehaviorTree/BTFunctionLibrary.h"
#include "BehaviorTree/BlackboardComponent.h"

bool NodeHasMemoryKey(UBTNode* Node, FName KeyName)
{
    UBlackboardComponent* Blackboard = Node ? UBTFunctionLibrary::GetOwnersBlackboard(Node) : nullptr;
    return Blackboard && Blackboard->GetBlackboardAsset()
        && Blackboard->GetBlackboardAsset()->GetKeyID(KeyName) != FBlackboard::InvalidKey;
}
```

### GetOwnerComponent

```cpp
static UBehaviorTreeComponent* GetOwnerComponent(UBTNode* NodeOwner)
```

Returns the Behavior Tree component that owns and runs the given node.

**Blueprint node:** Get Owner Component

```cpp
#include "BehaviorTree/BTFunctionLibrary.h"
#include "BehaviorTree/BTNode.h"
#include "BehaviorTree/BehaviorTreeComponent.h"

UBehaviorTreeComponent* GetRunningTree(UBTNode* Node)
{
    return Node ? UBTFunctionLibrary::GetOwnerComponent(Node) : nullptr;
}
```

### GetBlackboardValueAsActor

```cpp
static AActor* GetBlackboardValueAsActor(UBTNode* NodeOwner, const FBlackboardKeySelector& Key)
```

Reads the selected Blackboard key as an actor. Companion functions read other types, including bool, int, float, string, name, vector, and rotator.

- `NodeOwner`: Behavior Tree node reading the value.
- `Key`: Selector identifying the Blackboard key.

**Blueprint node:** Get Blackboard Value as Actor

**Gotcha:** Choose a key whose type matches the getter.

```cpp
#include "BehaviorTree/BTFunctionLibrary.h"

AActor* ReadAttackTarget(UBTNode* Node, const FBlackboardKeySelector& TargetKey)
{
    if (!Node || !UBTFunctionLibrary::GetOwnersBlackboard(Node)) return nullptr;
    return UBTFunctionLibrary::GetBlackboardValueAsActor(Node, TargetKey);
}
```

### SetBlackboardValueAsVector

```cpp
static void SetBlackboardValueAsVector(UBTNode* NodeOwner, const FBlackboardKeySelector& Key, FVector Value)
```

Writes a vector to the selected Blackboard key, such as the location the AI should investigate.

**Blueprint node:** Set Blackboard Value as Vector

```cpp
#include "BehaviorTree/BTFunctionLibrary.h"
#include "GameFramework/Actor.h"

void RememberActorLocation(UBTNode* Node, const FBlackboardKeySelector& LocationKey, const AActor* Target)
{
    if (Node && Target && UBTFunctionLibrary::GetOwnersBlackboard(Node))
    {
        UBTFunctionLibrary::SetBlackboardValueAsVector(Node, LocationKey, Target->GetActorLocation());
    }
}
```

### SetBlackboardValueAsInt

```cpp
static void SetBlackboardValueAsInt(UBTNode* NodeOwner, const FBlackboardKeySelector& Key, int32 Value)
```

Writes an integer to the selected Blackboard key.

**Blueprint node:** Set Blackboard Value as Int

```cpp
#include "BehaviorTree/BTFunctionLibrary.h"

void AdvancePatrolIndex(UBTNode* Node, const FBlackboardKeySelector& IndexKey, int32 NumPoints)
{
    if (!Node || NumPoints <= 0 || !UBTFunctionLibrary::GetOwnersBlackboard(Node)) return;
    const int32 Current = UBTFunctionLibrary::GetBlackboardValueAsInt(Node, IndexKey);
    const int32 Next = (Current >= 0 && Current < NumPoints - 1) ? Current + 1 : 0;
    UBTFunctionLibrary::SetBlackboardValueAsInt(Node, IndexKey, Next);
}
```

### ClearBlackboardValue

```cpp
static void ClearBlackboardValue(UBTNode* NodeOwner, const FBlackboardKeySelector& Key)
```

Resets the selected key to the unset value appropriate for its type.

**Blueprint node:** Clear Blackboard Value

**Gotcha:** ClearBlackboardValue replaces the deprecated ClearBlackboardValueAsVector.

```cpp
#include "BehaviorTree/BTFunctionLibrary.h"

void ForgetTarget(UBTNode* Node, const FBlackboardKeySelector& TargetKey)
{
    if (Node && UBTFunctionLibrary::GetOwnersBlackboard(Node))
    {
        UBTFunctionLibrary::ClearBlackboardValue(Node, TargetKey);
    }
}
```
