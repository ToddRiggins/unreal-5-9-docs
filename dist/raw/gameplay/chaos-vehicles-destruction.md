# Chaos Vehicles & Physics Destruction in UE 5.9

> Build drivable vehicles and destructible environments in UE 5.9: AWheeledVehiclePawn, Chaos wheels & suspension, Geometry Collections, Field Systems, and Physics Control.

Canonical URL: https://toddriggins.github.io/unreal-5-9-docs/dist/docs/gameplay/chaos-vehicles-destruction/
Section: Gameplay Systems
Updated: 2026-12-28

Unreal Engine 5.9's **Chaos** physics solver powers far more than rigid-body collisions: it ships a dedicated **Chaos Vehicles** simulation, **Chaos Destruction** (fractured Geometry Collections driven by Field Systems), and **Physics Control** for responsive active ragdolls and hit reactions.

Every Unreal Engine class below links to its [Class & Module Reference](../../../api/classes/index.html) page.

## 1. Module & Plugin Setup

Enable the plugins you need in **Edit → Plugins**:
- **ChaosVehiclesPlugin** (for wheeled vehicles)
- **ChaosEditor / Fracture** (for fracturing static meshes into Geometry Collections in the Editor)
- **PhysicsControl** (for active ragdolls & spring-driven physical animation)

Add the corresponding modules to `YourProject.Build.cs`:

```csharp
PublicDependencyModuleNames.AddRange(new string[] {
    "Core",
    "CoreUObject",
    "Engine",
    "EnhancedInput",
    "ChaosVehicles",      // AWheeledVehiclePawn, UChaosWheeledVehicleMovementComponent, UChaosVehicleWheel
    "GeometryCollectionEngine", // UGeometryCollectionComponent, UChaosDestructionListener
    "FieldSystemEngine",  // UFieldSystemComponent
    "PhysicsControl"      // UPhysicsControlComponent
});
```

---

## 2. Setting Up a Drivable Chaos Vehicle

A Chaos vehicle consists of three cooperating classes:

| Class | Role |
| --- | --- |
| [AWheeledVehiclePawn](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/AWheeledVehiclePawn/) | Base pawn owning the vehicle Skeletal Mesh and movement component |
| [UChaosWheeledVehicleMovementComponent](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UChaosWheeledVehicleMovementComponent/) | Engine torque curve, transmission/gears, differential, aerodynamics, and wheel array |
| [UChaosVehicleWheel](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UChaosVehicleWheel/) | Per-wheel config (Front vs Rear Blueprints): radius, width, suspension max raise/drop, friction multiplier, steering/handbrake flags |

### Key Rigging & Tuning Rules
1. **Skeletal Mesh Orientation:** Vehicle chassis must face **+X** with **+Z** up, and each wheel bone's pivot must sit at the exact center of the wheel with zeroed rotation.
2. **Physics Asset:** Give the chassis a clean convex hull box (raised slightly off the ground so it doesn't scrape), and set wheel bodies to **Kinematic** or disable wheel-vs-chassis self-collision—Chaos Vehicles casts its own wheel suspension sweeps.
3. **Front vs Rear Wheel Classes:** Create two [UChaosVehicleWheel](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UChaosVehicleWheel/) subclasses:
   - `BP_Wheel_Front`: `bAffectedBySteering = true`, `MaxSteerAngle = 45.f`, `bAffectedByHandbrake = false`.
   - `BP_Wheel_Rear`: `bAffectedBySteering = false`, `bAffectedByHandbrake = true`, `bAffectedByEngine = true` (for RWD) or both (for AWD).

### Wiring Enhanced Input in C++

```cpp
// SportsCarPawn.h
#pragma once

#include "CoreMinimal.h"
#include "WheeledVehiclePawn.h"
#include "InputActionValue.h"
#include "SportsCarPawn.generated.h"

class UInputAction;

UCLASS()
class MYGAME_API ASportsCarPawn : public AWheeledVehiclePawn
{
    GENERATED_BODY()

protected:
    virtual void SetupPlayerInputComponent(UInputComponent* PlayerInputComponent) override;

    UPROPERTY(EditDefaultsOnly, Category = "Input")
    TObjectPtr<UInputAction> ThrottleAction;

    UPROPERTY(EditDefaultsOnly, Category = "Input")
    TObjectPtr<UInputAction> BrakeAction;

    UPROPERTY(EditDefaultsOnly, Category = "Input")
    TObjectPtr<UInputAction> SteerAction;

    UPROPERTY(EditDefaultsOnly, Category = "Input")
    TObjectPtr<UInputAction> HandbrakeAction;

private:
    void OnThrottle(const FInputActionValue& Value);
    void OnBrake(const FInputActionValue& Value);
    void OnSteer(const FInputActionValue& Value);
    void OnHandbrake(const FInputActionValue& Value);
};
```

```cpp
// SportsCarPawn.cpp
#include "SportsCarPawn.h"
#include "ChaosWheeledVehicleMovementComponent.h"
#include "EnhancedInputComponent.h"

void ASportsCarPawn::SetupPlayerInputComponent(UInputComponent* PlayerInputComponent)
{
    Super::SetupPlayerInputComponent(PlayerInputComponent);

    if (UEnhancedInputComponent* EIC = Cast<UEnhancedInputComponent>(PlayerInputComponent))
    {
        EIC->BindAction(ThrottleAction, ETriggerEvent::Triggered, this, &ASportsCarPawn::OnThrottle);
        EIC->BindAction(ThrottleAction, ETriggerEvent::Completed, this, &ASportsCarPawn::OnThrottle);
        EIC->BindAction(BrakeAction, ETriggerEvent::Triggered, this, &ASportsCarPawn::OnBrake);
        EIC->BindAction(BrakeAction, ETriggerEvent::Completed, this, &ASportsCarPawn::OnBrake);
        EIC->BindAction(SteerAction, ETriggerEvent::Triggered, this, &ASportsCarPawn::OnSteer);
        EIC->BindAction(SteerAction, ETriggerEvent::Completed, this, &ASportsCarPawn::OnSteer);
        EIC->BindAction(HandbrakeAction, ETriggerEvent::Started, this, &ASportsCarPawn::OnHandbrake);
        EIC->BindAction(HandbrakeAction, ETriggerEvent::Completed, this, &ASportsCarPawn::OnHandbrake);
    }
}

void ASportsCarPawn::OnThrottle(const FInputActionValue& Value)
{
    if (auto* MoveComp = Cast<UChaosWheeledVehicleMovementComponent>(GetVehicleMovementComponent()))
    {
        MoveComp->SetThrottleInput(Value.Get<float>());
    }
}

void ASportsCarPawn::OnBrake(const FInputActionValue& Value)
{
    if (auto* MoveComp = Cast<UChaosWheeledVehicleMovementComponent>(GetVehicleMovementComponent()))
    {
        MoveComp->SetBrakeInput(Value.Get<float>());
    }
}

void ASportsCarPawn::OnSteer(const FInputActionValue& Value)
{
    if (auto* MoveComp = Cast<UChaosWheeledVehicleMovementComponent>(GetVehicleMovementComponent()))
    {
        MoveComp->SetSteeringInput(Value.Get<float>());
    }
}

void ASportsCarPawn::OnHandbrake(const FInputActionValue& Value)
{
    if (auto* MoveComp = Cast<UChaosWheeledVehicleMovementComponent>(GetVehicleMovementComponent()))
    {
        MoveComp->SetHandbrakeInput(Value.Get<bool>());
    }
}
```

:::tip Debugging Chaos Vehicles in PIE
Open the console (`~`) and run `showdebug VEHICLE` to overlay live wheel suspension rays, tire slip angles, RPM, gear, and torque curves right on the viewport.
:::

---

## 3. Chaos Destruction: Geometry Collections & Field Systems

Chaos Destruction turns ordinary static meshes into fractured, multi-level destructible assets:

1. **Fracture in the Editor:** Select a Static Mesh in the level, open **Fracture Mode** (`Shift + 6`), click **New** to create a `UGeometryCollection` asset, and apply **Uniform Voronoi** (or Clustered/Planar) fracturing.
2. **Spawn & Simulate:** Place the asset in your level (or attach a [UGeometryCollectionComponent](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UGeometryCollectionComponent/) in C++). Configure **Damage Threshold** per cluster level so small bumps don't shatter the whole wall.
3. **Trigger Destruction with Field Systems:** Instead of manually pushing chunks, apply a transient **Strain Field** (to break bonds) + **Radial Impulse** via [UFieldSystemComponent](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UFieldSystemComponent/):

```cpp
#include "Field/FieldSystemComponent.h"
#include "Field/FieldSystemNodes.h"

void TriggerExplosionField(UFieldSystemComponent* FieldComp, const FVector& ImpactPoint, float Radius)
{
    if (!FieldComp) return;

    // 1. Apply External Strain to break Geometry Collection cluster bonds
    URadialFalloff* StrainFalloff = NewObject<URadialFalloff>(FieldComp);
    StrainFalloff->SetRadialFalloff(
        500000.f, 0.f, 1.f, 0.f, Radius, ImpactPoint, EFieldFalloffType::Field_FallOff_Linear);
    FieldComp->ApplyPhysicsField(true, EFieldPhysicsType::Field_ExternalClusterStrain, nullptr, StrainFalloff);

    // 2. Push fractured pieces outward
    URadialVector* OutwardImpulse = NewObject<URadialVector>(FieldComp);
    OutwardImpulse->SetRadialVector(1200.f, ImpactPoint);
    FieldComp->ApplyPhysicsField(true, EFieldPhysicsType::Field_LinearVelocity, nullptr, OutwardImpulse);
}
```

4. **React to Break Events:** Attach a [UChaosDestructionListener](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UChaosDestructionListener/) (or bind `OnChaosBreakEvent` on [UGeometryCollectionComponent](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UGeometryCollectionComponent/)) to spawn Niagara dust/debris VFX and impact audio at the exact fracture locations.

---

## 4. Active Physics: `UPhysicsControlComponent` & `UPhysicalAnimationComponent`

For characters and articulated props that react dynamically to explosions, melee hits, or vehicle collisions without going full limp ragdoll:

- **[UPhysicsControlComponent](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UPhysicsControlComponent/):** Modern UE 5.9 spring-damper control framework. Lets you drive specific bone sets (arms, torso, head) toward animation targets in world space or parent-bone space, tune linear/angular strength per limb, and smoothly blend into/out of hit reactions.
- **[UPhysicalAnimationComponent](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UPhysicalAnimationComponent/):** Lightweight profile-based physical blending on a Skeletal Mesh below a chosen bone (e.g., `ApplyPhysicalAnimationProfileBelow(TEXT("spine_01"), ...)`).
- **Supporting Physics Building Blocks:** Use [UPhysicsConstraintComponent](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UPhysicsConstraintComponent/) for hinges/doors/ropes, [UPhysicsThrusterComponent](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UPhysicsThrusterComponent/) for rockets/hovercraft impulses, and [FCollisionQueryParams](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/FCollisionQueryParams/) for custom suspension or impact line traces against [UPrimitiveComponent](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UPrimitiveComponent/).


### Suspension, Torque Curve & Differential Quick Tuning

Most "floaty" or "uncontrollable" Chaos vehicles come down to four settings on [UChaosWheeledVehicleMovementComponent](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UChaosWheeledVehicleMovementComponent/) and [UChaosVehicleWheel](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UChaosVehicleWheel/):

- **Center of Mass (`COMNudge`):** Lower the Z value slightly (e.g., `(0, 0, -25)`) so the car resists rolling over during hard corners without inflating tire friction artificially.
- **Engine Torque Curve:** Give the curve meaningful low-end torque (1000–2500 RPM) so the vehicle accelerates crisply from a standstill, tapering near `MaxRPM` to make gear shifts feel distinct.
- **Differential Type:** Choose **Rear Wheel Drive** for drifting/oversteer, **Front Wheel Drive** for stable understeer, or **All Wheel Drive** (`FrontRearSplit = 0.5`) for off-road grip.
- **Suspension Spring Rate & Damping:** Match `SpringRate` to chassis mass (heavier trucks need higher stiffness) and keep `SuspensionDampingRatio` around `0.4–0.6` so wheels settle after landing jumps instead of bouncing endlessly.

### Chaos Destruction Performance & Sleeping Tips

- **Enable Debris Removal / Sleeping:** On [UGeometryCollectionComponent](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UGeometryCollectionComponent/), enable **Removal on Sleep** or configure **Sleep Threshold** so settled rubble stops consuming Chaos solver time after a few seconds.
- **Use Anchor Fields for Foundations:** Place an `FS_AnchorField` (a [UFieldSystemComponent](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UFieldSystemComponent/) setting `Field_DynamicState` to Static) around the base of destructible buildings so walls stay grounded until hit rather than collapsing under their own weight on `BeginPlay`.
- **Keep Fracture Levels Practical:** Two to three cluster levels (whole wall → large chunks → small bricks) give dramatic progressive destruction without spawning thousands of tiny convex hulls on a single explosion.

## Where to go next

- [Physics & Collision](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/gameplay/physics-collision/) — collision channels, traces, and Chaos fundamentals.
- [Enhanced Input in 5.9](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/gameplay/enhanced-input/) — input mapping contexts, triggers, and modifiers for vehicles.
- [Skeletal Meshes & Physics Assets](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/animation/skeletal-mesh/) — authoring clean Physics Assets for vehicles and characters.
