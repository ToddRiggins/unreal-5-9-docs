# UBlueprintGeneratedClass — Unreal Engine 5.9 Class Reference

> The runtime UClass produced when a Blueprint compiles—holding VM bytecode, component templates, and CDO defaults in packaged builds.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "Engine/BlueprintGeneratedClass.h"`
- **Category:** Reflection, Compilation & Blueprint Interop
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UBlueprintGeneratedClass/

## Overview

When you press Compile in the Blueprint Editor (or cook assets for a build), the Kismet/Blueprint compiler turns your visual node graph into a UBlueprintGeneratedClass. In a cooked game build, the editor-only UBlueprint asset and visual UEdGraph nodes are stripped away, leaving UBlueprintGeneratedClass as the lightweight runtime class that spawns actors, instantiates components via SimpleConstructionScript, and executes Blueprint bytecode.

**When to use:** Use UBlueprintGeneratedClass when inspecting whether a class came from a Blueprint, auditing cooked Blueprint assets, or understanding how Blueprint actors construct components at runtime.

## Key Properties

- `SimpleConstructionScript` (`TObjectPtr<USimpleConstructionScript>`): Template tree of components added in the Blueprint Components panel.
- `InheritableComponentHandler` (`TObjectPtr<UInheritableComponentHandler>`): Stores overrides for components inherited from a parent Blueprint class.

## Core Functions

### GetAuthoritativeClass

```cpp
UClass* GetAuthoritativeClass()
```

Returns the live compiled class to use at runtime (resolving any skeleton class during editor compilation).

**Blueprint node:** N/A (C++ reflection)

**Gotcha:** In the editor, a Blueprint temporarily has a skeleton class (SKEL_) during editing; always spawn from the authoritative generated class.

```cpp
UClass* SpawnClass = CandidateClass;
if (UBlueprintGeneratedClass* BPGC = Cast<UBlueprintGeneratedClass>(CandidateClass))
{
    SpawnClass = BPGC->GetAuthoritativeClass();
}
```

### BindDynamicDelegates

```cpp
static void BindDynamicDelegates(const UClass* InClass, UObject* InInstance)
```

Wires up component event bindings declared in the Blueprint graph (such as OnComponentBeginOverlap) on a newly created instance.

- `InClass (const UClass*)`: The Blueprint generated class containing delegate binding records.
- `InInstance (UObject*)`: The actor or object instance receiving the bindings.

**Blueprint node:** N/A (Engine runtime)

**Gotcha:** Unreal calls this automatically during actor spawning; you only call it manually in custom object-instantiation pipelines.

```cpp
if (const UBlueprintGeneratedClass* BPGC = Cast<UBlueprintGeneratedClass>(Actor->GetClass()))
{
    UE_LOG(LogTemp, Log, TEXT("%s is a Blueprint subclass of %s"),
        *BPGC->GetName(), *BPGC->GetSuperClass()->GetName());
}
```

### CreateComponentsForActor

```cpp
void CreateComponentsForActor(AActor* Actor) const
```

Runs the Blueprint SimpleConstructionScript to instantiate and attach Blueprint-added components on an actor.

- `Actor (AActor*)`: The actor instance whose Blueprint components are being created.

**Blueprint node:** N/A (Engine runtime)

**Gotcha:** C++ constructor components (CreateDefaultSubobject) run before SimpleConstructionScript components.

```cpp
if (const UBlueprintGeneratedClass* BPGC = Cast<UBlueprintGeneratedClass>(ActorClass))
{
    const int32 NumNodes = BPGC->SimpleConstructionScript
        ? BPGC->SimpleConstructionScript->GetAllNodes().Num() : 0;
    UE_LOG(LogTemp, Log, TEXT("BP component nodes: %d"), NumNodes);
}
```

### GetDebugData

```cpp
FBlueprintDebugData& GetDebugData()
```

Editor-only accessor for mapping Blueprint bytecode offsets back to visual graph nodes for breakpoints and stack traces.

**Blueprint node:** N/A (Editor debugging)

**Gotcha:** Wrapped in WITH_EDITORONLY_DATA—debug node mappings are stripped when cooking a Shipping build.

```cpp
#if WITH_EDITORONLY_DATA
if (UBlueprintGeneratedClass* BPGC = Cast<UBlueprintGeneratedClass>(Actor->GetClass()))
{
    const bool bHasDebug = BPGC->GetDebugData().IsValid();
    UE_LOG(LogTemp, Log, TEXT("Blueprint debug map valid: %d"), bHasDebug);
}
#endif
```
