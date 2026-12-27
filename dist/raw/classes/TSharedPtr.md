# TSharedPtr — Unreal Engine 5.9 Class Reference

> Reference-counted smart pointer for non-UObject C++ classes (Slate widgets, async tasks, FStreamableHandle, custom data models).

- **Module:** `Core` (`PublicDependencyModuleNames.Add("Core");`)
- **Include:** `#include "Templates/SharedPointer.h"`
- **Category:** Core C++ Types & Smart Pointers
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/TSharedPtr/

## Overview

TSharedPtr<ObjectType, Mode> automatically frees a heap-allocated plain C++ object when the last TSharedPtr referencing it is destroyed. It is the foundation of Slate UI (SWidget), FStreamableHandle, FEnvQueryResult, and custom C++ systems that do not inherit from UObject. NEVER wrap a UObject in TSharedPtr — UObjects are managed by Unreal's Garbage Collector (use TObjectPtr / TWeakObjectPtr instead).

**When to use:** Use TSharedPtr (constructed via MakeShared<T>()) for shared ownership of plain C++ structs/classes, Slate widgets, and async handles.

## Core Functions

### MakeShared

```cpp
template<typename InObjectType, ESPMode InMode = ESPMode::ThreadSafe, typename... InArgTypes> TSharedRef<InObjectType, InMode> MakeShared(InArgTypes&&... Args)
```

Allocates the object and its reference counter in a single contiguous heap allocation and returns a non-null TSharedRef (implicitly convertible to TSharedPtr).

- `Args`: Constructor arguments forwarded to InObjectType.

**Blueprint node:** C++ only

**Gotcha:** Always prefer MakeShared<FMyData>(...) over MakeShareable(new FMyData(...)) — it halves heap allocations and improves cache locality.

```cpp
TSharedPtr<FDialogueSession> Session = MakeShared<FDialogueSession>(QuestId);
if (Session.IsValid())
{
    Session->AdvanceLine();
}
```

### IsValid

```cpp
bool IsValid() const
```

Returns true if the TSharedPtr currently points to a valid object (non-null).

**Blueprint node:** C++ only

**Gotcha:** Prefer IsValid() (or bool check) before dereferencing -> or * to avoid null-pointer crashes.

```cpp
if (LoadHandle.IsValid() && LoadHandle->IsActive())
{
    LoadHandle->CancelHandle();
}
```

### Reset

```cpp
void Reset()
```

Releases this pointer's reference, decrementing the ref count and destroying the object if it was the last owner.

**Blueprint node:** C++ only

**Gotcha:** Watch out for circular TSharedPtr references (A owns B, B owns A) — break cycles by making back-references TWeakPtr<T>.

```cpp
LoadHandle.Reset();
```
