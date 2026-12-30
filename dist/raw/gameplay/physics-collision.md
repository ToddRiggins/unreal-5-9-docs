# Physics & Collision

> Unreal Engine 5.9 collision and physics: channels, profiles, responses, traces, sweeps, overlaps, hit events, rigid bodies, physics materials, constraints, and collision debugging.

Canonical URL: https://toddriggins.github.io/unreal-5-9-docs/dist/docs/gameplay/physics-collision/
Section: Gameplay Systems
Updated: 2026-12-30

Collision in Unreal Engine is built on layers: every primitive component has an **object type**, a set of **responses** to every collision channel, a **collision enabled** mode, and a representation in the physics scene. Two things then become possible: **queries** (traces, sweeps, overlaps) asking the world what is at a point, and **simulation** (rigid bodies, constraints, forces) where Chaos moves objects and reports contacts.

Most collision bugs come from one of two things: a trace using the wrong channel/object type, or an event not firing because the component is not set up to generate it. This page gives you the vocabulary, the settings, and working C++ and Blueprint recipes for both.

## Primitives and collision representations

| Component | Shape | Typical use |
| --- | --- | --- |
| `UBoxComponent` | OBB | Doors, platforms, trigger boxes |
| `USphereComponent` | Sphere | Pickups, projectiles, spherical triggers |
| `UCapsuleComponent` | Capsule | Character root collision |
| `UStaticMeshComponent` / `USkeletalMeshComponent` | Simple + complex | World geometry, props, animated bodies |
| `UStaticMeshComponent` (simulating) | Simple only | Physics props — simulation uses simple shapes |

**Simple collision** is the low-poly shape authored on the mesh (boxes, spheres, capsules, convex hulls). **Complex collision** is the render triangle mesh itself. Queries use simple collision by default; setting `bTraceComplex = true` (or `bTraceComplex` on a Blueprint trace node) makes a trace hit per-triangle complex collision, which is more accurate and much more expensive. Physics simulation always uses simple collision. Per-poly collision is suitable for static world geometry, not for moving props; use **Use Complex as Simple Collision** only when you knowingly accept the cost.

## Channels, object types, responses, profiles

- **Object type** answers "what is this?" — one of `ECC_WorldStatic`, `ECC_WorldDynamic`, `ECC_Pawn`, `ECC_PhysicsBody`, `ECC_Vehicle`, `ECC_Destructible`, `ECC_Visibility`, `ECC_Camera`, or a custom **Object Channel** defined in **Project Settings > Collision**.
- **Collision responses** answer "how do I react to channel X?" — `Block` (`ECR_Block`), `Overlap` (`ECR_Overlap`), or `Ignore` (`ECR_Ignore`). The matrix is symmetric in effect: the stricter of the two responses wins (`Block > Overlap > Ignore`). A blocking trace needs the other component to treat your channel as Block.
- **Trace channels** are the channels a trace queries: `Visibility`, `Camera`, and custom **Trace Channels** (`ECC_GameTraceChannel1` through `ECC_GameTraceChannel18`). Object types and trace channels share the same enum space but are configured as different kinds in Project Settings.
- **Profiles** are named presets bundling object type, enabled mode, and responses (e.g. `NoCollision`, `BlockAll`, `BlockAllDynamic`, `OverlapAll`, `OverlapAllDynamic`, `PhysicsActor`, `Pawn`, `Trigger`). Assign with `SetCollisionProfileName`.

**Collision Enabled** (`ECollisionEnabled::Type`) decides *which* systems see the component:

| Mode | Queries (traces/overlaps) | Physics simulation |
| --- | --- | --- |
| `NoCollision` | No | No |
| `QueryOnly` | Yes | No |
| `PhysicsOnly` | No | Yes |
| `QueryAndPhysics` | Yes | Yes |

Changing a profile can silently change the enabled mode. A trigger volume is `QueryOnly` with `Overlap` responses; a simulated prop is `QueryAndPhysics` (usually `PhysicsActor` or `BlockAllDynamic`).

```cpp
// C++ setup in a constructor or BeginPlay
SphereComponent->SetCollisionProfileName(TEXT("BlockAllDynamic"));
BoxComponent->SetCollisionEnabled(ECollisionEnabled::QueryOnly);
BoxComponent->SetCollisionObjectType(ECC_WorldDynamic);
BoxComponent->SetCollisionResponseToChannel(ECC_Pawn, ECR_Overlap);
BoxComponent->SetCollisionResponseToChannel(ECC_Visibility, ECR_Ignore);
BoxComponent->SetGenerateOverlapEvents(true);
```

## Traces, sweeps, and overlaps

Two query families exist:

- **By Channel** (`ECC_Visibility`, `ECC_Camera`, `ECC_GameTraceChannel1...`) — asks "is there a blocker along this trace channel?" Use this for visibility, weapons, interaction rays.
- **By Object Type** (`FCollisionObjectQueryParams` with `ECC_Pawn`, `ECC_WorldDynamic`, etc.) — asks "find things whose object type is in this list." Use this for gameplay queries such as "find nearby enemies" or "what interactables are in this cone?".

The `UWorld` query functions (all verified in 5.9 `World.h`):

| Function | Use |
| --- | --- |
| `LineTraceSingleByChannel(OutHit, Start, End, Channel, Params)` | One hit along a ray |
| `LineTraceMultiByChannel(OutHits, Start, End, Channel, Params)` | Every hit along a ray |
| `SweepSingleByChannel(OutHit, Start, End, Rot, Channel, Shape, Params)` | One hit while moving a shape (sphere/box/capsule) |
| `SweepMultiByChannel(OutHits, ...)` | Every hit along a shape sweep |
| `OverlapMultiByObjectType(OutOverlaps, Pos, Rot, ObjectQueryParams, Shape, Params)` | All overlapping components matching object types |
| `OverlapMultiByChannel(OutOverlaps, Pos, Rot, Channel, Shape, Params)` | All overlaps matching a channel's responses |
| `LineTraceSingleByProfile` / `SweepSingleByProfile` | Query using a named collision profile |

`FCollisionQueryParams` carries the query context: trace tag, `bTraceComplex`, `bReturnPhysicalMaterial`, and ignored actors (`AddIgnoredActor(this)`, `AddIgnoredActors(...)`). `FCollisionShape::MakeSphere(Radius)`, `MakeBox(HalfExtent)`, and `MakeCapsule(Radius, HalfHeight)` build shapes for sweeps/overlaps.

### The C++ way

```cpp
#include "Engine/World.h"
#include "CollisionQueryParams.h"
#include "CollisionShape.h"
#include "DrawDebugHelpers.h"

void AMyWeapon::TraceShot(const FVector& Start, const FVector& End, AActor* IgnoredActor)
{
    FHitResult Hit;
    FCollisionQueryParams Params(FName(TEXT("WeaponTrace")), /*bTraceComplex*/ false, IgnoredActor);

    const bool bHit = GetWorld()->LineTraceSingleByChannel(
        Hit, Start, End, ECC_GameTraceChannel1 /*Weapon*/, Params);

    DrawDebugLine(GetWorld(), Start, End, bHit ? FColor::Red : FColor::Green, false, 1.f, 0, 1.f);

    if (bHit)
    {
        UE_LOG(LogTemp, Log, TEXT("Hit %s at %s"), *GetNameSafe(Hit.GetActor()), *Hit.ImpactPoint.ToString());
    }
}

void AMyActor::SweepForBlockers(const FVector& Start, const FVector& End)
{
    FHitResult Hit;
    FCollisionQueryParams Params(FName(TEXT("Sweep")), false, this);
    const bool bHit = GetWorld()->SweepSingleByChannel(
        Hit, Start, End, FQuat::Identity, ECC_Pawn, FCollisionShape::MakeSphere(24.f), Params);
    // ...
}

void AMyActor::FindNearbyTargets(const FVector& Origin)
{
    TArray<FOverlapResult> Overlaps;
    FCollisionObjectQueryParams ObjectParams;
    ObjectParams.AddObjectTypesToQuery(ECC_Pawn);
    ObjectParams.AddObjectTypesToQuery(ECC_WorldDynamic);

    FCollisionQueryParams Params(FName(TEXT("AoEOverlap")), false, this);
    GetWorld()->OverlapMultiByObjectType(
        Overlaps, Origin, FQuat::Identity, ObjectParams, FCollisionShape::MakeSphere(500.f), Params);

    for (const FOverlapResult& Overlap : Overlaps)
    {
        if (AActor* Actor = Overlap.GetActor())
        {
            UE_LOG(LogTemp, Log, TEXT("In range: %s"), *Actor->GetName());
        }
    }
}
```

### The Blueprint way

1. On the **Event Graph**, drag off a world context and search for the trace node you need: **Line Trace By Channel**, **Line Trace Multi By Channel**, **Sphere Trace By Channel**, **Box Trace By Channel**, **Capsule Trace By Channel**, or the **... Trace For Objects** variants.
2. Set **Start** and **End** (or spawn location + direction multiplied by distance), choose the **Trace Channel** (or object types for the *For Objects* variants), and enable **Trace Complex** only if you need per-poly hits.
3. Add **self** to **Actors to Ignore** for the common "ignore myself" case.
4. Set **Draw Debug Type** to `For Duration` / `Persistent` while tuning, then set it back to `None` for shipping.
5. For overlaps, use **Sphere Overlap Actors**, **Box Overlap Actors**, **Capsule Overlap Components**, or **Component Overlap Actors/Components**; these take filter classes and object-type arrays.
6. Use the out `Out Hit` pins: `Hit Actor`, `Hit Component`, `Impact Point`, `Impact Normal`, `Bone Name`, `Phys Material`.

```blueprint
{
  "id": "overlap-query",
  "graph": "Event Graph",
  "gapX": 40,
  "title": "Explode custom event: Sphere Overlap Actors around the actor's location finds Pawns within 500 units, ignoring self, and For Each Loop applies 40 damage to each",
  "caption": "An overlap query instead of a trace: Sphere Overlap Actors returns every actor of the listed Object Types (here Pawn) inside a 500 cm sphere, with self in Actors to Ignore; For Each Loop then calls Apply Damage on each one. Nothing needs to move for a query — unlike overlap events.",
  "nodes": [
    {"id":"ev","type":"event","title":"Explode","subtitle":"Custom Event","col":0,"outputs":["exec"]},
    {"id":"slf","type":"variable","title":"Self","col":0,"dy":150,"outputs":["actor"]},
    {"id":"loc","type":"pure","title":"Get Actor Location","subtitle":"Target is Actor","col":1,"dy":80,"inputs":["object:Target=self"],"outputs":["vector:Return Value"]},
    {"id":"ot","type":"pure","title":"Make Array","col":1,"dy":16,"inputs":["enum:[0]=Pawn"],"outputs":["enum[]:Array"]},
    {"id":"ign","type":"pure","title":"Make Array","col":1,"dy":16,"inputs":["actor:[0]"],"outputs":["actor[]:Array"]},
    {"id":"ovl","type":"function","title":"Sphere Overlap Actors","subtitle":"Target is Kismet System Library","col":2,"inputs":["exec","vector:Sphere Pos","float:Sphere Radius=500.0","enum[]:Object Types","class:Actor Class Filter","actor[]:Actors to Ignore"],"outputs":["exec","actor[]:Out Actors","bool:Return Value"]},
    {"id":"loop","type":"flow","title":"For Each Loop","col":3,"inputs":["exec","actor[]:Array"],"outputs":["exec:Loop Body","actor:Array Element","int:Array Index","exec:Completed"]},
    {"id":"dmg","type":"function","title":"Apply Damage","subtitle":"Target is Gameplay Statics","col":4,"inputs":["exec","actor:Damaged Actor","float:Base Damage=40.0","object:Event Instigator","actor:Damage Causer=self","class:Damage Type Class"],"outputs":["exec","float:Return Value"]}
  ],
  "links": ["ev -> ovl","loc.returnvalue -> ovl.spherepos","ot.array -> ovl.objecttypes","slf.out -> ign.0","ign.array -> ovl.actorstoignore","ovl -> loop","ovl.outactors -> loop.array","loop.loopbody -> dmg","loop.arrayelement -> dmg.damagedactor"]
}
```

For quick visual debugging in C++, `DrawDebugLine`, `DrawDebugSphere`, `DrawDebugBox`, and `DrawDebugString` live in `DrawDebugHelpers.h`; the Blueprint-exposed equivalents are `UKismetSystemLibrary::DrawDebugLine/Sphere/Box/String`. Remember that `DrawDebug*` is development-only (compiled out or stripped in shipping) and can be costly per frame.

## Contact events: hit and overlap

Two different event models exist and they are often confused:

- **Overlap events** (`OnComponentBeginOverlap` / `OnComponentEndOverlap`) fire when two components' responses resolve to **Overlap** and both generate overlap events (`SetGenerateOverlapEvents(true)`, default on for most primitives). Overlap events require at least one of the two components to have a moving/updated transform or `UpdateOverlaps` called.
- **Hit events** (`OnComponentHit`) fire on physical **blocking** contacts, and only when simulation generates hit events (`SetNotifyRigidBodyCollision(true)`, shown as **Simulation Generates Hit Events** on a simulating body).

The delegate signatures are fixed; a handler with the wrong signature fails to bind with `AddDynamic`:

```cpp
// Hit: five parameters
UFUNCTION()
void OnBodyHit(UPrimitiveComponent* HitComponent, AActor* OtherActor,
               UPrimitiveComponent* OtherComp, FVector NormalImpulse, const FHitResult& Hit);

// Begin overlap: six parameters
UFUNCTION()
void OnBeginOverlap(UPrimitiveComponent* OverlappedComponent, AActor* OtherActor,
                    UPrimitiveComponent* OtherComp, int32 OtherBodyIndex,
                    bool bFromSweep, const FHitResult& SweepResult);

// End overlap: four parameters
UFUNCTION()
void OnEndOverlap(UPrimitiveComponent* OverlappedComponent, AActor* OtherActor,
                  UPrimitiveComponent* OtherComp, int32 OtherBodyIndex);
```

```cpp
// Bind in BeginPlay (or in the constructor for always-on, server-only logic)
MyMesh->SetNotifyRigidBodyCollision(true);
MyMesh->OnComponentHit.AddDynamic(this, &AMyProjectile::OnBodyHit);
TriggerBox->OnComponentBeginOverlap.AddDynamic(this, &AMyTrigger::OnBeginOverlap);
```

In Blueprint, select the component, click **+** next to **On Component Hit** / **On Component Begin Overlap** / **On Component End Overlap** in the Details panel (or right-click the component in the Components panel > Add Event). For "Simulation Generates Hit Events", enable **Simulation Generates Hit Events** on the component's Physics settings.

In multiplayer, bind gameplay-relevant hit/overlap handlers on the server (`GetLocalRole() == ROLE_Authority` or `HasAuthority()`) and replicate the consequences, as the official multiplayer projectile example does. Cosmetic-only effects can run on clients.

```blueprint
{
  "id": "hit-impulse",
  "graph": "Event Graph",
  "gapX": 40,
  "title": "On Component Hit (ProjectileMesh): if the other component is simulating physics, Add Impulse at Location pushes it along the projectile's velocity",
  "caption": "A blocking-hit handler (On Component Hit needs Simulation Generates Hit Events on a simulating body): Is Simulating Physics checks Other Comp, then Add Impulse at Location pushes it with the projectile's velocity × 50, applied at the projectile's location. For the exact contact point, split the Hit pin with Break Hit Result → Impact Point. Run gameplay consequences on the server in multiplayer.",
  "nodes": [
    {"id":"ev","type":"event","title":"On Component Hit (ProjectileMesh)","col":0,"outputs":["exec","component:Hit Component","actor:Other Actor","component:Other Comp","vector:Normal Impulse","struct:Hit"]},
    {"id":"sim","type":"pure","title":"Is Simulating Physics","subtitle":"Target is Primitive Component","col":1,"inputs":["component:Target","name:Bone Name=None"],"outputs":["bool:Return Value"],"dy":200},
    {"id":"br","type":"flow","title":"Branch","col":2,"inputs":["exec","bool:Condition"],"outputs":["exec:True","exec:False"]},
    {"id":"vel","type":"pure","title":"Get Velocity","subtitle":"Target is Actor","col":2,"dy":150,"inputs":["object:Target=self"],"outputs":["vector:Return Value"]},
    {"id":"mul","type":"math","title":"×","col":3,"dy":230,"inputs":["vector","float=50.0"],"outputs":["vector"]},
    {"id":"imp","type":"function","title":"Add Impulse at Location","subtitle":"Target is Primitive Component","col":4,"inputs":["exec","component:Target","vector:Impulse","vector:Location","name:Bone Name=None"],"outputs":["exec"]},
    {"id":"loc","type":"pure","title":"Get Actor Location","subtitle":"Target is Actor","col":3,"dy":16,"inputs":["object:Target=self"],"outputs":["vector:Return Value"]}
  ],
  "links": ["ev -> br","ev.othercomp -> sim.target","sim.returnvalue -> br.condition","br.true -> imp","ev.othercomp -> imp.target","vel.returnvalue -> mul.in","mul.out -> imp.impulse","loc.returnvalue -> imp.location"]
}
```

## Rigid bodies and physics

To make a component simulate:

1. Set **Mobility** to `Movable` (static components cannot simulate).
2. Set collision so physics is enabled (`BlockAllDynamic`, `PhysicsActor`, or `QueryAndPhysics`) and the object type is appropriate (simulated bodies normally use `ECC_PhysicsBody` or `ECC_WorldDynamic`).
3. Call `SetSimulatePhysics(true)` (or check **Simulate Physics** in the Details panel) — typically after `SetStaticMesh` / in `BeginPlay` / construction.

```cpp
PropMesh->SetMobility(EComponentMobility::Movable);
PropMesh->SetCollisionProfileName(TEXT("PhysicsActor"));
PropMesh->SetSimulatePhysics(true);

// Mass: derived from shape+density by default; override if needed.
PropMesh->SetMassOverrideInKg(NAME_None, 25.f, true);
UE_LOG(LogTemp, Log, TEXT("Mass = %.2f kg"), PropMesh->GetMass());

PropMesh->SetLinearDamping(0.2f);
PropMesh->SetAngularDamping(0.5f);
PropMesh->SetEnableGravity(true);

// Impulses and forces (bVelChange = true makes the impulse a direct velocity delta)
PropMesh->AddImpulse(FVector(0.f, 0.f, 500.f), NAME_None, true);
PropMesh->AddForce(FVector(1000.f, 0.f, 0.f));
PropMesh->AddTorqueInRadians(FVector(0.f, 0.f, 50.f));
PropMesh->SetPhysicsLinearVelocity(FVector(300.f, 0.f, 0.f));
```

- **Mass** comes from the shape volume multiplied by density; `SetMassOverrideInKg` overrides it. `UPhysicalMaterial` drives `Friction`, `StaticFriction`, `Restitution`, `Density`, and `RaiseMassToPower`, with friction/restitution combine modes. Assign one per component with `SetPhysMaterialOverride`, or per material slot.
- **Constraints** use `UPhysicsConstraintComponent` (hinges, ball-and-socket, linear limits, angular limits, drives, break force). Place it on an actor and set its Constrained Components or actor references; it is the standard way to build doors, ragdoll-like joints, and ragdoll chains.
- **Continuous Collision Detection (CCD):** `SetUseCCD(true)` prevents fast, small objects (bullets, thrown items) from tunneling through thin walls at the cost of extra simulation work. Use it selectively on fast movers.
- **Simulation quality knobs** live in **Project Settings > Physics** (substepping, solver iterations); enable substepping if fast objects still behave inconsistently. UE 5.9 uses Chaos as its physics engine; release notes specifically mention a 5.9 fix removing ghost collisions on internal triangle-mesh edges (`p.Chaos.MeshContactGenerator.GuaranteeEdgeContactClassification`).

## Common collision bugs

- **Trace hits nothing:** the target's object type or collision enabled mode excludes queries (`NoCollision`, `PhysicsOnly`), the trace channel is ignored by the target's response matrix, the target is not Blocking that channel, or the trace starts inside/ends short of the target. Check with `DrawDebugLine` and the target's Collision settings.
- **Trace hits your own actor:** pass `AddIgnoredActor(this)` (or the trace tag constructor argument) and ignore the weapon/pawn components.
- **Overlap events never fire:** collision response is `Block` instead of `Overlap`, either component has **Generate Overlap Events** off, or neither component is moving/updating overlaps. Also confirm the profile is not `NoCollision`/`PhysicsOnly`.
- **Hit events never fire:** the component is not simulating, **Simulation Generates Hit Events** (`SetNotifyRigidBodyCollision`) is off, or the other body only overlaps.
- **Physics object falls through the floor:** floor is QueryOnly or ignores `ECC_PhysicsBody`, prop is spawned inside geometry, or it moves too fast for the simulation step (enable CCD/substepping).
- **`SetSimulatePhysics(true)` does nothing:** component mobility is Static, or collision is `NoCollision`/`QueryOnly`.
- **Collision changes at runtime don't take effect:** after changing collision responses call `UpdateOverlaps()` (or use the `bUpdateOverlaps` parameter of `SetCollisionProfileName`), and ensure the transform changed so contacts refresh.
- **Scaled collision:** non-uniform scale on collision meshes can produce warnings or unexpected shapes; prefer authoring collision at the intended size.
- **Overlap handlers firing multiple times per frame:** begin overlap fires once per component pair, but a character capsule touching several bones/components can trigger several events; filter by `OtherActor` or a cooldown.

## Where to go next

- [Gameplay Framework](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/gameplay/framework/) for how Pawn/Character root components and movement interact with collision.
- [Multiplayer & Networking](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/gameplay/networking/) for running hit/overlap gameplay only on the server.
- [AI, Behavior Trees & Navigation](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/gameplay/ai-navigation/) for navigation queries and navigation collision (NavMesh) built from the same world geometry.
- [Rendering & VFX](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/rendering/overview/) for how collision and visibility channels affect camera traces and rendering.
- [Chaos Vehicles & Physics Destruction](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/gameplay/chaos-vehicles-destruction/) — drivable vehicles, Geometry Collections, Field Systems, and Physics Control.
- [Mover](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/gameplay/mover/) — experimental modular movement with movement modes, modifiers, and rollback networking.
