# FStateTreeConditionCommonBase — Unreal Engine 5.9 Class Reference

> Base struct for StateTree conditions that decide whether a transition or enter condition passes.

- **Module:** `StateTreeModule` (`PublicDependencyModuleNames.Add("StateTreeModule");`)
- **Include:** `#include "StateTreeConditionBase.h"`
- **Category:** StateTree & PCG Deep-Dive
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FStateTreeConditionCommonBase/

## Overview

Conditions are tests such as "health below 30%" or "has gameplay tag". FStateTreeConditionCommonBase is the common base for engine conditions (like gameplay tag matches) and for custom C++ conditions. A condition implements TestCondition(), returning true or false. Conditions can be inverted and combined with AND/OR in the StateTree editor.

**When to use:** Derive from FStateTreeConditionCommonBase to add custom C++ checks that control StateTree transitions.

## Key Properties

- `bInvert` (`bool`): Inverts the condition result.
- `Operand` (`EStateTreeExpressionOperand`): How this condition combines with the previous one (And/Or).

## Core Functions

### TestCondition

```cpp
virtual bool TestCondition(FStateTreeExecutionContext& Context) const
```

Returns true if the condition passes.

- `Context (FStateTreeExecutionContext&)`: Execution context used to read instance and external data.

**Blueprint node:** C++ only

**Gotcha:** Keep conditions cheap; they can be evaluated often.

```cpp
#include "StateTreeConditionBase.h"

USTRUCT(meta = (DisplayName = "Health Below"))
struct FStateTreeHealthBelowCondition : public FStateTreeConditionCommonBase
{
    GENERATED_BODY()

    virtual bool TestCondition(FStateTreeExecutionContext& Context) const override
    {
        const FInstanceDataType& Data = Context.GetInstanceData<FInstanceDataType>(*this);
        return Data.CurrentHealth < Data.Threshold;
    }
};
```
