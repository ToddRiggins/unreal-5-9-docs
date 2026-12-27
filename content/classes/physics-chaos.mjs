// Wave 3 — Physics & Chaos (7 classes)
export const PHYSICS_CHAOS = [
  {
    "name": "UPhysicsConstraintComponent",
    "category": "Physics & Chaos",
    "categoryId": "physics-chaos",
    "accent": "red",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "PhysicsEngine/PhysicsConstraintComponent.h",
    "kind": "USceneComponent class",
    "inherits": [
      "USceneComponent",
      "UActorComponent",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Physically joins two rigid-body components (or one component to the world) using hinges, ball-and-socket joints, sliders, or breakable springs.",
    "overview": "UPhysicsConstraintComponent is Unreal's Chaos joint component. Attach it to an actor to build swinging doors, rope bridges, crane cables, ragdoll tethers, or destructible hinges. You configure linear limits (X/Y/Z locked, limited, or free), angular swing/twist cones, motorized drives, and break thresholds.",
    "whenToUse": "Use UPhysicsConstraintComponent whenever two simulating physics bodies need a physical joint or spring. For rigid non-simulating attachment (like a weapon in a hand socket), use AttachToComponent() instead.",
    "properties": [
      {
        "name": "ComponentName1 / ComponentName2",
        "type": "FConstrainComponentPropName",
        "desc": "Names of the two primitive components joined by this constraint."
      },
      {
        "name": "ConstraintInstance",
        "type": "FConstraintInstance",
        "desc": "Holds all linear/angular limits, motor targets, projection, and break force/torque settings."
      }
    ],
    "lifecycle": [
      {
        "name": "OnConstraintBroken",
        "desc": "Multicast delegate broadcast when linear or angular impulse exceeds the break threshold."
      }
    ],
    "functions": [
      {
        "name": "SetConstrainedComponents",
        "signature": "void SetConstrainedComponents(UPrimitiveComponent* Component1, FName BoneName1, UPrimitiveComponent* Component2, FName BoneName2)",
        "summary": "Binds two simulating primitive components (and optional skeletal bones) to this constraint at runtime.",
        "params": [
          [
            "Component1",
            "First body to constrain (can be nullptr to anchor Component2 to the world)."
          ],
          [
            "BoneName1",
            "Bone name if Component1 is a USkeletalMeshComponent; NAME_None otherwise."
          ],
          [
            "Component2",
            "Second body to constrain."
          ],
          [
            "BoneName2",
            "Bone name if Component2 is a USkeletalMeshComponent; NAME_None otherwise."
          ]
        ],
        "blueprint": "Set Constrained Components",
        "gotcha": "At least one of the two components must have Simulate Physics enabled, and both must be registered in the world before calling SetConstrainedComponents().",
        "snippetTitle": "Hinge a swinging sign to a world beam at BeginPlay",
        "snippet": "ConstraintComp->SetConstrainedComponents(BeamMesh, NAME_None, SignMesh, NAME_None);\nConstraintComp->SetAngularSwing1Limit(ACM_Limited, 45.f);\nConstraintComp->SetAngularSwing2Limit(ACM_Locked, 0.f);\nConstraintComp->SetAngularTwistLimit(ACM_Locked, 0.f);"
      },
      {
        "name": "BreakConstraint",
        "signature": "void BreakConstraint()",
        "summary": "Immediately severs the joint so the two constrained bodies separate freely.",
        "params": [],
        "blueprint": "Break Constraint",
        "gotcha": "Breaking a constraint manually does not automatically fire OnConstraintBroken unless you trigger your own VFX/SFX alongside it.",
        "snippetTitle": "Snap a suspension cable when shot by the player",
        "snippet": "if (ConstraintComp && !ConstraintComp->IsBroken())\n{\n    ConstraintComp->BreakConstraint();\n    UGameplayStatics::PlaySoundAtLocation(this, CableSnapSound, GetActorLocation());\n}"
      },
      {
        "name": "SetAngularOrientationDrive",
        "signature": "void SetAngularOrientationDrive(bool bEnableSwingDrive, bool bEnableTwistDrive)",
        "summary": "Enables or disables the Chaos angular motor that rotates the joint toward its target orientation.",
        "params": [
          [
            "bEnableSwingDrive",
            "Enables motorized drive on Swing1 and Swing2 axes."
          ],
          [
            "bEnableTwistDrive",
            "Enables motorized drive on the Twist axis."
          ]
        ],
        "blueprint": "Set Angular Orientation Drive",
        "gotcha": "Remember to call SetAngularDriveParams(PositionStrength, VelocityStrength, InForceLimit) as well, or the motor will have zero torque.",
        "snippetTitle": "Drive a motorized physics door back toward closed",
        "snippet": "ConstraintComp->SetAngularOrientationDrive(true, false);\nConstraintComp->SetAngularOrientationTarget(FRotator::ZeroRotator);\nConstraintComp->SetAngularDriveParams(400.f, 40.f, 0.f);"
      },
      {
        "name": "SetLinearXLimit",
        "signature": "void SetLinearXLimit(ELinearConstraintMotion ConstraintType, float LimitSize)",
        "summary": "Configures the linear motion freedom and travel distance (in cm) along the constraint's local X axis.",
        "params": [
          [
            "ConstraintType",
            "LCM_Locked, LCM_Limited, or LCM_Free."
          ],
          [
            "LimitSize",
            "Maximum travel distance in cm when ConstraintType is LCM_Limited."
          ]
        ],
        "blueprint": "Set Linear X Limit",
        "gotcha": "Linear limits operate in the constraint component's local space — rotate the constraint component to align its X axis with your piston or drawer.",
        "snippetTitle": "Configure a sliding hydraulic piston with 120 cm of travel",
        "snippet": "ConstraintComp->SetLinearXLimit(LCM_Limited, 120.f);\nConstraintComp->SetLinearYLimit(LCM_Locked, 0.f);\nConstraintComp->SetLinearZLimit(LCM_Locked, 0.f);"
      }
    ]
  },
  {
    "name": "UPhysicsHandleComponent",
    "category": "Physics & Chaos",
    "categoryId": "physics-chaos",
    "accent": "red",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "PhysicsEngine/PhysicsHandleComponent.h",
    "kind": "UActorComponent class",
    "inherits": [
      "UActorComponent",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Grabs, carries, and smoothly drags simulating physics objects (like a Half-Life gravity gun or telekinesis) without breaking collisions.",
    "overview": "UPhysicsHandleComponent creates a soft spring-damper anchor between a target world location/rotation and a simulating UPrimitiveComponent (or ragdoll bone). Unlike hard attachment, a carried crate still collides with walls, doorframes, and other physics props naturally.",
    "whenToUse": "Use UPhysicsHandleComponent for physics object pickup/carry mechanics, telekinesis, VR hand grabbing, or dragging ragdolls. Add it directly to your Player Character or Pawn.",
    "properties": [
      {
        "name": "LinearDamping",
        "type": "float",
        "desc": "Damping applied to the carry spring (higher values reduce oscillation)."
      },
      {
        "name": "LinearStiffness",
        "type": "float",
        "desc": "Spring strength pulling the grabbed object toward the target location."
      },
      {
        "name": "InterpolationSpeed",
        "type": "float",
        "desc": "How rapidly the internal target transform interpolates to new locations."
      }
    ],
    "lifecycle": [
      {
        "name": "TickComponent()",
        "desc": "Automatically updates the Chaos spring constraint every physics frame while a component is grabbed."
      }
    ],
    "functions": [
      {
        "name": "GrabComponentAtLocationWithRotation",
        "signature": "void GrabComponentAtLocationWithRotation(UPrimitiveComponent* Component, FName InBoneName, FVector Location, FRotator Rotation)",
        "summary": "Grabs a simulating physics component at a specific world point and locks its rotation to track the handle.",
        "params": [
          [
            "Component",
            "Simulating UPrimitiveComponent to grab."
          ],
          [
            "InBoneName",
            "Bone name for skeletal meshes, or NAME_None for static meshes."
          ],
          [
            "Location",
            "World-space grab anchor point (typically the hit impact point or center of mass)."
          ],
          [
            "Rotation",
            "Initial target rotation for the grabbed body."
          ]
        ],
        "blueprint": "Grab Component at Location with Rotation",
        "gotcha": "The grabbed component must have Mobility = Movable and Simulate Physics = true, or the grab silently does nothing.",
        "snippetTitle": "Pick up a physics crate hit by a camera line trace",
        "snippet": "if (Hit.Component.IsValid() && Hit.Component->IsSimulatingPhysics())\n{\n    PhysicsHandle->GrabComponentAtLocationWithRotation(\n        Hit.Component.Get(),\n        Hit.BoneName,\n        Hit.Component->GetComponentLocation(),\n        Hit.Component->GetComponentRotation()\n    );\n}"
      },
      {
        "name": "SetTargetLocationAndRotation",
        "signature": "void SetTargetLocationAndRotation(FVector NewLocation, FRotator NewRotation)",
        "summary": "Moves the spring target each frame so the carried object follows a point in front of the player camera.",
        "params": [
          [
            "NewLocation",
            "Desired world position in front of the player."
          ],
          [
            "NewRotation",
            "Desired world rotation of the held object."
          ]
        ],
        "blueprint": "Set Target Location and Rotation",
        "gotcha": "Call this in Tick() only while GetGrabbedComponent() != nullptr.",
        "snippetTitle": "Hold the grabbed prop 200 cm in front of the camera every tick",
        "snippet": "if (PhysicsHandle->GetGrabbedComponent())\n{\n    const FVector HoldPos = CameraComp->GetComponentLocation() + CameraComp->GetForwardVector() * 200.f;\n    PhysicsHandle->SetTargetLocationAndRotation(HoldPos, CameraComp->GetComponentRotation());\n}"
      },
      {
        "name": "ReleaseComponent",
        "signature": "void ReleaseComponent()",
        "summary": "Drops the currently held physics body so gravity and momentum take over.",
        "params": [],
        "blueprint": "Release Component",
        "gotcha": "If you want to throw the object, grab a pointer to GetGrabbedComponent() BEFORE calling ReleaseComponent(), then call AddImpulse() on it.",
        "snippetTitle": "Throw the held object forward like a gravity gun",
        "snippet": "if (UPrimitiveComponent* Held = PhysicsHandle->GetGrabbedComponent())\n{\n    PhysicsHandle->ReleaseComponent();\n    Held->AddImpulse(CameraComp->GetForwardVector() * 1800.f, NAME_None, /*bVelChange=*/true);\n}"
      },
      {
        "name": "GetGrabbedComponent",
        "signature": "UPrimitiveComponent* GetGrabbedComponent() const",
        "summary": "Returns the primitive component currently held by this handle, or nullptr if nothing is grabbed.",
        "params": [],
        "blueprint": "Get Grabbed Component",
        "gotcha": "Always null-check the result before accessing it — the held actor could have been destroyed while carried.",
        "snippetTitle": "Toggle grab/release on the Interact key",
        "snippet": "if (PhysicsHandle->GetGrabbedComponent())\n{\n    PhysicsHandle->ReleaseComponent();\n}\nelse\n{\n    TryGrabPhysicsProp();\n}"
      }
    ]
  },
  {
    "name": "URadialForceComponent",
    "category": "Physics & Chaos",
    "categoryId": "physics-chaos",
    "accent": "red",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "PhysicsEngine/RadialForceComponent.h",
    "kind": "USceneComponent class",
    "inherits": [
      "USceneComponent",
      "UActorComponent",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Emits radial explosions, shockwaves, gravity wells, or continuous vortex push/pull forces onto nearby Chaos physics bodies and destructibles.",
    "overview": "URadialForceComponent applies either a one-shot radial impulse (FireImpulse) or a continuous per-tick radial force (positive = push outward, negative = pull inward) to every simulating object inside its Radius. It also automatically applies strain to Chaos Geometry Collections so explosions shatter walls cleanly.",
    "whenToUse": "Add URadialForceComponent to grenades, exploding barrels, black-hole gadgets, or shockwave spells whenever you want physically believable radial knockback without manually looping over overlaps.",
    "properties": [
      {
        "name": "Radius",
        "type": "float",
        "desc": "Sphere radius (in cm) within which physics bodies receive force or impulse."
      },
      {
        "name": "ImpulseStrength",
        "type": "float",
        "desc": "Magnitude of the one-shot blast when FireImpulse() is called."
      },
      {
        "name": "bImpulseVelChange",
        "type": "bool",
        "desc": "If true, ignores object mass so heavy and light props fly back at the same velocity."
      },
      {
        "name": "DestructibleDamage",
        "type": "float",
        "desc": "External strain applied to Chaos Geometry Collections inside the radius."
      }
    ],
    "lifecycle": [
      {
        "name": "TickComponent()",
        "desc": "Applies continuous ForceStrength while active; disable Auto Activate for one-shot explosions."
      }
    ],
    "functions": [
      {
        "name": "FireImpulse",
        "signature": "virtual void FireImpulse()",
        "summary": "Triggers an instant radial explosion impulse on all overlapping simulating bodies and Chaos destructibles.",
        "params": [],
        "blueprint": "Fire Impulse",
        "gotcha": "Disable bAutoActivate on grenades/barrels so the continuous ForceStrength doesn't push objects before detonation.",
        "snippetTitle": "Detonate a grenade with physics knockback and Chaos strain",
        "snippet": "RadialForce->Radius = 600.f;\nRadialForce->ImpulseStrength = 1200.f;\nRadialForce->bImpulseVelChange = true;\nRadialForce->FireImpulse();"
      },
      {
        "name": "AddObjectTypeToAffect",
        "signature": "virtual void AddObjectTypeToAffect(TEnumAsByte<enum EObjectTypeQuery> ObjectType)",
        "summary": "Adds a collision object channel (such as PhysicsBody, Destructible, or Pawn) to the list of objects pushed by this force.",
        "params": [
          [
            "ObjectType",
            "EObjectTypeQuery channel to include in the radial sweep."
          ]
        ],
        "blueprint": "Add Object Type to Affect",
        "gotcha": "By default Pawn, PhysicsBody, Vehicle, and Destructible are included; add custom channels explicitly if your debris uses a custom Object Type.",
        "snippetTitle": "Include a custom debris channel in a shockwave",
        "snippet": "RadialForce->AddObjectTypeToAffect(UEngineTypes::ConvertToObjectType(ECC_GameTraceChannel1));"
      },
      {
        "name": "RemoveObjectTypeToAffect",
        "signature": "virtual void RemoveObjectTypeToAffect(TEnumAsByte<enum EObjectTypeQuery> ObjectType)",
        "summary": "Excludes a specific collision object type from receiving impulses or forces from this component.",
        "params": [
          [
            "ObjectType",
            "EObjectTypeQuery channel to ignore."
          ]
        ],
        "blueprint": "Remove Object Type to Affect",
        "gotcha": "Useful for preventing a gravity well from flinging Pawns while still pulling crates and debris.",
        "snippetTitle": "Pull only physics props into a vortex without pulling Pawns",
        "snippet": "RadialForce->RemoveObjectTypeToAffect(UEngineTypes::ConvertToObjectType(ECC_Pawn));\nRadialForce->ForceStrength = -250000.f;"
      },
      {
        "name": "SetActive",
        "signature": "virtual void SetActive(bool bNewActive, bool bReset = false)",
        "summary": "Turns continuous radial force ticking on or off (for vortexes, wind tunnels, or repulsor shields).",
        "params": [
          [
            "bNewActive",
            "True to start applying ForceStrength every tick; false to stop."
          ],
          [
            "bReset",
            "Optional flag to reset internal component state."
          ]
        ],
        "blueprint": "Set Active",
        "gotcha": "SetActive(true) drives continuous ForceStrength; for an instant blast you still call FireImpulse().",
        "snippetTitle": "Toggle a continuous magnetic pull field",
        "snippet": "RadialForce->ForceStrength = -180000.f;\nRadialForce->SetActive(true);"
      }
    ]
  },
  {
    "name": "UGeometryCollectionComponent",
    "category": "Physics & Chaos",
    "categoryId": "physics-chaos",
    "accent": "red",
    "module": "GeometryCollectionEngine",
    "buildCs": "GeometryCollectionEngine",
    "include": "GeometryCollection/GeometryCollectionComponent.h",
    "kind": "UMeshComponent class",
    "inherits": [
      "UMeshComponent",
      "UPrimitiveComponent",
      "USceneComponent",
      "UActorComponent",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Renders and simulates Chaos Destruction fractured meshes — walls, pillars, glass, and props that crack, crumble, and shatter dynamically.",
    "overview": "UGeometryCollectionComponent plays back a Chaos UGeometryCollection asset created in Unreal's Fracture Mode. Pieces stay clustered as a single rigid body until external strain (from impacts, explosions, or Chaos Field Systems) exceeds their damage thresholds, at which point individual shards break loose and simulate physically. Add \"GeometryCollectionEngine\" to Build.cs.",
    "whenToUse": "Use UGeometryCollectionComponent for destructible cover, breakable crates, crumbling stone pillars, and environmental destruction powered by Chaos.",
    "properties": [
      {
        "name": "RestCollection",
        "type": "TObjectPtr<const UGeometryCollection>",
        "desc": "The fractured Geometry Collection asset defining clusters, shards, and materials."
      },
      {
        "name": "bNotifyBreaks",
        "type": "bool",
        "desc": "Must be true for OnChaosBreakEvent to fire when pieces fracture."
      },
      {
        "name": "DamageThreshold",
        "type": "TArray<float>",
        "desc": "Strain thresholds per cluster hierarchy level before breaking."
      }
    ],
    "lifecycle": [
      {
        "name": "OnChaosBreakEvent",
        "desc": "Multicast delegate fired when a shard breaks free, providing Location, Velocity, and Mass for spawning dust/sound."
      }
    ],
    "functions": [
      {
        "name": "ApplyExternalStrain",
        "signature": "void ApplyExternalStrain(int32 ItemIndex, const FVector& Location, float Radius = 0.f, int32 PropagationDepth = 0, float PropagationFactor = 1.f, float Strain = 0.f)",
        "summary": "Applies localized breaking strain directly to a cluster or shard to fracture it on demand.",
        "params": [
          [
            "ItemIndex",
            "Transform index of the hit shard (from FHitResult::Item)."
          ],
          [
            "Location",
            "World-space impact point."
          ],
          [
            "Radius",
            "Radius around Location in cm to apply strain."
          ],
          [
            "PropagationDepth",
            "How many hierarchy levels deep the fracture propagates."
          ],
          [
            "PropagationFactor",
            "Falloff multiplier per propagation step."
          ],
          [
            "Strain",
            "Strain magnitude (must exceed DamageThreshold to break)."
          ]
        ],
        "blueprint": "Apply External Strain",
        "gotcha": "FHitResult::Item gives you the exact shard index when a bullet line trace hits a UGeometryCollectionComponent.",
        "snippetTitle": "Fracture a concrete pillar at a bullet impact point",
        "snippet": "if (UGeometryCollectionComponent* GC = Cast<UGeometryCollectionComponent>(Hit.GetComponent()))\n{\n    GC->ApplyExternalStrain(Hit.Item, Hit.ImpactPoint, 75.f, 1, 0.75f, 500000.f);\n    GC->ApplyLinearVelocity(Hit.Item, ShotDir * 600.f);\n}"
      },
      {
        "name": "ApplyBreakingLinearVelocity",
        "signature": "void ApplyBreakingLinearVelocity(int32 ItemIndex, const FVector& LinearVelocity)",
        "summary": "Applies an immediate linear velocity burst to newly fractured shards so debris flies outward dramatically.",
        "params": [
          [
            "ItemIndex",
            "Shard index to push (or INDEX_NONE for all active shards)."
          ],
          [
            "LinearVelocity",
            "World-space velocity vector in cm/s."
          ]
        ],
        "blueprint": "Apply Breaking Linear Velocity",
        "gotcha": "ApplyExternalStrain() breaks the cluster first; follow up with velocity or a Chaos Field for cinematic outward scatter.",
        "snippetTitle": "Blast broken shards away from a breaching charge",
        "snippet": "GC->ApplyBreakingLinearVelocity(Hit.Item, Hit.ImpactNormal * -900.f);"
      },
      {
        "name": "SetNotifyBreaks",
        "signature": "void SetNotifyBreaks(bool bNewNotifyBreaks)",
        "summary": "Enables or disables Chaos break event notifications (OnChaosBreakEvent) for VFX and audio hooks.",
        "params": [
          [
            "bNewNotifyBreaks",
            "True to emit break events to Blueprint and C++ listeners."
          ]
        ],
        "blueprint": "Set Notify Breaks",
        "gotcha": "Leave bNotifyBreaks off on huge background rubble piles if you don't need per-shard callbacks, to avoid spamming audio voices.",
        "snippetTitle": "Bind a C++ callback to spawn dust when a wall fractures",
        "snippet": "GC->SetNotifyBreaks(true);\nGC->OnChaosBreakEvent.AddDynamic(this, &ADestructibleWall::HandleChaosBreak);"
      },
      {
        "name": "CrumbleActiveClusters",
        "signature": "void CrumbleActiveClusters()",
        "summary": "Forces all currently active clusters in the Geometry Collection to crumble down into individual leaf pieces.",
        "params": [],
        "blueprint": "Crumble Active Clusters",
        "gotcha": "Great for collapsing a boss arena floor or finishing off a weakened barricade in one clean call.",
        "snippetTitle": "Collapse an entire weakened bridge at once",
        "snippet": "BridgeGC->CrumbleActiveClusters();"
      }
    ]
  },
  {
    "name": "UPhysicalMaterial",
    "category": "Physics & Chaos",
    "categoryId": "physics-chaos",
    "accent": "red",
    "module": "PhysicsCore",
    "buildCs": "PhysicsCore",
    "include": "PhysicalMaterials/PhysicalMaterial.h",
    "kind": "UObject asset class",
    "inherits": [
      "UObject"
    ],
    "children": [],
    "oneLiner": "Defines a surface's physical properties — friction, bounciness (restitution), density, and SurfaceType (Wood, Metal, Flesh, Mud) for footsteps and impact VFX.",
    "overview": "UPhysicalMaterial is assigned to Materials, Static Meshes, Landscape layers, or Physics Assets. Chaos reads its Friction, Restitution, and Density during collisions, while your gameplay code reads its SurfaceType enum (EPhysicalSurface) from FHitResult::PhysMaterial to play metal sparks, wood splinters, or snow footsteps. Add \"PhysicsCore\" to Build.cs.",
    "whenToUse": "Use UPhysicalMaterial for every surface-driven system: footsteps, bullet impact decals/sounds, slippery ice floors, bouncy rubber balls, and vehicle tire grip.",
    "properties": [
      {
        "name": "Friction",
        "type": "float",
        "desc": "Surface friction coefficient (0 = ice, 0.7 = concrete, >1.0 = high-grip rubber)."
      },
      {
        "name": "Restitution",
        "type": "float",
        "desc": "Bounciness coefficient from 0.0 (no bounce) to 1.0 (perfectly elastic)."
      },
      {
        "name": "Density",
        "type": "float",
        "desc": "Material density in g/cm³ used to calculate rigid-body mass automatically."
      },
      {
        "name": "SurfaceType",
        "type": "TEnumAsByte<EPhysicalSurface>",
        "desc": "Custom surface tag configured in Project Settings -> Physics -> Physical Surface."
      }
    ],
    "lifecycle": [
      {
        "name": "DetermineSurfaceType(const UPhysicalMaterial* PhysicalMaterial)",
        "desc": "Static helper that safely returns SurfaceType_Default if PhysicalMaterial is null."
      }
    ],
    "functions": [
      {
        "name": "DetermineSurfaceType",
        "signature": "static EPhysicalSurface DetermineSurfaceType(const UPhysicalMaterial* PhysicalMaterial)",
        "summary": "Safely extracts the EPhysicalSurface enum from a UPhysicalMaterial pointer, falling back to SurfaceType_Default when null.",
        "params": [
          [
            "PhysicalMaterial",
            "Pointer from FHitResult::PhysMaterial.Get() (may be nullptr)."
          ]
        ],
        "blueprint": "Get Surface Type",
        "gotcha": "For FHitResult::PhysMaterial to be populated, you MUST set FCollisionQueryParams::bReturnPhysicalMaterial = true before running the line trace!",
        "snippetTitle": "Pick footstep audio and impact VFX from a line trace hit",
        "snippet": "FCollisionQueryParams Params;\nParams.bReturnPhysicalMaterial = true;\nFHitResult Hit;\nif (GetWorld()->LineTraceSingleByChannel(Hit, Start, End, ECC_Visibility, Params))\n{\n    const EPhysicalSurface Surface = UPhysicalMaterial::DetermineSurfaceType(Hit.PhysMaterial.Get());\n    if (Surface == SurfaceType1) // e.g., Metal\n    {\n        UGameplayStatics::PlaySoundAtLocation(this, MetalStepSound, Hit.ImpactPoint);\n    }\n}"
      },
      {
        "name": "StaticClass",
        "signature": "static UClass* StaticClass()",
        "summary": "Returns the reflected UClass for UPhysicalMaterial when assigning or overriding physical materials at runtime.",
        "params": [],
        "blueprint": "Physical Material Class",
        "gotcha": "Remember to add \"PhysicsCore\" to PublicDependencyModuleNames in Build.cs before including PhysicalMaterials/PhysicalMaterial.h.",
        "snippetTitle": "Swap a floor mesh to an icy Physical Material at runtime",
        "snippet": "if (IcePhysMat && FloorMesh)\n{\n    FloorMesh->SetPhysMaterialOverride(IcePhysMat);\n}"
      },
      {
        "name": "GetFName",
        "signature": "FName GetFName() const",
        "summary": "Returns the asset name of the Physical Material for debug logging or data-table lookups.",
        "params": [],
        "blueprint": "Get Object Name",
        "gotcha": "Prefer switching on SurfaceType (EPhysicalSurface) over string-comparing asset names so designers can create multiple metal materials safely.",
        "snippetTitle": "Log the hit physical material during surface debugging",
        "snippet": "if (const UPhysicalMaterial* PM = Hit.PhysMaterial.Get())\n{\n    UE_LOG(LogTemp, Log, TEXT(\"Hit PhysMat: %s (Surface=%d)\"), *PM->GetName(), (int32)PM->SurfaceType);\n}"
      },
      {
        "name": "IsValidLowLevel",
        "signature": "bool IsValidLowLevel() const",
        "summary": "Checks whether the Physical Material UObject pointer is valid before reading properties in low-level physics callbacks.",
        "params": [],
        "blueprint": "Is Valid",
        "gotcha": "In gameplay code, prefer Hit.PhysMaterial.IsValid() on the TWeakObjectPtr<UPhysicalMaterial> stored in FHitResult.",
        "snippetTitle": "Read friction directly from a hit surface",
        "snippet": "const float SurfaceFriction = Hit.PhysMaterial.IsValid() ? Hit.PhysMaterial->Friction : 0.7f;"
      }
    ]
  },
  {
    "name": "UFieldSystemComponent",
    "category": "Physics & Chaos",
    "categoryId": "physics-chaos",
    "accent": "red",
    "module": "FieldSystemEngine",
    "buildCs": "FieldSystemEngine",
    "include": "Field/FieldSystemComponent.h",
    "kind": "UPrimitiveComponent class",
    "inherits": [
      "UPrimitiveComponent",
      "USceneComponent",
      "UActorComponent",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Evaluates Chaos Field Systems — spatial force, strain, anchor, and sleep/disable volumes that control Chaos Destruction and rigid bodies at scale.",
    "overview": "UFieldSystemComponent is the engine behind Chaos Master Fields (FS_MasterField) and Anchor Fields. Instead of pushing one actor at a time, you attach field nodes (radial falloff, culling, strain, linear velocity, dynamic state) and apply them as transient bursts or persistent world fields. Add \"FieldSystemEngine\" to Build.cs.",
    "whenToUse": "Use UFieldSystemComponent when you need precise control over Chaos Geometry Collections: anchoring building foundations so only the upper half shatters, applying localized strain spheres, or putting distant debris to sleep.",
    "properties": [
      {
        "name": "FieldSystem",
        "type": "TObjectPtr<UFieldSystem>",
        "desc": "Optional Field System asset bound to this component."
      },
      {
        "name": "bIsWorldField",
        "type": "bool",
        "desc": "When true, registers this field globally so Niagara and Materials can also sample it."
      },
      {
        "name": "bIsChaosField",
        "type": "bool",
        "desc": "When true, pushes commands directly to the Chaos physics solver."
      }
    ],
    "lifecycle": [
      {
        "name": "ResetFieldSystem()",
        "desc": "Clears all buffered persistent and construction commands from this field component."
      }
    ],
    "functions": [
      {
        "name": "ApplyPhysicsField",
        "signature": "void ApplyPhysicsField(bool Enabled, EFieldPhysicsType Target, UFieldSystemMetaData* MetaData, UFieldNodeBase* Field)",
        "summary": "Executes a transient one-frame Chaos physics field command (such as ExternalClusterStrain or LinearVelocity) on the solver.",
        "params": [
          [
            "Enabled",
            "Whether this command is active."
          ],
          [
            "Target",
            "Target Chaos attribute (e.g., Field_ExternalClusterStrain, Field_LinearForce, Field_DynamicState)."
          ],
          [
            "MetaData",
            "Optional filter metadata (e.g., UFieldSystemMetaDataFilter)."
          ],
          [
            "Field",
            "Root UFieldNodeBase evaluating the spatial value (e.g., URadialFalloff or URadialVector)."
          ]
        ],
        "blueprint": "Apply Physics Field",
        "gotcha": "Transient fields execute for one physics step — ideal for explosions. For permanent anchors, use AddPersistentField() instead.",
        "snippetTitle": "Apply a radial Chaos strain burst to shatter nearby Geometry Collections",
        "snippet": "URadialFalloff* StrainFalloff = NewObject<URadialFalloff>(this);\nStrainFalloff->SetRadialFalloff(500000.f, 0.f, 1.f, 0.f, 350.f, GetActorLocation(), Field_Falloff_Linear);\nFieldSystemComp->ApplyPhysicsField(true, EFieldPhysicsType::Field_ExternalClusterStrain, nullptr, StrainFalloff);"
      },
      {
        "name": "AddPersistentField",
        "signature": "void AddPersistentField(bool Enabled, EFieldPhysicsType Target, UFieldSystemMetaData* MetaData, UFieldNodeBase* Field)",
        "summary": "Registers a field command that stays active every physics tick (such as a continuous wind zone, kill box, or anchor field).",
        "params": [
          [
            "Enabled",
            "Whether the persistent field is active."
          ],
          [
            "Target",
            "Target Chaos physics attribute."
          ],
          [
            "MetaData",
            "Optional filter metadata."
          ],
          [
            "Field",
            "Field node tree evaluated each physics tick."
          ]
        ],
        "blueprint": "Add Persistent Field",
        "gotcha": "Call RemovePersistentFields() when the hazard or anchor zone turns off so it doesn't keep evaluating unnecessarily.",
        "snippetTitle": "Create a persistent upward wind column for Chaos debris",
        "snippet": "UUniformVector* Upwind = NewObject<UUniformVector>(this);\nUpwind->SetUniformVector(2500.f, FVector::UpVector);\nFieldSystemComp->AddPersistentField(true, EFieldPhysicsType::Field_LinearForce, nullptr, Upwind);"
      },
      {
        "name": "ApplyRadialForce",
        "signature": "void ApplyRadialForce(bool Enabled, FVector Position, float Magnitude)",
        "summary": "Convenience helper that fires a quick radial outward force from Position without manually building a node graph.",
        "params": [
          [
            "Enabled",
            "True to execute the force."
          ],
          [
            "Position",
            "World-space center of the blast."
          ],
          [
            "Magnitude",
            "Force strength in Chaos units."
          ]
        ],
        "blueprint": "Apply Radial Force",
        "gotcha": "For bounded blast radii, prefer ApplyPhysicsField() with a URadialFalloff + URadialVector culling node.",
        "snippetTitle": "Trigger a quick radial Chaos push at an impact point",
        "snippet": "FieldSystemComp->ApplyRadialForce(true, ImpactLocation, 1500.f);"
      },
      {
        "name": "RemovePersistentFields",
        "signature": "void RemovePersistentFields()",
        "summary": "Clears all persistent field commands previously added to this component.",
        "params": [],
        "blueprint": "Remove Persistent Fields",
        "gotcha": "Also unregister or destroy temporary spawned field actors after detonation so they do not accumulate in the level.",
        "snippetTitle": "Shut down a persistent Chaos wind or anchor field",
        "snippet": "FieldSystemComp->RemovePersistentFields();"
      }
    ]
  },
  {
    "name": "UPhysicsAsset",
    "category": "Physics & Chaos",
    "categoryId": "physics-chaos",
    "accent": "red",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "PhysicsEngine/PhysicsAsset.h",
    "kind": "UObject asset class",
    "inherits": [
      "UObject"
    ],
    "children": [],
    "oneLiner": "Stores the ragdoll collision bodies (capsules, spheres, boxes) and joint constraints mapped to a Skeletal Mesh's bones.",
    "overview": "UPhysicsAsset (PHAT) is the physics rig attached to a USkeletalMesh. It powers character ragdolls, per-bone hit detection (headshots vs limb shots), physical animation blending, accurate mesh bounds, and Chaos cloth collisions.",
    "whenToUse": "Assign a UPhysicsAsset to every Skeletal Mesh that needs ragdolls, physical hit reactions, per-bone line traces, or accurate shadow/culling bounds.",
    "properties": [
      {
        "name": "SkeletalBodySetups",
        "type": "TArray<TObjectPtr<USkeletalBodySetup>>",
        "desc": "Array of per-bone collision body definitions (capsules, spheres, convex hulls)."
      },
      {
        "name": "ConstraintSetup",
        "type": "TArray<TObjectPtr<UPhysicsConstraintTemplate>>",
        "desc": "Joint limit templates connecting parent and child bone bodies."
      }
    ],
    "lifecycle": [
      {
        "name": "UpdateBodySetupIndexMap()",
        "desc": "Rebuilds the internal bone-name-to-body lookup map after modifying SkeletalBodySetups in editor tools."
      }
    ],
    "functions": [
      {
        "name": "FindBodyIndex",
        "signature": "int32 FindBodyIndex(FName BodyName) const",
        "summary": "Looks up the index into SkeletalBodySetups for a given skeletal bone name, returning INDEX_NONE if that bone has no physics body.",
        "params": [
          [
            "BodyName",
            "Name of the bone (e.g., TEXT(\"head\") or TEXT(\"spine_03\"))."
          ]
        ],
        "blueprint": "C++ Helper",
        "gotcha": "Not every bone in a skeleton has a physics body — finger and twist bones usually return INDEX_NONE.",
        "snippetTitle": "Check if a skeletal mesh has a dedicated head collision body",
        "snippet": "if (const UPhysicsAsset* PhysAsset = MeshComp->GetPhysicsAsset())\n{\n    const int32 HeadIdx = PhysAsset->FindBodyIndex(TEXT(\"head\"));\n    if (HeadIdx != INDEX_NONE)\n    {\n        UE_LOG(LogTemp, Log, TEXT(\"Head body index: %d\"), HeadIdx);\n    }\n}"
      },
      {
        "name": "FindConstraintIndex",
        "signature": "int32 FindConstraintIndex(FName Bone1Name, FName Bone2Name = NAME_None) const",
        "summary": "Finds the constraint template index connecting Bone1Name (and optionally Bone2Name) in the Physics Asset.",
        "params": [
          [
            "Bone1Name",
            "Primary child bone name of the constraint."
          ],
          [
            "Bone2Name",
            "Optional parent bone name to disambiguate."
          ]
        ],
        "blueprint": "C++ Helper",
        "gotcha": "Use USkeletalMeshComponent::BreakConstraint() at runtime to sever a ragdoll limb rather than editing the shared UPhysicsAsset.",
        "snippetTitle": "Inspect whether a knee joint constraint exists in the Physics Asset",
        "snippet": "const int32 KneeConstraint = PhysAsset->FindConstraintIndex(TEXT(\"calf_l\"), TEXT(\"thigh_l\"));"
      },
      {
        "name": "GetConstraints",
        "signature": "void GetConstraints(bool bIncludesTerminated, TArray<FConstraintInstance*>& OutConstraints)",
        "summary": "Populates an array with the constraint definitions stored in this Physics Asset.",
        "params": [
          [
            "bIncludesTerminated",
            "Whether to include terminated constraints."
          ],
          [
            "OutConstraints",
            "Output array of constraint instances."
          ]
        ],
        "blueprint": "C++ Helper",
        "gotcha": "UPhysicsAsset is a shared asset across all instances of a character — never mutate it at runtime for a single enemy; mutate MeshComp->Constraints instead.",
        "snippetTitle": "Enable ragdoll on a defeated character using its assigned PhysicsAsset",
        "snippet": "if (MeshComp && MeshComp->GetPhysicsAsset())\n{\n    MeshComp->SetCollisionProfileName(TEXT(\"Ragdoll\"));\n    MeshComp->SetSimulatePhysics(true);\n    MeshComp->AddImpulseAtLocation(KillImpulse, HitLocation, HitBoneName);\n}"
      },
      {
        "name": "GetPreviewMesh",
        "signature": "USkeletalMesh* GetPreviewMesh() const",
        "summary": "Returns the default preview Skeletal Mesh associated with this Physics Asset in the editor.",
        "params": [],
        "blueprint": "C++ Helper",
        "gotcha": "Preview mesh references are primarily for editor tooling; at runtime always query the USkeletalMeshComponent directly.",
        "snippetTitle": "Verify a PhysicsAsset is assigned before enabling physical animation",
        "snippet": "ensureMsgf(GetMesh()->GetPhysicsAsset() != nullptr, TEXT(\"Missing PhysicsAsset on %s\"), *GetName());"
      }
    ]
  }
];
