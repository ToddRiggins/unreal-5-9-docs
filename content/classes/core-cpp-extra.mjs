// Wave 5 — Core C++ Objects, Math & Utility Structs (8 classes)
export const CORE_CPP_EXTRA = [
  {
    "name": "UObject",
    "category": "Core C++ Objects, Math & Utility Structs",
    "categoryId": "core-cpp-extra",
    "accent": "cyan",
    "module": "CoreUObject",
    "buildCs": "CoreUObject",
    "include": "UObject/Object.h",
    "kind": "UObject base class",
    "inherits": [
      "UObjectBaseUtility",
      "UObjectBase"
    ],
    "children": [
      "AActor",
      "UActorComponent",
      "UDataAsset",
      "UUserWidget",
      "UWorld",
      "UGameInstance"
    ],
    "oneLiner": "Root base class of every reflected, garbage-collected Unreal object—Assets, Components, Actors, Widgets, and Subsystems.",
    "overview": "UObject is the foundation of Unreal's entire object model. Inheriting from UObject (with UCLASS() and GENERATED_BODY()) gives your class runtime reflection (UClass), automatic garbage collection, Blueprint exposure, serialization, replication support, and NewObject<T>() instantiation.",
    "whenToUse": "Subclass UObject for lightweight reflected data objects, runtime inventory items, or ability payloads that don't need a world transform (use AActor or UActorComponent when they do).",
    "properties": [],
    "lifecycle": [
      {
        "name": "PostInitProperties()",
        "desc": "Called right after C++ constructor and default property initialization."
      },
      {
        "name": "PostLoad()",
        "desc": "Called after an asset or saved UObject finishes deserializing from disk."
      },
      {
        "name": "BeginDestroy()",
        "desc": "Called by the garbage collector just before the object's memory is reclaimed."
      }
    ],
    "functions": [
      {
        "name": "GetWorld",
        "signature": "virtual UWorld* GetWorld() const",
        "summary": "Returns the UWorld this object lives in by walking its Outer chain (or nullptr for pure assets/CDOs).",
        "params": [],
        "blueprint": "N/A (implicit WorldContextObject)",
        "gotcha": "Custom UObject subclasses return nullptr from GetWorld() unless you override GetWorld() to forward to GetOuter()->GetWorld()—needed for timers and Blueprint latent nodes!",
        "snippetTitle": "Enable timers and Blueprint world calls on a custom UObject subclass",
        "snippet": "UWorld* UInventoryItemInstance::GetWorld() const\n{\n    if (HasAllFlags(RF_ClassDefaultObject)) return nullptr;\n    return GetOuter() ? GetOuter()->GetWorld() : nullptr;\n}"
      },
      {
        "name": "GetOuter",
        "signature": "UObject* GetOuter() const",
        "summary": "Returns the owning parent UObject passed into NewObject<T>(Outer) when this object was created.",
        "params": [],
        "blueprint": "Get Outer Object",
        "gotcha": "GetOuter() is NOT a GC reference by itself—the owner must still hold a UPROPERTY() pointer to prevent garbage collection.",
        "snippetTitle": "Find the owning actor from a nested UObject instance",
        "snippet": "if (AActor* OwningActor = GetTypedOuter<AActor>())\n{\n    UE_LOG(LogTemp, Log, TEXT(\"Owned by actor: %s\"), *OwningActor->GetName());\n}"
      },
      {
        "name": "IsA",
        "signature": "template<typename T> bool IsA() const",
        "summary": "Fast reflection check returning true if this object is an instance of class T or any subclass of T.",
        "params": [],
        "blueprint": "Class Is Child Of / Cast",
        "gotcha": "If you need to call methods on T immediately afterward, use Cast<T>(Obj) directly instead of calling IsA<T>() followed by Cast<T>().",
        "snippetTitle": "Filter reflected objects by base type",
        "snippet": "if (TargetObj && TargetObj->IsA<APawn>())\n{\n    UE_LOG(LogTemp, Verbose, TEXT(\"Target is a Pawn\"));\n}"
      },
      {
        "name": "GetName",
        "signature": "FString GetName() const",
        "summary": "Returns the object's unique instance name inside its Outer (never call on a null pointer—use GetNameSafe(Ptr) instead).",
        "params": [],
        "blueprint": "Get Object Name",
        "gotcha": "Calling Obj->GetName() on a nullptr crashes immediately; always use GetNameSafe(Obj) in logs.",
        "snippetTitle": "Safely log any UObject pointer without null crashes",
        "snippet": "UE_LOG(LogTemp, Log, TEXT(\"Equipped item: %s (Class: %s)\"),\n    *GetNameSafe(EquippedItem),\n    *GetNameSafe(EquippedItem ? EquippedItem->GetClass() : nullptr));"
      }
    ]
  },
  {
    "name": "TMap",
    "category": "Core C++ Objects, Math & Utility Structs",
    "categoryId": "core-cpp-extra",
    "accent": "cyan",
    "module": "Core",
    "buildCs": "Core",
    "include": "Containers/Map.h",
    "kind": "C++ Template Class",
    "inherits": [
      "TSortableMapBase"
    ],
    "children": [],
    "oneLiner": "Unreal's primary O(1) hash-table dictionary mapping unique keys to values, with full UPROPERTY() reflection and GC support.",
    "overview": "TMap<KeyType, ValueType> is Unreal's fast, cache-friendly hashed key-value container—comparable to std::unordered_map in C++ or Dictionary<K,V> in C#. When marked with UPROPERTY(), Unreal automatically tracks UObject keys/values for garbage collection and exposes the map directly to Blueprints and the Details panel.",
    "whenToUse": "Use TMap whenever you need fast lookup by ID, FName, FGameplayTag, or Actor pointer (inventory counts, cooldown tables, stat lookups, or spawned actor registries).",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "Add",
        "signature": "ValueType& Add(const KeyType& InKey, const ValueType& InValue)",
        "summary": "Inserts a key-value pair or overwrites the existing value if the key already exists, returning a reference to the stored value.",
        "params": [
          [
            "InKey",
            "Unique lookup key."
          ],
          [
            "InValue",
            "Value to associate with the key."
          ]
        ],
        "blueprint": "Add (Map)",
        "gotcha": "Adding elements can rehash and reallocate the map—never hold raw pointers returned by Find() across an Add() call!",
        "snippetTitle": "Track ammo counts by weapon FName in a TMap",
        "snippet": "TMap<FName, int32> AmmoByType;\nAmmoByType.Add(FName(\"9mm\"), 120);\nAmmoByType.FindOrAdd(FName(\"Shells\")) += 16;"
      },
      {
        "name": "Find",
        "signature": "ValueType* Find(const KeyType& Key)",
        "summary": "Looks up a key in O(1) average time and returns a pointer to its value, or nullptr if not present.",
        "params": [
          [
            "Key",
            "Key to search for."
          ]
        ],
        "blueprint": "Find (Map)",
        "gotcha": "Prefer Find() over Contains() + operator[] so you only hash and look up the key once.",
        "snippetTitle": "Look up and decrement a player's ammo in one hash lookup",
        "snippet": "if (int32* Ammo = AmmoByType.Find(FName(\"9mm\")))\n{\n    if (*Ammo > 0) { --(*Ammo); }\n}"
      },
      {
        "name": "FindOrAdd",
        "signature": "ValueType& FindOrAdd(const KeyType& Key)",
        "summary": "Returns a reference to the existing value for Key, or default-constructs and inserts a new entry if missing.",
        "params": [
          [
            "Key",
            "Key to find or insert."
          ]
        ],
        "blueprint": "N/A (C++ convenience)",
        "gotcha": "Great for counters and accumulators (DamageByActor.FindOrAdd(Attacker) += Amount), since int32/float default-initialize to 0.",
        "snippetTitle": "Accumulate boss threat per attacking player",
        "snippet": "ThreatTable.FindOrAdd(InstigatorActor) += DamageDealt;"
      },
      {
        "name": "Remove",
        "signature": "int32 Remove(const KeyType& Key)",
        "summary": "Deletes the entry for Key if present and returns the number of elements removed (0 or 1).",
        "params": [
          [
            "Key",
            "Key to remove."
          ]
        ],
        "blueprint": "Remove (Map)",
        "gotcha": "Never call Map.Remove() inside a range-based for (auto& Pair : Map) loop—use CreateIterator() and It.RemoveCurrent() instead.",
        "snippetTitle": "Safely remove expired cooldown entries while iterating",
        "snippet": "for (auto It = Cooldowns.CreateIterator(); It; ++It)\n{\n    It.Value() -= DeltaTime;\n    if (It.Value() <= 0.f)\n    {\n        It.RemoveCurrent();\n    }\n}"
      }
    ]
  },
  {
    "name": "FQuat",
    "category": "Core C++ Objects, Math & Utility Structs",
    "categoryId": "core-cpp-extra",
    "accent": "cyan",
    "module": "Core",
    "buildCs": "Core",
    "include": "Math/Quat.h",
    "kind": "C++ struct",
    "inherits": [],
    "children": [],
    "oneLiner": "Unit quaternion representing 3D rotations cleanly without gimbal lock, ideal for smooth slerping, spacecraft/flight controls, and bone math.",
    "overview": "FQuat stores a 4-component double-precision quaternion (X, Y, Z, W in UE 5) that composes rotations cleanly and interpolates smoothly along the shortest 3D arc. While FRotator (Euler Pitch/Yaw/Roll) is convenient in the editor, FQuat eliminates gimbal lock when pitching past ±90 degrees—essential for flight sims, wall-running, zero-G movement, and skeletal bone transforms.",
    "whenToUse": "Use FQuat for 3D rotation composition, shortest-path interpolation (Slerp), flight/spacecraft orientations, or whenever Euler angles hit gimbal lock.",
    "properties": [
      {
        "name": "X, Y, Z, W",
        "type": "double",
        "desc": "Quaternion components (Identity is 0, 0, 0, 1)."
      },
      {
        "name": "Identity",
        "type": "static const FQuat",
        "desc": "No-rotation identity quaternion."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "Slerp",
        "signature": "static FQuat Slerp(const FQuat& Quat1, const FQuat& Quat2, double Slerp)",
        "summary": "Spherical linear interpolation between two rotations at constant angular speed along the shortest arc.",
        "params": [
          [
            "Quat1",
            "Starting unit quaternion."
          ],
          [
            "Quat2",
            "Target unit quaternion."
          ],
          [
            "Slerp",
            "Blend alpha in [0, 1]."
          ]
        ],
        "blueprint": "Quat Slerp (KismetMathLibrary)",
        "gotcha": "For frame-rate-independent smoothing, use FMath::QInterpTo(Current, Target, DeltaTime, Speed) which wraps Slerp with DeltaTime.",
        "snippetTitle": "Smoothly align a hovercraft to steep terrain normals without gimbal lock",
        "snippet": "const FQuat CurrentQ = GetActorQuat();\nconst FQuat TargetQ = FQuat::FindBetweenNormals(FVector::UpVector, GroundHit.ImpactNormal) * CurrentQ;\nconst FQuat SmoothQ = FQuat::Slerp(CurrentQ, TargetQ, FMath::Clamp(DeltaTime * 8.f, 0.f, 1.f));\nSetActorRotation(SmoothQ);"
      },
      {
        "name": "FindBetweenNormals",
        "signature": "static FQuat FindBetweenNormals(const FVector& Normal1, const FVector& Normal2)",
        "summary": "Computes the minimal rotation quaternion that rotates unit vector Normal1 onto unit vector Normal2.",
        "params": [
          [
            "Normal1",
            "Starting normalized direction vector."
          ],
          [
            "Normal2",
            "Target normalized direction vector."
          ]
        ],
        "blueprint": "Find Look at Rotation / Quat Find Between Normals",
        "gotcha": "Both input vectors MUST already be unit length; if they are not normalized, use FindBetweenVectors() instead.",
        "snippetTitle": "Orient a decal or turret base to match a hit surface normal",
        "snippet": "const FQuat AlignQuat = FQuat::FindBetweenNormals(FVector::UpVector, Hit.ImpactNormal);\nSetActorRotation(AlignQuat);"
      },
      {
        "name": "RotateVector",
        "signature": "FVector RotateVector(FVector V) const",
        "summary": "Rotates a 3D vector by this quaternion (equivalent to Quat * Vector).",
        "params": [
          [
            "V",
            "3D vector to rotate."
          ]
        ],
        "blueprint": "Rotate Vector by Quat",
        "gotcha": "Use UnrotateVector(V) for the inverse rotation (transforming a world direction into local space) without allocating an inverted quaternion.",
        "snippetTitle": "Transform a local thruster offset into world space",
        "snippet": "const FVector WorldOffset = GetActorQuat().RotateVector(LocalThrusterOffset);"
      },
      {
        "name": "Rotator",
        "signature": "FRotator Rotator() const",
        "summary": "Converts this quaternion back into Euler Pitch/Yaw/Roll angles (FRotator) for UI display or Blueprint APIs.",
        "params": [],
        "blueprint": "Quat to Rotator",
        "gotcha": "Avoid round-tripping FQuat -> FRotator -> FQuat every frame in 6-DOF flight games; store the authoritative orientation as an FQuat.",
        "snippetTitle": "Compose a local pitch delta in 6-DOF flight without gimbal lock",
        "snippet": "const FQuat LocalPitch(FVector::RightVector, FMath::DegreesToRadians(PitchInput * TurnSpeed * DeltaTime));\nAddActorLocalRotation(LocalPitch);"
      }
    ]
  },
  {
    "name": "FLinearColor",
    "category": "Core C++ Objects, Math & Utility Structs",
    "categoryId": "core-cpp-extra",
    "accent": "cyan",
    "module": "Core",
    "buildCs": "Core",
    "include": "Math/Color.h",
    "kind": "C++ struct",
    "inherits": [],
    "children": [],
    "oneLiner": "32-bit floating-point linear-space RGBA color used by materials, lights, Niagara VFX, and UMG widgets (supports HDR values > 1.0).",
    "overview": "FLinearColor stores four 32-bit floats (R, G, B, A) in physically linear color space rather than sRGB gamma space. Because its components are unbounded floats, it supports HDR emissive intensities (e.g., FLinearColor(10.f, 2.f, 0.5f) for glowing neon) and blends accurately in lighting and shader math.",
    "whenToUse": "Use FLinearColor for Material vector parameters, light colors, UMG tints, and HDR glow; use FColor (8-bit sRGB) for compact textures and debug draw calls.",
    "properties": [
      {
        "name": "R, G, B, A",
        "type": "float",
        "desc": "Linear RGBA channels (0.0–1.0 for standard colors; > 1.0 for HDR emissive)."
      },
      {
        "name": "White / Red / Green / Blue / Transparent",
        "type": "static const FLinearColor",
        "desc": "Built-in linear color constants."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "LerpUsingHSV",
        "signature": "static FLinearColor LerpUsingHSV(const FLinearColor& From, const FLinearColor& To, const float Progress)",
        "summary": "Interpolates smoothly between two colors in HSV space so health bars and elemental shifts stay vibrant instead of passing through muddy gray.",
        "params": [
          [
            "From",
            "Starting linear color."
          ],
          [
            "To",
            "Target linear color."
          ],
          [
            "Progress",
            "Blend factor in [0, 1]."
          ]
        ],
        "blueprint": "Linear Color Lerp (Using HSV)",
        "gotcha": "Use FMath::Lerp(A, B, Alpha) for RGB blending and LerpUsingHSV when transitioning across hues (like green -> yellow -> red health bars).",
        "snippetTitle": "Tint a health bar smoothly from red to green based on HP ratio",
        "snippet": "const FLinearColor BarColor = FLinearColor::LerpUsingHSV(FLinearColor::Red, FLinearColor::Green, HealthRatio);\nHealthBar->SetFillColorAndOpacity(BarColor);"
      },
      {
        "name": "ToFColor",
        "signature": "FColor ToFColor(const bool bSRGB) const",
        "summary": "Converts this linear float color into an 8-bit FColor (with optional linear-to-sRGB gamma encoding).",
        "params": [
          [
            "bSRGB",
            "Pass true for display/UI/debug colors, false for raw data textures like masks or normals."
          ]
        ],
        "blueprint": "To Color (sRGB)",
        "gotcha": "Passing bSRGB = false for UI or debug lines makes colors look noticeably too dark.",
        "snippetTitle": "Convert a linear material tint to FColor for DrawDebugSphere",
        "snippet": "DrawDebugSphere(GetWorld(), ImpactPoint, 25.f, 12, ShieldTint.ToFColor(true), false, 2.f);"
      },
      {
        "name": "FromSRGBColor",
        "signature": "static FLinearColor FromSRGBColor(const FColor& Color)",
        "summary": "Converts an 8-bit sRGB FColor (or hex color via FColor::FromHex) accurately into linear space.",
        "params": [
          [
            "Color",
            "8-bit sRGB FColor input."
          ]
        ],
        "blueprint": "Conv Color to LinearColor",
        "gotcha": "Never construct FLinearColor(FColor) directly if you want sRGB conversion—use FLinearColor::FromSRGBColor(FColor::FromHex(\"#00E5FF\")).",
        "snippetTitle": "Parse a brand hex color into an accurate linear UMG/Material color",
        "snippet": "const FLinearColor CyanAccent = FLinearColor::FromSRGBColor(FColor::FromHex(TEXT(\"#00E5FF\")));\nDynamicMat->SetVectorParameterValue(FName(\"EmissiveColor\"), CyanAccent * 4.0f);"
      },
      {
        "name": "CopyWithNewOpacity",
        "signature": "FLinearColor CopyWithNewOpacity(float NewOpacicty) const",
        "summary": "Returns a copy of this color with its Alpha channel replaced, leaving RGB untouched.",
        "params": [
          [
            "NewOpacicty",
            "New alpha value (0.0 = transparent, 1.0 = opaque)."
          ]
        ],
        "blueprint": "Make Linear Color",
        "gotcha": "Handy one-liner for fading HUD elements without creating temporary variables.",
        "snippetTitle": "Fade a HUD reticle icon without altering its RGB tint",
        "snippet": "ReticleImage->SetColorAndOpacity(BaseReticleColor.CopyWithNewOpacity(FadeAlpha));"
      }
    ]
  },
  {
    "name": "FBox",
    "category": "Core C++ Objects, Math & Utility Structs",
    "categoryId": "core-cpp-extra",
    "accent": "cyan",
    "module": "Core",
    "buildCs": "Core",
    "include": "Math/Box.h",
    "kind": "C++ struct",
    "inherits": [],
    "children": [],
    "oneLiner": "Axis-aligned 3D bounding box (AABB) defined by Min and Max corners for spatial queries, actor bounds, frustum culling, and procedural placement.",
    "overview": "FBox represents a world- or local-space Axis-Aligned Bounding Box (Min, Max, and IsValid). Unreal uses FBox everywhere for actor bounds (AActor::GetComponentsBoundingBox()), procedural room overlap checks, random spawn sampling, and octree/navigation queries.",
    "whenToUse": "Use FBox for fast 3D volume overlap checks, computing combined actor bounds, clamping positions inside play areas, or sampling random points inside a zone.",
    "properties": [
      {
        "name": "Min",
        "type": "FVector",
        "desc": "Minimum X, Y, Z corner of the bounding box."
      },
      {
        "name": "Max",
        "type": "FVector",
        "desc": "Maximum X, Y, Z corner of the bounding box."
      },
      {
        "name": "IsValid",
        "type": "uint8",
        "desc": "1 if the box contains valid extents, 0 if uninitialized (ForceInit)."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "IsInside",
        "signature": "bool IsInside(const FVector& In) const",
        "summary": "Returns true if the 3D point lies strictly inside the bounding box.",
        "params": [
          [
            "In",
            "3D point to test."
          ]
        ],
        "blueprint": "Is Point in Box",
        "gotcha": "Use IsInsideOrOn(Point) if points lying exactly on the box boundary should also count as inside.",
        "snippetTitle": "Check whether a player is inside a safe-zone bounding box",
        "snippet": "const FBox SafeZone = SafeZoneActor->GetComponentsBoundingBox();\nif (SafeZone.IsInsideOrOn(Player->GetActorLocation()))\n{\n    bPlayerInSafeZone = true;\n}"
      },
      {
        "name": "Intersect",
        "signature": "bool Intersect(const FBox& Other) const",
        "summary": "Fast O(1) AABB overlap test returning true if this box overlaps another FBox.",
        "params": [
          [
            "Other",
            "Second bounding box to test against."
          ]
        ],
        "blueprint": "N/A (C++ math)",
        "gotcha": "Great for rejecting overlapping procedural dungeon rooms before spawning actors.",
        "snippetTitle": "Reject overlapping rooms in a procedural level generator",
        "snippet": "for (const FBox& PlacedRoom : PlacedRoomBounds)\n{\n    if (CandidateRoomBox.ExpandBy(-10.f).Intersect(PlacedRoom))\n    {\n        return false; // Overlaps an existing room\n    }\n}"
      },
      {
        "name": "GetCenterAndExtents",
        "signature": "void GetCenterAndExtents(FVector& Center, FVector& Extents) const",
        "summary": "Outputs the center point and half-size extents of the box in one call.",
        "params": [
          [
            "Center",
            "Receives (Min + Max) * 0.5."
          ],
          [
            "Extents",
            "Receives (Max - Min) * 0.5 (half-dimensions)."
          ]
        ],
        "blueprint": "Get Box Center and Extents",
        "gotcha": "Remember Extents is HALF the box width/depth/height—which matches FCollisionShape::MakeBox(Extents) and DrawDebugBox directly!",
        "snippetTitle": "Run a box overlap query matching an actor's bounding box",
        "snippet": "FVector Center, HalfExtents;\nTargetBounds.GetCenterAndExtents(Center, HalfExtents);\nGetWorld()->OverlapMultiByChannel(Overlaps, Center, FQuat::Identity, ECC_Pawn, FCollisionShape::MakeBox(HalfExtents));"
      },
      {
        "name": "ExpandBy",
        "signature": "FBox ExpandBy(double W) const",
        "summary": "Returns a new FBox grown (or shrunk if negative) uniformly on all six faces by W centimeters.",
        "params": [
          [
            "W",
            "Padding in centimeters (positive grows, negative shrinks)."
          ]
        ],
        "blueprint": "Expand Box",
        "gotcha": "Combine multiple boxes effortlessly with CombinedBox += OtherBox; after initializing FBox CombinedBox(ForceInit);.",
        "snippetTitle": "Compute padded combined bounds around a group of props",
        "snippet": "FBox GroupBounds(ForceInit);\nfor (AActor* Prop : Props)\n{\n    GroupBounds += Prop->GetComponentsBoundingBox();\n}\nconst FBox PaddedBounds = GroupBounds.ExpandBy(50.f);"
      }
    ]
  },
  {
    "name": "FSoftObjectPath",
    "category": "Core C++ Objects, Math & Utility Structs",
    "categoryId": "core-cpp-extra",
    "accent": "cyan",
    "module": "CoreUObject",
    "buildCs": "CoreUObject",
    "include": "UObject/SoftObjectPath.h",
    "kind": "C++ struct",
    "inherits": [],
    "children": [
      "FSoftClassPath"
    ],
    "oneLiner": "Lightweight asset path reference that points to any Unreal asset without forcing it into memory until you load it asynchronously.",
    "overview": "FSoftObjectPath stores a package/asset path (such as /Game/Weapons/DA_PlasmaRifle.DA_PlasmaRifle) that Unreal's cooker automatically tracks and updates when assets are renamed or moved. It is the untyped foundation under TSoftObjectPtr<T> and works directly with FStreamableManager for hitch-free async streaming.",
    "whenToUse": "Use FSoftObjectPath (or typed TSoftObjectPtr<T>) for DataTables, save games, UI icons, and level assets that should stream on demand rather than loading everything at startup.",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "TryLoad",
        "signature": "UObject* TryLoad() const",
        "summary": "Synchronously loads the referenced asset if it isn't already in memory and returns the UObject pointer.",
        "params": [],
        "blueprint": "Load Asset Blocking",
        "gotcha": "TryLoad() blocks the game thread—prefer UAssetManager::GetStreamableManager().RequestAsyncLoad(SoftPath, Callback) during live gameplay.",
        "snippetTitle": "Load an asset asynchronously via FStreamableManager from a soft path",
        "snippet": "FStreamableManager& Streamable = UAssetManager::GetStreamableManager();\nStreamable.RequestAsyncLoad(WeaponAssetPath, FStreamableDelegate::CreateWeakLambda(this, [this]()\n{\n    if (UObject* Loaded = WeaponAssetPath.ResolveObject())\n    {\n        EquipWeaponAsset(Cast<UWeaponDataAsset>(Loaded));\n    }\n}));"
      },
      {
        "name": "ResolveObject",
        "signature": "UObject* ResolveObject() const",
        "summary": "Returns the UObject pointer ONLY if the asset is already loaded in memory; returns nullptr without triggering disk I/O.",
        "params": [],
        "blueprint": "Resolve Soft Reference",
        "gotcha": "Use ResolveObject() inside async load callbacks or fast checks where blocking disk reads are forbidden.",
        "snippetTitle": "Check if a texture asset is already resident in memory",
        "snippet": "if (UTexture2D* Icon = Cast<UTexture2D>(IconPath.ResolveObject()))\n{\n    ItemImage->SetBrushFromTexture(Icon);\n}"
      },
      {
        "name": "IsValid",
        "signature": "bool IsValid() const",
        "summary": "Returns true if this path is non-empty and properly formatted (does not guarantee the file exists on disk).",
        "params": [],
        "blueprint": "Is Valid Soft Object Path",
        "gotcha": "Always check IsValid() before queuing an async load request.",
        "snippetTitle": "Guard against unassigned DataTable asset paths",
        "snippet": "if (Row->MeshPath.IsValid())\n{\n    PathsToLoad.Add(Row->MeshPath);\n}"
      },
      {
        "name": "GetAssetName",
        "signature": "FString GetAssetName() const",
        "summary": "Extracts the short asset name (e.g., DA_PlasmaRifle) from the full package path.",
        "params": [],
        "blueprint": "Break Soft Object Path",
        "gotcha": "Useful for clean debug logs and UI labels without loading the asset.",
        "snippetTitle": "Log the short name of a pending streamed asset",
        "snippet": "UE_LOG(LogTemp, Log, TEXT(\"Streaming asset: %s\"), *WeaponAssetPath.GetAssetName());"
      }
    ]
  },
  {
    "name": "FPrimaryAssetId",
    "category": "Core C++ Objects, Math & Utility Structs",
    "categoryId": "core-cpp-extra",
    "accent": "cyan",
    "module": "CoreUObject",
    "buildCs": "CoreUObject",
    "include": "UObject/PrimaryAssetId.h",
    "kind": "C++ struct",
    "inherits": [],
    "children": [],
    "oneLiner": "Compact Type:Name identifier (e.g., Weapon:PlasmaRifle) used by UAssetManager to discover, bundle, cook, and async-load game content.",
    "overview": "FPrimaryAssetId combines a FPrimaryAssetType and an asset FName into a lightweight, save-game-friendly, network-replicable handle for any UPrimaryDataAsset or map. Unlike raw file paths, Primary Asset IDs stay stable even if you reorganize folders, and let UAssetManager load whole asset bundles (UI icons vs. 3D meshes) on demand.",
    "whenToUse": "Use FPrimaryAssetId to reference items, characters, quests, and maps in save files, multiplayer RPCs, and UAssetManager async load calls.",
    "properties": [
      {
        "name": "PrimaryAssetType",
        "type": "FPrimaryAssetType",
        "desc": "Category configured in Project Settings -> Asset Manager (e.g., 'Item', 'Character', 'Map')."
      },
      {
        "name": "PrimaryAssetName",
        "type": "FName",
        "desc": "Unique asset name within that type."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "IsValid",
        "signature": "bool IsValid() const",
        "summary": "Returns true when both PrimaryAssetType and PrimaryAssetName are valid non-None FNames.",
        "params": [],
        "blueprint": "Is Valid Primary Asset Id",
        "gotcha": "An ID can be syntactically valid yet not registered in Asset Manager if its folder isn't scanned in Project Settings -> Asset Manager.",
        "snippetTitle": "Async-load a weapon's UI bundle via UAssetManager using its FPrimaryAssetId",
        "snippet": "if (WeaponId.IsValid())\n{\n    UAssetManager::Get().LoadPrimaryAsset(\n        WeaponId,\n        { FName(\"UI\") },\n        FStreamableDelegate::CreateUObject(this, &UInventoryUI::OnWeaponLoaded, WeaponId));\n}"
      },
      {
        "name": "ToString",
        "signature": "FString ToString() const",
        "summary": "Formats the ID as Type:Name (for example, Item:HealthPotion) for JSON saves, backend APIs, or logs.",
        "params": [],
        "blueprint": "Conv PrimaryAssetId to String",
        "gotcha": "Use FPrimaryAssetId::FromString() to round-trip saved strings back into typed FPrimaryAssetIds.",
        "snippetTitle": "Serialize a Primary Asset ID into a JSON save slot",
        "snippet": "SaveObject->EquippedWeaponIdString = EquippedWeaponId.ToString();"
      },
      {
        "name": "FromString",
        "signature": "static FPrimaryAssetId FromString(const FString& String)",
        "summary": "Parses a Type:Name string back into an FPrimaryAssetId.",
        "params": [
          [
            "String",
            "Formatted Type:Name string."
          ]
        ],
        "blueprint": "Conv String to PrimaryAssetId",
        "gotcha": "Returns an invalid FPrimaryAssetId if the string lacks a colon separator; check .IsValid() afterward.",
        "snippetTitle": "Restore a Primary Asset ID from a backend inventory response",
        "snippet": "const FPrimaryAssetId ItemId = FPrimaryAssetId::FromString(TEXT(\"Item:HealthPotion\"));\nif (ItemId.IsValid())\n{\n    RequestItemLoad(ItemId);\n}"
      },
      {
        "name": "ParseTypeAndName",
        "signature": "static FPrimaryAssetId ParseTypeAndName(FName TypeAndName)",
        "summary": "Parses an FName formatted as Type:Name directly into an FPrimaryAssetId without FString allocations.",
        "params": [
          [
            "TypeAndName",
            "Combined Type:Name FName."
          ]
        ],
        "blueprint": "N/A (C++ helper)",
        "gotcha": "Convenient when reading compact IDs from DataTables or Gameplay Tag-driven tables.",
        "snippetTitle": "Parse a DataTable FName into a Primary Asset ID",
        "snippet": "const FPrimaryAssetId QuestId = FPrimaryAssetId::ParseTypeAndName(Row->QuestAssetKey);"
      }
    ]
  },
  {
    "name": "FGuid",
    "category": "Core C++ Objects, Math & Utility Structs",
    "categoryId": "core-cpp-extra",
    "accent": "cyan",
    "module": "Core",
    "buildCs": "Core",
    "include": "Misc/Guid.h",
    "kind": "C++ struct",
    "inherits": [],
    "children": [],
    "oneLiner": "128-bit globally unique identifier (UUID) for persistent save-game IDs, inventory instances, procedural entities, and multiplayer correlation.",
    "overview": "FGuid stores four 32-bit unsigned integers (A, B, C, D) representing a standard 128-bit UUID. Because it is tiny, fast to hash in a TMap, Blueprint-exposed, and replicates cleanly, it is the standard way to give every dropped item, quest instance, placed building piece, or save slot a collision-free permanent ID.",
    "whenToUse": "Use FGuid whenever runtime instances need stable unique IDs that survive save/load cycles or cross-network lookups.",
    "properties": [
      {
        "name": "A, B, C, D",
        "type": "uint32",
        "desc": "Four 32-bit words forming the 128-bit identifier."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "NewGuid",
        "signature": "static FGuid NewGuid()",
        "summary": "Generates a brand-new globally unique 128-bit identifier using platform entropy.",
        "params": [],
        "blueprint": "New Guid",
        "gotcha": "Do NOT call FGuid::NewGuid() inside a UObject C++ constructor—the CDO and every copy would share or churn IDs; generate it in OnConstruction or when spawning an instance.",
        "snippetTitle": "Assign a unique persistent ID when creating an inventory item",
        "snippet": "FInventoryItem NewItem;\nNewItem.InstanceId = FGuid::NewGuid();\nNewItem.ItemAssetId = PotionAssetId;\nInventoryMap.Add(NewItem.InstanceId, NewItem);"
      },
      {
        "name": "ToString",
        "signature": "FString ToString(EGuidFormats Format = EGuidFormats::Digits) const",
        "summary": "Formats the GUID as a hex string—pass EGuidFormats::DigitsWithHyphensLower for standard RFC 4122 UUIDs used by web APIs.",
        "params": [
          [
            "Format",
            "Output format (Digits, DigitsWithHyphens, DigitsWithHyphensLower, etc.)."
          ]
        ],
        "blueprint": "Conv Guid to String",
        "gotcha": "Default Digits omits hyphens (3F2504E0...); REST APIs and SQL databases usually expect EGuidFormats::DigitsWithHyphensLower.",
        "snippetTitle": "Format a match ID as a standard hyphenated lowercase UUID for a REST API",
        "snippet": "const FString MatchUuid = MatchGuid.ToString(EGuidFormats::DigitsWithHyphensLower);"
      },
      {
        "name": "Parse",
        "signature": "static bool Parse(const FString& GuidString, FGuid& OutGuid)",
        "summary": "Parses any standard GUID string format (with or without hyphens/braces) into an FGuid.",
        "params": [
          [
            "GuidString",
            "Input hex UUID string."
          ],
          [
            "OutGuid",
            "Populated FGuid on success."
          ]
        ],
        "blueprint": "Parse String to Guid",
        "gotcha": "Always check the returned bool before using OutGuid as a TMap key.",
        "snippetTitle": "Parse a UUID received from a backend JSON payload",
        "snippet": "FGuid ParsedId;\nif (FGuid::Parse(JsonMatchId, ParsedId))\n{\n    LookupMatch(ParsedId);\n}"
      },
      {
        "name": "IsValid",
        "signature": "bool IsValid() const",
        "summary": "Returns true if at least one of A, B, C, D is non-zero.",
        "params": [],
        "blueprint": "Is Valid Guid",
        "gotcha": "A default-constructed FGuid() is all zeros (IsValid() == false), making it a clean sentinel for 'unassigned'.",
        "snippetTitle": "Generate a persistent actor ID only if one is not already assigned",
        "snippet": "if (!PersistentSaveId.IsValid())\n{\n    PersistentSaveId = FGuid::NewGuid();\n}"
      }
    ]
  }
];
