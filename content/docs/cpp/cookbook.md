---
title: "C++ Cookbook: Recipes for Gameplay"
description: "Ten practical UE 5.9 C++ recipes: ticking actors, interaction traces, Enhanced Input, save games, timers, subsystems, projectiles, UMG widgets, gameplay tags, and soft references."
section: cpp
order: 6
level: Intermediate
tags: [cpp, cookbook, recipes, gameplay, enhanced-input, umg]
updated: "2027-01-02"
badge: "Recipes"
official:
  - title: "Class Creation Basics in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/class-creation-basics-in-unreal-engine?application_version=5.9"
  - title: "Saving and Loading Your Game in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/saving-and-loading-your-game-in-unreal-engine?application_version=5.9"
  - title: "Delegates and Lambda Functions in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/delegates-and-lambda-functions-in-unreal-engine?application_version=5.9"
---

Each recipe below is a self-contained pattern you can drop into a 5.9 module. They assume the default module is named `MyGame`. Use the **Build.cs** note in each recipe to know which module dependencies to add; keep `#include "...generated.h"` last in every reflected header, and do full rebuilds with the editor closed after adding reflected classes.

## 1. A ticking sphere actor

**Goal:** an actor with a collision sphere as its root that spins at a configurable rate. **Build.cs:** `Core`, `CoreUObject`, `Engine`.

```cpp
// SpinningSphere.h
#pragma once
#include "CoreMinimal.h"
#include "GameFramework/Actor.h"
#include "SpinningSphere.generated.h"

class USphereComponent;

UCLASS()
class MYGAME_API ASpinningSphere : public AActor
{
    GENERATED_BODY()
public:
    ASpinningSphere();
protected:
    virtual void Tick(float DeltaSeconds) override;

    UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "Sphere")
    TObjectPtr<USphereComponent> Sphere;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Sphere")
    float SpinRate = 90.0f; // degrees per second
};
```

```cpp
// SpinningSphere.cpp
#include "SpinningSphere.h"
#include "Components/SphereComponent.h"

ASpinningSphere::ASpinningSphere()
{
    PrimaryActorTick.bCanEverTick = true;

    Sphere = CreateDefaultSubobject<USphereComponent>(TEXT("Sphere"));
    Sphere->InitSphereRadius(50.0f);
    Sphere->SetCollisionProfileName(TEXT("BlockAllDynamic"));
    RootComponent = Sphere;
}

void ASpinningSphere::Tick(float DeltaSeconds)
{
    Super::Tick(DeltaSeconds);
    AddActorLocalRotation(FRotator(0.0f, SpinRate * DeltaSeconds, 0.0f));
}
```

**Pitfalls:** set `PrimaryActorTick.bCanEverTick = true` in the constructor; call `Super::Tick`; multiply by `DeltaSeconds` so speed is frame-rate independent; use `SetActorTickInterval` if you do not need every frame.

## 2. An interaction trace component

**Goal:** a reusable component that traces forward from its owner and triggers any actor implementing `IInteractable` (defined in [Delegates, Interfaces & Subsystems](doc:cpp/delegates-interfaces)). **Build.cs:** `Core`, `CoreUObject`, `Engine`.

```cpp
// InteractionComponent.h (excerpt)
UCLASS(ClassGroup = (Interaction), meta = (BlueprintSpawnableComponent))
class MYGAME_API UInteractionComponent : public UActorComponent
{
    GENERATED_BODY()
public:
    UFUNCTION(BlueprintCallable, Category = "Interaction")
    bool TryInteract();

    UPROPERTY(EditAnywhere, Category = "Interaction", meta = (ClampMin = "50.0", ClampMax = "2000.0"))
    float TraceDistance = 300.0f;
};

// InteractionComponent.cpp (excerpt)
#include "InteractionComponent.h"
#include "Interactable.h"
#include "Engine/HitResult.h"
#include "Engine/World.h"

bool UInteractionComponent::TryInteract()
{
    AActor* Owner = GetOwner();
    if (!Owner)
    {
        return false;
    }

    const FVector Start = Owner->GetActorLocation();
    const FVector End = Start + Owner->GetActorForwardVector() * TraceDistance;
    FHitResult Hit;
    FCollisionQueryParams Params(TEXT("Interact"), false, Owner);

    if (GetWorld()->LineTraceSingleByChannel(Hit, Start, End, ECC_Visibility, Params))
    {
        if (AActor* HitActor = Hit.GetActor(); HitActor && HitActor->Implements<UInteractable>())
        {
            return IInteractable::Execute_ReactToTrigger(HitActor, Owner);
        }
    }
    return false;
}
```

**Pitfalls:** the trace channel must block on the interactable's collision; pass `Owner` into `FCollisionQueryParams` so the trace ignores the caller; call `TryInteract` from an input binding or a timer, not from Tick; use `Implements<>` + `Execute_` so Blueprint-only implementers work.

## 3. Enhanced Input in C++

**Goal:** add an input mapping context in the player controller and bind a movement action on a character. **Build.cs:** add `"EnhancedInput"` to `PublicDependencyModuleNames`; ensure the **Enhanced Input** plugin is enabled in the `.uproject`/Plugins browser.

```cpp
// MyPlayerController.h (excerpt)
class UInputMappingContext;

UCLASS()
class MYGAME_API AMyPlayerController : public APlayerController
{
    GENERATED_BODY()
protected:
    UPROPERTY(EditDefaultsOnly, Category = "Input")
    TObjectPtr<UInputMappingContext> DefaultMappingContext;

    virtual void SetupInputComponent() override;
};

// MyPlayerController.cpp (excerpt)
#include "MyPlayerController.h"
#include "EnhancedInputSubsystems.h"
#include "Engine/LocalPlayer.h"
#include "InputMappingContext.h"

void AMyPlayerController::SetupInputComponent()
{
    Super::SetupInputComponent();
    if (IsLocalPlayerController() && DefaultMappingContext)
    {
        if (UEnhancedInputLocalPlayerSubsystem* Subsystem =
            ULocalPlayer::GetSubsystem<UEnhancedInputLocalPlayerSubsystem>(GetLocalPlayer()))
        {
            Subsystem->AddMappingContext(DefaultMappingContext, 0);
        }
    }
}
```

```cpp
// MyCharacter.h (excerpt)
class UInputAction;
struct FInputActionValue;

UCLASS()
class MYGAME_API AMyCharacter : public ACharacter
{
    GENERATED_BODY()
protected:
    UPROPERTY(EditDefaultsOnly, Category = "Input")
    TObjectPtr<UInputAction> MoveAction;

    virtual void SetupPlayerInputComponent(UInputComponent* PlayerInputComponent) override;
    void Move(const FInputActionValue& Value);
};

// MyCharacter.cpp (excerpt)
#include "MyCharacter.h"
#include "EnhancedInputComponent.h"
#include "InputActionValue.h"

void AMyCharacter::SetupPlayerInputComponent(UInputComponent* PlayerInputComponent)
{
    Super::SetupPlayerInputComponent(PlayerInputComponent);
    if (UEnhancedInputComponent* Input = Cast<UEnhancedInputComponent>(PlayerInputComponent))
    {
        Input->BindAction(MoveAction, ETriggerEvent::Triggered, this, &AMyCharacter::Move);
    }
}

void AMyCharacter::Move(const FInputActionValue& Value)
{
    const FVector2D Axis = Value.Get<FVector2D>();
    AddMovementInput(GetActorForwardVector(), Axis.Y);
    AddMovementInput(GetActorRightVector(), Axis.X);
}
```

**Pitfalls:** assign the mapping context and input action assets in a Blueprint subclass's defaults (or via constructor helpers) or they stay null; bind in `SetupPlayerInputComponent`, not `BeginPlay`; choose `Triggered` for continuous movement and `Started`/`Completed` for press/release actions.

## 4. Saving and loading with USaveGame

**Goal:** write and read a save object without blocking the game thread. **Build.cs:** `Core`, `CoreUObject`, `Engine`.

```cpp
// MySaveGame.h
#pragma once
#include "CoreMinimal.h"
#include "GameFramework/SaveGame.h"
#include "MySaveGame.generated.h"

UCLASS()
class MYGAME_API UMySaveGame : public USaveGame
{
    GENERATED_BODY()
public:
    UPROPERTY() FString PlayerName = TEXT("Player");
    UPROPERTY() int32 Level = 1;
    UPROPERTY() TArray<FName> CollectedItems;
};
```

```cpp
// SavePoint.cpp (excerpt)
#include "MySaveGame.h"
#include "Kismet/GameplayStatics.h"

void ASavePoint::SaveGame()
{
    if (UMySaveGame* Save = Cast<UMySaveGame>(
        UGameplayStatics::CreateSaveGameObject(UMySaveGame::StaticClass())))
    {
        Save->PlayerName = PlayerName;
        Save->Level = CurrentLevel;
        Save->CollectedItems = CollectedItems;

        FAsyncSaveGameToSlotDelegate Done;
        Done.BindUObject(this, &ASavePoint::OnSaveComplete);
        UGameplayStatics::AsyncSaveGameToSlot(Save, SaveSlotName, UserIndex, Done);
    }
}

void ASavePoint::LoadGame()
{
    if (UGameplayStatics::DoesSaveGameExist(SaveSlotName, UserIndex))
    {
        if (UMySaveGame* Save = Cast<UMySaveGame>(
            UGameplayStatics::LoadGameFromSlot(SaveSlotName, UserIndex)))
        {
            PlayerName = Save->PlayerName;
            CurrentLevel = Save->Level;
            CollectedItems = Save->CollectedItems;
        }
    }
}

void ASavePoint::OnSaveComplete(const FString& SlotName, const int32 InUserIndex, bool bSuccess)
{
    UE_LOG(LogTemp, Log, TEXT("Save %s: %s"), *SlotName, bSuccess ? TEXT("ok") : TEXT("failed"));
}
```

**Pitfalls:** only reflected, non-transient `UPROPERTY` fields on the `USaveGame` object are serialized; `SaveGameToSlot` is synchronous and fine for menus, while `AsyncSaveGameToSlot` avoids a frame hitch; the returned `USaveGame*` must be cast back; on desktop development platforms slots are `.sav` files in `Saved/SaveGames`.

## 5. Timers and delayed callbacks

**Goal:** run a function once after a delay, or repeatedly, without ticking. **Build.cs:** `Core`, `CoreUObject`, `Engine`.

```cpp
// Rift.h (excerpt)
#include "Engine/TimerHandle.h"

FTimerHandle RespawnTimer;
void Respawn();
virtual void EndPlay(const EEndPlayReason::Type EndPlayReason) override;

// Rift.cpp (excerpt)
#include "Rift.h"
#include "TimerManager.h"

void ARift::BeginPlay()
{
    Super::BeginPlay();
    // Rate, bLoop, FirstDelay: fire once after 3 seconds.
    GetWorld()->GetTimerManager().SetTimer(RespawnTimer, this, &ARift::Respawn, 3.0f, false);
}

void ARift::Respawn()
{
    UE_LOG(LogTemp, Log, TEXT("Rift respawned"));
}

void ARift::EndPlay(const EEndPlayReason::Type EndPlayReason)
{
    GetWorld()->GetTimerManager().ClearTimer(RespawnTimer);
    Super::EndPlay(EndPlayReason);
}

// Lambda variant, bound weakly to this object:
void ARift::ScheduleHint()
{
    FTimerDelegate Delegate = FTimerDelegate::CreateWeakLambda(this, [this]()
    {
        UE_LOG(LogTemp, Log, TEXT("Hint after 1.5s"));
    });
    GetWorld()->GetTimerManager().SetTimer(RespawnTimer, Delegate, 1.5f, false);
}
```

**Pitfalls:** clear timers in `EndPlay`; timers belong to the world's `FTimerManager`, so pause/game-time behavior follows the world; reusing an active [`FTimerHandle`](../../../api/classes/FTimerHandle/index.html) replaces the old timer; lambdas capturing raw `this` need `CreateWeakLambda` or a `UObject` binding.

## 6. A GameInstanceSubsystem service

**Goal:** a score service that persists across level loads and is reachable from any actor in the world. **Build.cs:** `Core`, `CoreUObject`, `Engine`.

```cpp
// ScoreSubsystem.h
#pragma once
#include "CoreMinimal.h"
#include "Subsystems/GameInstanceSubsystem.h"
#include "ScoreSubsystem.generated.h"

UCLASS()
class MYGAME_API UScoreSubsystem : public UGameInstanceSubsystem
{
    GENERATED_BODY()
public:
    virtual void Initialize(FSubsystemCollectionBase& Collection) override;
    virtual void Deinitialize() override;

    UFUNCTION(BlueprintCallable, Category = "Score")
    void AddScore(int32 Points);

    UFUNCTION(BlueprintPure, Category = "Score")
    int32 GetScore() const { return TotalScore; }

private:
    int32 TotalScore = 0;
};
```

```cpp
// ScoreSubsystem.cpp
#include "ScoreSubsystem.h"

void UScoreSubsystem::Initialize(FSubsystemCollectionBase& Collection)
{
    Super::Initialize(Collection);
    TotalScore = 0;
}

void UScoreSubsystem::Deinitialize()
{
    TotalScore = 0;
    Super::Deinitialize();
}

void UScoreSubsystem::AddScore(int32 Points)
{
    TotalScore += Points;
}

// Usage from an actor:
if (UGameInstance* GI = GetGameInstance())
{
    if (UScoreSubsystem* Score = GI->GetSubsystem<UScoreSubsystem>())
    {
        Score->AddScore(10);
    }
}
```

**Pitfalls:** never cache a `UWorld*` inside a GameInstance subsystem; the subsystem is not replicated; access it after GameInstance initialization, not in a static initializer.

## 7. Spawning a projectile with a collision callback

**Goal:** spawn an actor that flies forward, applies damage on hit, and cleans itself up. **Build.cs:** `Core`, `CoreUObject`, `Engine`.

```cpp
// Projectile.h (excerpt)
UCLASS()
class MYGAME_API AProjectile : public AActor
{
    GENERATED_BODY()
public:
    AProjectile();
protected:
    virtual void BeginPlay() override;

    UPROPERTY(VisibleAnywhere, Category = "Projectile")
    TObjectPtr<USphereComponent> CollisionSphere;

    UPROPERTY(VisibleAnywhere, Category = "Projectile")
    TObjectPtr<UProjectileMovementComponent> ProjectileMovement;

    UPROPERTY(EditDefaultsOnly, Category = "Projectile")
    float Damage = 20.0f;

    UFUNCTION()
    void OnHit(UPrimitiveComponent* HitComp, AActor* OtherActor, UPrimitiveComponent* OtherComp,
        FVector NormalImpulse, const FHitResult& Hit);
};

// Projectile.cpp (excerpt)
#include "Projectile.h"
#include "Components/SphereComponent.h"
#include "GameFramework/ProjectileMovementComponent.h"
#include "Kismet/GameplayStatics.h"

AProjectile::AProjectile()
{
    CollisionSphere = CreateDefaultSubobject<USphereComponent>(TEXT("CollisionSphere"));
    CollisionSphere->InitSphereRadius(8.0f);
    CollisionSphere->SetCollisionProfileName(TEXT("BlockAllDynamic"));
    RootComponent = CollisionSphere;

    ProjectileMovement = CreateDefaultSubobject<UProjectileMovementComponent>(TEXT("ProjectileMovement"));
    ProjectileMovement->UpdatedComponent = CollisionSphere;
    ProjectileMovement->InitialSpeed = 2500.0f;
    ProjectileMovement->MaxSpeed = 2500.0f;
    ProjectileMovement->bRotationFollowsVelocity = true;
}

void AProjectile::BeginPlay()
{
    Super::BeginPlay();
    CollisionSphere->OnComponentHit.AddDynamic(this, &AProjectile::OnHit);
    CollisionSphere->IgnoreActorWhenMoving(GetInstigator(), true);
    SetLifeSpan(5.0f);
}

void AProjectile::OnHit(UPrimitiveComponent* HitComp, AActor* OtherActor, UPrimitiveComponent* OtherComp,
    FVector NormalImpulse, const FHitResult& Hit)
{
    if (OtherActor && OtherActor != this && OtherActor != GetOwner())
    {
        UGameplayStatics::ApplyDamage(OtherActor, Damage, GetInstigatorController(), this, nullptr);
        Destroy();
    }
}

// ShooterCharacter.cpp (excerpt)
void AShooterCharacter::Fire()
{
    FActorSpawnParameters Params;
    Params.Owner = this;
    Params.Instigator = GetInstigator();
    Params.SpawnCollisionHandlingOverride = ESpawnActorCollisionHandlingMethod::AlwaysSpawn;

    const FVector Muzzle = GetActorLocation() + GetActorForwardVector() * 80.0f;
    GetWorld()->SpawnActor<AProjectile>(ProjectileClass, Muzzle, GetActorRotation(), Params);
}
```

**Pitfalls:** `ProjectileMovement->UpdatedComponent` must point at the root collision; spawn with `Owner`/`Instigator` set and ignore the instigator so it cannot hit the shooter on frame one; a collision profile that ignores the world stops the hit callback from ever firing; keep `Damage` editable and spawn the class from a `TSubclassOf<AProjectile>` property.

## 8. A UMG widget C++ base

**Goal:** a C++ `UUserWidget` base with a bound health bar that Blueprint designers lay out visually. **Build.cs:** add `"UMG"`; add `"Slate"` and `"SlateCore"` if you also use Slate types directly.

```cpp
// HealthWidget.h
#pragma once
#include "CoreMinimal.h"
#include "Blueprint/UserWidget.h"
#include "HealthWidget.generated.h"

class UProgressBar;

UCLASS(Blueprintable)
class MYGAME_API UHealthWidget : public UUserWidget
{
    GENERATED_BODY()
public:
    UFUNCTION(BlueprintCallable, Category = "UI")
    void SetHealth(float Current, float Max);

protected:
    UPROPERTY(meta = (BindWidget))
    TObjectPtr<UProgressBar> HealthBar;
};
```

```cpp
// HealthWidget.cpp
#include "HealthWidget.h"
#include "Components/ProgressBar.h"

void UHealthWidget::SetHealth(float Current, float Max)
{
    if (HealthBar)
    {
        HealthBar->SetPercent(Max > 0.0f ? Current / Max : 0.0f);
    }
}
```

```cpp
// Creating and showing the widget from a Character or PlayerController
UPROPERTY(EditDefaultsOnly, Category = "UI")
TSubclassOf<UHealthWidget> HealthWidgetClass;

if (APlayerController* PC = Cast<APlayerController>(GetController()))
{
    if (UHealthWidget* Widget = CreateWidget<UHealthWidget>(PC, HealthWidgetClass))
    {
        Widget->AddToViewport();
        Widget->SetHealth(75.0f, 100.0f);
    }
}
```

**Pitfalls:** the Blueprint widget must contain a `UProgressBar` named **HealthBar** or the widget Blueprint fails to compile with a BindWidget error; create the widget with `CreateWidget` (never `NewObject`) and hand it the player controller or world; point `HealthWidgetClass` at a Blueprint subclass so `BindWidget` resolves.

## 9. Gameplay tag and interface check

**Goal:** test a hierarchical `FGameplayTag` and a `UINTERFACE` contract before affecting an actor. **Build.cs:** add `"GameplayTags"`; include `"GameplayTagContainer.h"`.

```cpp
// StunTrap.h (excerpt)
UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Stun")
FGameplayTag StunTag;

UFUNCTION(BlueprintCallable, Category = "Stun")
bool TryStun(AActor* Target, const FGameplayTagContainer& TargetTags);

// StunTrap.cpp
#include "Interactable.h"
#include "GameplayTagContainer.h"

bool AStunTrap::TryStun(AActor* Target, const FGameplayTagContainer& TargetTags)
{
    if (!Target || !StunTag.IsValid() || !Target->Implements<UInteractable>())
    {
        return false;
    }
    if (!TargetTags.HasTag(StunTag)) // "State.Stunned" also matches "State.Stunned.Duration"
    {
        return false;
    }
    return IInteractable::Execute_ReactToTrigger(Target, this);
}
```

Define tags in **Project Settings → Gameplay Tags** (or `Config/DefaultGameplayTags.ini`) before referencing them as assets, then pick `StunTag` in the Details panel or a Blueprint default. `HasTag` matches parent tags; `HasTagExact` requires an exact match. `FGameplayTag::RequestGameplayTag(FName("State.Stunned"))` exists for code that runs after the tag manager is initialized; check `IsValid()` before using the result.

**Pitfalls:** an unregistered tag is invalid and silently fails `IsValid()`; never build `FGameplayTag` values in a hot loop; `Implements<UInteractable>()` + `Execute_` works for both C++ and Blueprint implementers, while `Cast<IInteractable>` only sees C++ implementations.

## 10. Soft reference loading

**Goal:** reference a large optional asset without loading it with the actor. **Build.cs:** `Core`, `CoreUObject`, `Engine`.

```cpp
// TrophyCase.h (excerpt)
UPROPERTY(EditDefaultsOnly, Category = "Assets")
TSoftObjectPtr<UStaticMesh> PreviewMesh;

void ATrophyCase::LoadPreviewMesh()
{
    if (UStaticMesh* Mesh = PreviewMesh.LoadSynchronous())
    {
        MeshComponent->SetStaticMesh(Mesh);
    }
}
```

For a non-blocking load, call `UAssetManager::GetStreamableManager().RequestAsyncLoad(PreviewMesh.ToSoftObjectPath(), FStreamableDelegate::CreateUObject(this, &ATrophyCase::OnPreviewMeshLoaded));` and read the asset with `PreviewMesh.Get()` in the callback. Include `"Engine/AssetManager.h"` and `"Engine/StreamableManager.h"`.

**Pitfalls:** `LoadSynchronous` blocks the game thread and can hitch; `Get()` returns null until the asset is loaded; the asset can be garbage-collected unless a `UPROPERTY` or a live `FStreamableHandle` keeps it referenced; moving or renaming the asset breaks string paths unless redirectors fix them.

## Module cheat sheet

| Feature | `PublicDependencyModuleNames` additions |
|---|---|
| Enhanced Input | `"EnhancedInput"` |
| UMG / widgets | `"UMG"`, `"Slate"`, `"SlateCore"` |
| Gameplay tags | `"GameplayTags"` |
| Gameplay Ability System | `"GameplayAbilities"`, `"GameplayTags"` |
| AI and navigation | `"AIModule"`, `"NavigationSystem"` |
| Niagara | `"Niagara"` |
| JSON | `"Json"`, `"JsonUtilities"` |

For the underlying mechanics, read [Reflection: UCLASS, UPROPERTY, UFUNCTION & UHT](doc/cpp/reflection-and-macros), [Delegates, Interfaces & Subsystems](doc/cpp/delegates-interfaces), and [Saving & Loading](doc/gameplay/save-load). For input asset setup, see [Enhanced Input in 5.9](doc/gameplay/enhanced-input).
