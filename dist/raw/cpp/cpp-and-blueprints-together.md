# Using C++ and Blueprints Together (Hybrid Workflow)

> Practical UE 5.9 guide to combining C++ and Blueprints: C++ base to Blueprint child inheritance, two-way calls, safe UPROPERTY exposure, UMG BindWidget, reparenting, and Core Redirects.

Canonical URL: https://toddriggins.github.io/unreal-5-9-docs/dist/docs/cpp/cpp-and-blueprints-together/
Section: C++ Programming
Updated: 2026-12-28

Unreal Engine 5.9 is designed to be used as a **hybrid engine**: C++ handles core systems, math, data structures, and performance-critical loops, while Blueprints handle asset wiring, level scripting, visual feedback, and rapid designer tuning. You get the best of both worlds when C++ defines the **contract and heavy lifting** and Blueprints act as **lightweight subclasses and event consumers**.

Every Unreal Engine class referenced below links directly to its [Class & Module Reference](../../../api/classes/index.html) page so you can look up signatures, gotchas, and extra snippets as you go.

## Classes Used in This Guide

| Role | Unreal Engine Class | Module | How It Bridges C++ & Blueprints |
| --- | --- | --- | --- |
| **Actor Base** | [AActor](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/AActor/) | `Engine` | Native C++ gameplay base that Blueprint child classes inherit from |
| **Reusable Logic** | [UActorComponent](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UActorComponent/) | `Engine` | Modular C++ component (like health or inventory) attached to any Blueprint actor |
| **Static Helpers** | [UBlueprintFunctionLibrary](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UBlueprintFunctionLibrary/) | `Engine` | Exposes global C++ static helper functions as Blueprint nodes everywhere |
| **Class Descriptor** | [UClass](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UClass/) | `CoreUObject` | Runtime type referenced by `TSubclassOf<T>` when C++ spawns Blueprint subclasses |
| **Compiled Blueprint** | [UBlueprintGeneratedClass](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UBlueprintGeneratedClass/) | `Engine` | Runtime `UClass` produced when a Blueprint compiles |
| **Cross-Hierarchy Contract** | [UInterface](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UInterface/) | `CoreUObject` | Lets C++ call methods on Blueprint-only actors without hard casts |
| **Data Containers** | [UDataAsset](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UDataAsset/) / [UPrimaryDataAsset](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UPrimaryDataAsset/) | `Engine` | Designer-editable asset records created in the Content Browser and read by C++ |
| **UI Base** | [UUserWidget](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UUserWidget/) | `UMG` | C++ widget base bound to Blueprint Designer layouts via `BindWidget` |
| **Reflected Enum** | [UEnum](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UEnum/) | `CoreUObject` | `UENUM(BlueprintType)` metadata shared by C++ switch logic and Blueprint pins |

---

## 1. The Golden Inheritance Rule: C++ Base → Blueprint Child

The single most important rule in Unreal's hybrid workflow is **one-way inheritance**:

- **Blueprints can inherit from C++ classes** (for example, `BP_HeroCharacter` inherits from `AHeroCharacter`).
- **C++ cannot `#include` or inherit from a Blueprint asset.** Blueprints are content assets (`.uasset`) compiled by the editor, whereas C++ is compiled into native machine code before any content assets are loaded.

Because C++ cannot name `BP_Fireball` directly in source code, Unreal gives you four clean patterns so C++ can still spawn, configure, and talk to Blueprint assets without brittle hardcoded paths:

| Pattern | Type to Use in C++ | Best For |
| --- | --- | --- |
| **Hard class reference** | `TSubclassOf<AProjectileBase>` | Spawning a Blueprint subclass assigned by a designer in the Details panel |
| **Lazy / async class reference** | `TSoftClassPtr<AProjectileBase>` | Large Blueprint classes (bosses, levels, heavy VFX) loaded on demand via `FStreamableManager` |
| **Designer-authored data** | `TObjectPtr<UWeaponDataAsset>` | Shared tuning stats, icons, and meshes in a [UDataAsset](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UDataAsset/) or [UPrimaryDataAsset](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UPrimaryDataAsset/) |
| **Decoupled contract** | [UInterface](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UInterface/) + `IInteractable::Execute_...` | Talking to any Blueprint actor that implements an interface, even if it does not share a C++ parent |

### Spawning a Blueprint Subclass from C++

Expose a `TSubclassOf<T>` property (backed by [UClass](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UClass/)) on your C++ base class, assign your Blueprint child class (`BP_Fireball`) in the Blueprint Defaults panel, and spawn it cleanly in C++:

```cpp
// HeroCharacter.h
#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Character.h"
#include "HeroCharacter.generated.h"

class AProjectileBase;
class UWeaponDataAsset;

UCLASS()
class MYGAME_API AHeroCharacter : public ACharacter
{
    GENERATED_BODY()

public:
    /** Assigned in BP_HeroCharacter Defaults (e.g., BP_Fireball). */
    UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category = "Combat")
    TSubclassOf<AProjectileBase> ProjectileClass;

    /** Soft reference for heavy Blueprints loaded on demand. */
    UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category = "Combat")
    TSoftClassPtr<AProjectileBase> UltimateProjectileClass;

    /** Designer-tuned Data Asset shared across weapons. */
    UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category = "Combat")
    TObjectPtr<UWeaponDataAsset> DefaultWeaponData;

    UFUNCTION(BlueprintCallable, Category = "Combat")
    AProjectileBase* FireProjectile();
};
```

```cpp
// HeroCharacter.cpp
#include "HeroCharacter.h"
#include "ProjectileBase.h"

AProjectileBase* AHeroCharacter::FireProjectile()
{
    if (!ProjectileClass || !GetWorld())
    {
        return nullptr;
    }

    FActorSpawnParameters Params;
    Params.Owner = this;
    Params.Instigator = this;

    const FVector SpawnLoc = GetActorLocation() + GetActorForwardVector() * 100.f;
    return GetWorld()->SpawnActor<AProjectileBase>(ProjectileClass, SpawnLoc, GetActorRotation(), Params);
}
```

### Talking to Blueprint-Only Actors via `UInterface`

When C++ needs to trigger behavior on an actor that might be **pure Blueprint** (such as a lever, chest, or door), define a [UInterface](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UInterface/) in C++ and invoke it with the generated `Execute_` helper:

```cpp
// Interactable.h
#pragma once

#include "CoreMinimal.h"
#include "UObject/Interface.h"
#include "Interactable.generated.h"

UINTERFACE(MinimalAPI, BlueprintType)
class UInteractable : public UInterface
{
    GENERATED_BODY()
};

class MYGAME_API IInteractable
{
    GENERATED_BODY()

public:
    /** Implementable in C++ (_Implementation) OR in any Blueprint via Class Settings -> Interfaces. */
    UFUNCTION(BlueprintNativeEvent, BlueprintCallable, Category = "Interaction")
    void OnInteract(APawn* InstigatorPawn);
};
```

```cpp
// Calling from C++ (works for BOTH C++ and Blueprint-only implementers!)
if (HitActor && HitActor->Implements<UInteractable>())
{
    IInteractable::Execute_OnInteract(HitActor, this);
}
```

> **Important:** Never use `Cast<IInteractable>(HitActor)` if Blueprints are allowed to implement the interface—`Cast` returns `nullptr` for Blueprint-only implementations. Always check `Implements<UInteractable>()` and call `IInteractable::Execute_OnInteract(...)`.

---

## 2. Calling in Both Directions

Once your C++ base class and Blueprint child class are wired together, you have three clean ways to pass control between them.

### Blueprint → C++ (`BlueprintCallable`, `BlueprintPure`, `UBlueprintFunctionLibrary`)

- **`BlueprintCallable`**: Adds an execution pin (white arrow). Use for actions that mutate state, spawn actors, or trigger side effects.
- **`BlueprintPure`**: No execution pin—evaluated on demand when another node reads its output. Keep pure functions **fast and side-effect-free**, because Blueprint may evaluate them once per connected output wire.
- **[UBlueprintFunctionLibrary](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UBlueprintFunctionLibrary/)**: A class of `static` `UFUNCTION`s available as global nodes in every Blueprint graph in your project.

```cpp
// MyGameBlueprintLibrary.h
#pragma once

#include "CoreMinimal.h"
#include "Kismet/BlueprintFunctionLibrary.h"
#include "MyGameBlueprintLibrary.generated.h"

UCLASS()
class MYGAME_API UMyGameBlueprintLibrary : public UBlueprintFunctionLibrary
{
    GENERATED_BODY()

public:
    /** Pure math helper—no execution pin, safe to call from any Blueprint. */
    UFUNCTION(BlueprintPure, Category = "MyGame|Math")
    static float ComputeCritDamage(float BaseDamage, float CritMultiplier, bool bIsCrit);
};
```

### C++ → Blueprint (`BlueprintImplementableEvent` vs. `BlueprintNativeEvent`)

When C++ owns the core gameplay trigger (for example, taking damage or finishing a reload) and wants Blueprints to play VFX, sounds, camera shakes, or custom overrides:

- **`BlueprintImplementableEvent`**: Declared in C++ with **no C++ body**. If a Blueprint does not implement the event, calling it from C++ is a harmless no-op.
- **`BlueprintNativeEvent`**: Declared in C++ with a **default C++ fallback** named `<FunctionName>_Implementation`. A Blueprint child can override the event completely, or call **`Parent: <FunctionName>`** to run the C++ default and add Blueprint polish on top.

```cpp
// HealthComponent.h
#pragma once

#include "CoreMinimal.h"
#include "Components/ActorComponent.h"
#include "HealthComponent.generated.h"

DECLARE_DYNAMIC_MULTICAST_DELEGATE_ThreeParams(
    FOnHealthChangedSignature,
    float, NewHealth,
    float, MaxHealth,
    float, Delta
);

UCLASS(ClassGroup=(Custom), meta=(BlueprintSpawnableComponent))
class MYGAME_API UHealthComponent : public UActorComponent
{
    GENERATED_BODY()

public:
    /** Blueprints can bind to this event from any Event Graph or UMG Widget. */
    UPROPERTY(BlueprintAssignable, Category = "Health|Events")
    FOnHealthChangedSignature OnHealthChanged;

    /** Blueprint-only polish hook (no C++ body required). */
    UFUNCTION(BlueprintImplementableEvent, Category = "Health|Events")
    void OnDeathEffects();

    /** C++ provides default behavior in OnDamaged_Implementation; Blueprint can override and call Parent. */
    UFUNCTION(BlueprintNativeEvent, BlueprintCallable, Category = "Health")
    void OnDamaged(float DamageAmount, AActor* DamageCauser);
    virtual void OnDamaged_Implementation(float DamageAmount, AActor* DamageCauser);

private:
    UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category = "Health", meta = (AllowPrivateAccess = "true", ClampMin = "1.0"))
    float MaxHealth = 100.f;

    UPROPERTY(VisibleInstanceOnly, BlueprintReadOnly, Category = "Health", meta = (AllowPrivateAccess = "true"))
    float CurrentHealth = 100.f;
};
```

```cpp
// HealthComponent.cpp
#include "HealthComponent.h"

void UHealthComponent::OnDamaged_Implementation(float DamageAmount, AActor* DamageCauser)
{
    if (DamageAmount <= 0.f || CurrentHealth <= 0.f)
    {
        return;
    }

    const float OldHealth = CurrentHealth;
    CurrentHealth = FMath::Clamp(CurrentHealth - DamageAmount, 0.f, MaxHealth);
    OnHealthChanged.Broadcast(CurrentHealth, MaxHealth, CurrentHealth - OldHealth);

    if (CurrentHealth <= 0.f)
    {
        OnDeathEffects(); // Calls Blueprint event if implemented
    }
}
```

### Blueprint Diagram: Overriding a C++ `BlueprintNativeEvent` with `Parent`

In a Blueprint subclass of a C++ actor (or component), right-click the event name under **My Blueprint → Functions → Override**, implement your Blueprint visuals, and right-click the event node → **Add Call to Parent Function** so the C++ `_Implementation` still runs:

```blueprint
{
  "id": "cpp-bp-native-event-override",
  "graph": "Event Graph (BP_HeroCharacter)",
  "gapX": 64,
  "rowGap": 34,
  "title": "Overriding a C++ BlueprintNativeEvent (OnDamaged) in a Blueprint child class and calling Parent: OnDamaged",
  "caption": "Blueprint child class overriding the C++ BlueprintNativeEvent OnDamaged: Parent: OnDamaged runs the native C++ OnDamaged_Implementation first, then Blueprint spawns hit VFX and plays a sound.",
  "nodes": [
    {"id":"ev","type":"event","title":"Event OnDamaged","subtitle":"Override of C++ BlueprintNativeEvent","col":0,"row":0,"outputs":["exec","float:Damage Amount","actor:Damage Causer"]},
    {"id":"parent","type":"function","title":"Parent: OnDamaged","subtitle":"Calls C++ OnDamaged_Implementation","col":1,"row":0,"inputs":["exec","float:Damage Amount","actor:Damage Causer"],"outputs":["exec"]},
    {"id":"loc","type":"pure","title":"Get Actor Location","col":1,"row":1,"outputs":["vector:Return Value"]},
    {"id":"vfx","type":"function","title":"Spawn System at Location","subtitle":"Niagara Hit Spark","col":2,"row":0,"inputs":["exec","object:System Template=NS_HitSpark","vector:Location"],"outputs":["exec"]},
    {"id":"sfx","type":"function","title":"Play Sound 2D","subtitle":"Hit Feedback SFX","col":3,"row":0,"inputs":["exec","object:Sound=MS_HitImpact"],"outputs":["exec"]}
  ],
  "links": [
    "ev -> parent",
    "ev.damageamount -> parent.damageamount",
    "ev.damagecauser -> parent.damagecauser",
    "parent -> vfx",
    "loc.returnvalue -> vfx.location",
    "vfx -> sfx"
  ],
  "comments": [
    {"title": "1. Run C++ Core Logic via Parent Call", "nodes": ["ev", "parent"], "color": "#2563eb"},
    {"title": "2. Layer Blueprint VFX & Audio Polish", "nodes": ["vfx", "sfx"], "color": "#d97706"}
  ]
}
```

### Decoupled Events: `BlueprintAssignable` Multicast Delegates

When a UMG HUD widget, audio manager, or level trigger wants to react to a C++ state change without C++ knowing who is listening, declare a `DECLARE_DYNAMIC_MULTICAST_DELEGATE_*` and expose it with `UPROPERTY(BlueprintAssignable)`. Any Blueprint can bind a Custom Event to it cleanly:

```blueprint
{
  "id": "cpp-bp-delegate-bind",
  "graph": "Event Graph (WBP_PlayerHUD)",
  "gapX": 62,
  "rowGap": 74,
  "title": "Binding a C++ BlueprintAssignable dynamic multicast delegate (OnHealthChanged) in a UMG Widget Blueprint",
  "caption": "Event Construct grabs the player's UHealthComponent and binds a Blueprint Custom Event to the C++ BlueprintAssignable delegate OnHealthChanged, updating the health bar only when health actually changes (zero per-frame Tick polling).",
  "nodes": [
    {"id":"cons","type":"event","title":"Event Construct","col":1,"row":0,"outputs":["exec"]},
    {"id":"pawn","type":"pure","title":"Get Owning Player Pawn","col":0,"row":1,"outputs":["actor:Return Value"]},
    {"id":"comp","type":"pure","title":"Get Component","subtitle":"UHealthComponent","col":1,"row":1,"inputs":["actor:Target","class:Class=HealthComp"],"outputs":["component:Return"]},
    {"id":"bind","type":"function","title":"Bind Event to OnHealthChanged","subtitle":"C++ BlueprintAssignable Delegate","col":2,"row":0,"inputs":["exec","component:Target","delegate:Event"],"outputs":["exec"]},
    {"id":"ce","type":"event","title":"HandleHealthChanged","subtitle":"Custom Event","col":1,"row":2,"outputs":["exec","delegate:Output Delegate","float:New Health","float:Max Health","float:Delta"]},
    {"id":"div","type":"pure","title":"Divide (float)","col":2,"row":3,"inputs":["float:A","float:B"],"outputs":["float:Return Value"]},
    {"id":"bar","type":"function","title":"Set Percent","subtitle":"HealthProgressBar","col":3,"row":2,"inputs":["exec","float:In Percent"],"outputs":["exec"]}
  ],
  "links": [
    "cons -> bind",
    "pawn.returnvalue -> comp.target",
    "comp.return -> bind.target",
    "ce.outputdelegate -> bind.event",
    "ce -> bar",
    "ce.newhealth -> div.a",
    "ce.maxhealth -> div.b",
    "div.returnvalue -> bar.inpercent"
  ],
  "comments": [
    {"title": "Subscribe Once on Widget Construct", "nodes": ["cons", "pawn", "comp", "bind"], "color": "#059669"},
    {"title": "Event-Driven UI Update (No Tick)", "nodes": ["ce", "div", "bar"], "color": "#7c3aed"}
  ]
}
```

---

## 3. Exposing Data & Tuning Safely

Good hybrid architecture keeps C++ invariants protected while giving designers clean sliders, dropdowns, and checkboxes in the Details panel.

### Property Specifier Cheat Sheet

| Specifier Combination | Where You Can Edit It | Blueprint Graph Access | Typical Use |
| --- | --- | --- | --- |
| `EditDefaultsOnly, BlueprintReadOnly` | Blueprint Class Defaults only | Read-only (Get node) | Tuning constants (`MaxHealth`, `ProjectileClass`, `MoveSpeed`) |
| `EditInstanceOnly, BlueprintReadOnly` | Placed instances in a level only | Read-only | Per-level links (target door, patrol spline, trigger tag) |
| `EditAnywhere, BlueprintReadWrite` | Class Defaults & level instances | Get & Set nodes | Prototyping or designer-driven mutable settings |
| `VisibleAnywhere, BlueprintReadOnly` | Visible (grayed out) in Details | Read-only | Subobject component pointers (`TObjectPtr<UStaticMeshComponent>`) |
| `meta = (AllowPrivateAccess = "true")` | Any of the above on `private:` fields | Keeps C++ encapsulation | Exposing private C++ fields to Blueprints without making them `public:` |

### Sharing Custom Structs and Enums (`USTRUCT` & `UENUM`)

Mark structs and enums with `BlueprintType` so designers can build arrays, DataTables, and Switch nodes directly from your C++ types (backed by [UStruct](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UStruct/) and [UEnum](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UEnum/)):

```cpp
UENUM(BlueprintType)
enum class EElementType : uint8
{
    Physical UMETA(DisplayName = "Physical"),
    Fire     UMETA(DisplayName = "Fire"),
    Frost    UMETA(DisplayName = "Frost"),
    Shock    UMETA(DisplayName = "Shock")
};

USTRUCT(BlueprintType)
struct FDamagePacket
{
    GENERATED_BODY()

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Combat")
    float Amount = 10.f;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Combat")
    EElementType Element = EElementType::Physical;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Combat")
    bool bCanCrit = true;
};
```

### Binding UMG Designer Widgets to C++ (`BindWidget`)

For UI, the cleanest hybrid pattern is a C++ [UUserWidget](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UUserWidget/) base class paired with a Widget Blueprint child (`WBP_PlayerHUD`). Designers arrange layout, fonts, and animations in the UMG Designer; C++ binds directly to named widgets with `meta = (BindWidget)`:

```cpp
#include "Blueprint/UserWidget.h"
#include "Components/ProgressBar.h"
#include "Components/TextBlock.h"

UCLASS()
class MYGAME_API UPlayerHUDWidget : public UUserWidget
{
    GENERATED_BODY()

public:
    UFUNCTION(BlueprintCallable, Category = "HUD")
    void UpdateHealth(float Current, float Max);

protected:
    /** Must match a ProgressBar named "HealthBar" in WBP_PlayerHUD. */
    UPROPERTY(meta = (BindWidget))
    TObjectPtr<UProgressBar> HealthBar;

    /** Optional widget—compiles cleanly even if a variant HUD omits it. */
    UPROPERTY(meta = (BindWidgetOptional))
    TObjectPtr<UTextBlock> HealthLabel;
};
```

---

## 4. Reparenting, Core Redirects & Iteration Workflow

### Reparenting an Existing Blueprint onto a New C++ Class

You do not have to start in C++ on day one. A very common UE 5.9 workflow is prototyping an actor in Blueprints and later moving its heavy logic into C++:

1. Create a C++ class inheriting from the Blueprint's current parent (for example, `AActor` or `ACharacter`).
2. Add your C++ `UPROPERTY`s and `UFUNCTION`s, close the editor, and compile from your IDE.
3. Open your Blueprint in Unreal Editor, click **Class Settings** on the toolbar, and change **Parent Class** to your new C++ class.
4. Compile and save the Blueprint, then delete any duplicate Blueprint variables/functions now provided by C++.

### Preventing Broken Blueprints with `[CoreRedirects]`

If you rename a C++ class, `UPROPERTY`, `UFUNCTION`, or `UENUM` that Blueprints already reference, those Blueprints will show compiler errors or lose serialized default values unless you add a **Core Redirect** in `Config/DefaultEngine.ini`. Core Redirects tell Unreal's asset loader how to remap old [UPackage](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UPackage/) and reflection paths automatically:

```ini
; Config/DefaultEngine.ini
[CoreRedirects]
+ClassRedirects=(OldName="/Script/MyGame.AEnemyGrunt",NewName="/Script/MyGame.AEnemyCharacter")
+PropertyRedirects=(OldName="/Script/MyGame.UHealthComponent.HP",NewName="/Script/MyGame.UHealthComponent.CurrentHealth")
+FunctionRedirects=(OldName="/Script/MyGame.UHealthComponent.Hurt",NewName="/Script/MyGame.UHealthComponent.OnDamaged")
+EnumRedirects=(OldName="/Script/MyGame.EDamageKind",NewName="/Script/MyGame.EElementType")
```

Once all Blueprints have been opened and resaved with the new names (or resaved via the `ResavePackages` commandlet), you can remove temporary redirects.

### Live Coding vs. Full IDE Rebuild

Knowing when to press **Live Coding (`Ctrl+Alt+F11`)** versus closing Unreal Editor and building from Visual Studio / Rider saves hours of subtle bugs:

| Change You Made | Safe with Live Coding? | Why |
| --- | --- | --- |
| Editing logic inside an existing `.cpp` function body | **Yes** | Patching function instructions does not change reflected object memory layout |
| Adding/removing `UPROPERTY`, `UFUNCTION`, or `UCLASS` | **Close editor & build in IDE** | UHT changes reflected class layout and CDO serialization; Live Coding patches can confuse Blueprints |
| Adding a new `.h`/`.cpp` class or changing `.Build.cs` | **Close editor & build in IDE** | Module tables and generated headers must be freshly compiled and linked |
| Editing Blueprint nodes or default values | **Press Compile (`F7`) in BP Editor** | Recompiles the [UBlueprintGeneratedClass](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UBlueprintGeneratedClass/) immediately |

---

## See Also

- [How C++ & Blueprints Compile Into a Build](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/build/how-cpp-and-blueprints-compile/) — trace both pipelines from source files to `.exe` and `.pak`/IoStore.
- [Reflection: UCLASS, UPROPERTY, UFUNCTION & UHT](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/cpp/reflection-and-macros/) — full specifier reference and UHT header rules.
- [Delegates, Interfaces & Subsystems](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/cpp/delegates-interfaces/) — deep dive on multicast delegates, native vs. dynamic bindings, and subsystems.
- [Side-by-Side Blueprint ↔ C++ Pattern Cookbook](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/gameplay/blueprint-cpp-cookbook/) — compare equivalent gameplay patterns in Blueprint vs. C++.
- [UE 5.9 Specifier Finder](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/reference/specifier-finder/) — interactive search and copyable C++ snippets for 70 `UPROPERTY`, `UFUNCTION`, `UCLASS`, `USTRUCT`, and `meta=(...)` specifiers.
- [Unreal C++, UHT & Linker Error Decoder](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/build/cpp-error-decoder/) — interactive lookup for 36 common UHT, `LNK2019`, C++ compile, runtime crash, and UMG errors with copyable fixes.
