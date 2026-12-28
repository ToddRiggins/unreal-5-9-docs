// Wave 9 — Landscape, Voxel Geometry Script & XR (10 classes)
export const WAVE9_LANDSCAPE_VOXEL_XR = [
  {
    "name": "ALandscapeProxy",
    "category": "Landscape, Voxel Geometry Script & XR",
    "categoryId": "wave9-landscape-voxel-xr",
    "accent": "emerald",
    "module": "Landscape",
    "buildCs": "Landscape",
    "include": "LandscapeProxy.h",
    "kind": "APartitionActor / AActor",
    "inherits": [
      "APartitionActor",
      "AActor",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Base actor for landscape terrain. Holds the landscape components, materials, and collision, and answers height and physical material queries.",
    "overview": "ALandscapeProxy is the base class of landscape actors. ALandscape is the main landscape actor, and ALandscapeStreamingProxy represents a streamed piece of a World Partition landscape. The proxy owns the ULandscapeComponent grid that stores heightmaps and weightmaps. It is the terrain object you query for ground height, similar to Unity's Terrain or Godot's terrain plugins.",
    "whenToUse": "Use ALandscapeProxy (or ALandscape) in C++ to query terrain height, change landscape material parameters, or export heightmaps. ALandscape already has a reference page; this page covers the shared proxy behavior used by streaming proxies too.",
    "properties": [
      {
        "name": "LandscapeMaterial",
        "type": "TObjectPtr<UMaterialInterface>",
        "desc": "Material used to render the landscape."
      },
      {
        "name": "LandscapeComponents",
        "type": "TArray<TObjectPtr<ULandscapeComponent>>",
        "desc": "The grid components that make up this proxy."
      },
      {
        "name": "ComponentSizeQuads",
        "type": "int32",
        "desc": "Size of each component in quads."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "GetHeightAtLocation",
        "signature": "TOptional<float> GetHeightAtLocation(FVector Location, EHeightfieldSource HeightFieldSource = EHeightfieldSource::Complex) const",
        "summary": "Returns the landscape height at a world location, if the location is over this landscape.",
        "params": [
          [
            "Location (FVector)",
            "World location to sample."
          ],
          [
            "HeightFieldSource (EHeightfieldSource)",
            "Simple or complex collision heightfield."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Check IsSet() before using the value; it is unset when the location is outside the landscape.",
        "snippetTitle": "Place an object on the terrain",
        "snippet": "#include \"LandscapeProxy.h\"\n\nbool PlaceOnGround(ALandscapeProxy* Landscape, FVector& Location)\n{\n    TOptional<float> Height = Landscape->GetHeightAtLocation(Location);\n    if (Height.IsSet())\n    {\n        Location.Z = Height.GetValue();\n        return true;\n    }\n    return false;\n}"
      },
      {
        "name": "GetPhysicalMaterialAtLocation",
        "signature": "UPhysicalMaterial* GetPhysicalMaterialAtLocation(FVector WorldLocation, EHeightfieldSource HeightFieldSource = EHeightfieldSource::Complex) const",
        "summary": "Returns the physical material of the dominant landscape layer at a location.",
        "params": [
          [
            "WorldLocation (FVector)",
            "World location to sample."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Layer info objects must have physical materials assigned for this to return something useful.",
        "snippetTitle": "Pick footstep sounds by terrain layer",
        "snippet": "UPhysicalMaterial* Ground = Landscape->GetPhysicalMaterialAtLocation(CharacterLocation);\nif (Ground == DirtMaterial)\n{\n    PlayFootstep(DirtSound);\n}"
      },
      {
        "name": "SetLandscapeMaterialScalarParameterValue",
        "signature": "void SetLandscapeMaterialScalarParameterValue(FName ParameterName, float Value)",
        "summary": "Sets a scalar parameter on the landscape's material instances.",
        "params": [
          [
            "ParameterName (FName)",
            "Material parameter name."
          ],
          [
            "Value (float)",
            "New value."
          ]
        ],
        "blueprint": "Editor Set Landscape Material Scalar Parameter Value",
        "gotcha": "Only affects parameters exposed by the landscape material.",
        "snippetTitle": "Wet the terrain with rain",
        "snippet": "Landscape->SetLandscapeMaterialScalarParameterValue(TEXT(\"Wetness\"), 0.8f);"
      }
    ],
    "related": [
      "ALandscape",
      "ULandscapeComponent",
      "ULandscapeLayerInfoObject"
    ]
  },
  {
    "name": "ULandscapeComponent",
    "category": "Landscape, Voxel Geometry Script & XR",
    "categoryId": "wave9-landscape-voxel-xr",
    "accent": "emerald",
    "module": "Landscape",
    "buildCs": "Landscape",
    "include": "LandscapeComponent.h",
    "kind": "UPrimitiveComponent",
    "inherits": [
      "UPrimitiveComponent",
      "USceneComponent",
      "UActorComponent",
      "UObject"
    ],
    "children": [],
    "oneLiner": "One tile of a landscape: a heightmap section plus weightmaps for painted layers, collision, and grass.",
    "overview": "A landscape is split into a grid of ULandscapeComponent tiles. Each component stores a heightmap texture, weightmap textures for painted layers, and a collision component. Understanding components helps when you read or modify terrain data, debug LOD, or work with grass and physical materials.",
    "whenToUse": "Use ULandscapeComponent when working with a specific terrain tile, for example reading layer weights at a location or forcing an LOD for debugging.",
    "properties": [
      {
        "name": "SectionBaseX / SectionBaseY",
        "type": "int32",
        "desc": "Offset of this component in landscape vertex coordinates."
      },
      {
        "name": "ComponentSizeQuads",
        "type": "int32",
        "desc": "Component size in quads."
      },
      {
        "name": "WeightmapLayerAllocations",
        "type": "TArray<FWeightmapLayerAllocationInfo>",
        "desc": "Which painted layers are stored in which weightmap channels."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "GetHeightmap",
        "signature": "UTexture2D* GetHeightmap(bool bEditing = false) const",
        "summary": "Returns the heightmap texture of this component.",
        "params": [
          [
            "bEditing (bool)",
            "Return the edit-layer heightmap when editing."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Height data is packed into texture channels; decode it rather than reading colors directly.",
        "snippetTitle": "Get a component heightmap",
        "snippet": "#include \"LandscapeComponent.h\"\n\nUTexture2D* Heightmap = LandscapeComponent->GetHeightmap();"
      },
      {
        "name": "GetLayerWeightAtLocation",
        "signature": "float GetLayerWeightAtLocation(const FVector& InLocation, ULandscapeLayerInfoObject* LayerInfo, TArray<uint8>* LayerCache = nullptr, bool bUseEditingWeightmap = false)",
        "summary": "Returns the painted weight (0 to 1) of a layer at a world location.",
        "params": [
          [
            "InLocation (const FVector&)",
            "World location."
          ],
          [
            "LayerInfo (ULandscapeLayerInfoObject*)",
            "Layer to query."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Weights are blended across layers; the dominant layer has the highest weight.",
        "snippetTitle": "Check grass layer weight under the player",
        "snippet": "const float GrassWeight = LandscapeComponent->GetLayerWeightAtLocation(PlayerLocation, GrassLayerInfo);\nif (GrassWeight > 0.5f)\n{\n    // Player stands on grass.\n}"
      },
      {
        "name": "SetForcedLOD",
        "signature": "void SetForcedLOD(int32 InForcedLOD)",
        "summary": "Forces a specific LOD for this component (-1 restores automatic LOD).",
        "params": [
          [
            "InForcedLOD (int32)",
            "LOD index, or -1 for auto."
          ]
        ],
        "blueprint": "Set Forced LOD",
        "gotcha": "Mostly a debugging or cinematic tool.",
        "snippetTitle": "Force highest detail",
        "snippet": "LandscapeComponent->SetForcedLOD(0);"
      }
    ],
    "related": [
      "ALandscapeProxy",
      "ALandscape",
      "ULandscapeLayerInfoObject"
    ]
  },
  {
    "name": "ULandscapeLayerInfoObject",
    "category": "Landscape, Voxel Geometry Script & XR",
    "categoryId": "wave9-landscape-voxel-xr",
    "accent": "emerald",
    "module": "Landscape",
    "buildCs": "Landscape",
    "include": "LandscapeLayerInfoObject.h",
    "kind": "UObject asset",
    "inherits": [
      "UObject"
    ],
    "children": [],
    "oneLiner": "Asset that defines a paintable landscape layer: its name, physical material, hardness, and blend behavior.",
    "overview": "ULandscapeLayerInfoObject describes one paint layer of a landscape, such as Grass, Dirt, or Rock. It stores the layer name, the physical material used for footsteps and traces, and blending options. Weightmaps in landscape components store how much of each layer is painted at each point.",
    "whenToUse": "Create layer info assets for each terrain layer, assign them in the Landscape paint mode, and use them in C++ queries such as GetLayerWeightAtLocation.",
    "properties": [
      {
        "name": "LayerName",
        "type": "FName",
        "desc": "Name of the layer."
      },
      {
        "name": "PhysMaterial",
        "type": "TObjectPtr<UPhysicalMaterial>",
        "desc": "Physical material associated with this layer."
      },
      {
        "name": "Hardness",
        "type": "float",
        "desc": "Hardness used by erosion tools."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "GetLayerName",
        "signature": "FName GetLayerName() const",
        "summary": "Returns the layer name.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Layer names must match the layer names used in the landscape material.",
        "snippetTitle": "Log layer name",
        "snippet": "#include \"LandscapeLayerInfoObject.h\"\n\nUE_LOG(LogTemp, Log, TEXT(\"Layer: %s\"), *LayerInfo->GetLayerName().ToString());"
      },
      {
        "name": "GetPhysicalMaterial",
        "signature": "UPhysicalMaterial* GetPhysicalMaterial() const",
        "summary": "Returns the physical material assigned to the layer.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "May be nullptr if no physical material is assigned.",
        "snippetTitle": "Get surface type for footsteps",
        "snippet": "if (UPhysicalMaterial* PhysMat = LayerInfo->GetPhysicalMaterial())\n{\n    // Choose a footstep sound from PhysMat->SurfaceType.\n}"
      },
      {
        "name": "SetLayerName",
        "signature": "void SetLayerName(FName InName)",
        "summary": "Renames the layer (editor).",
        "params": [
          [
            "InName (FName)",
            "New layer name."
          ]
        ],
        "blueprint": "C++ only (editor)",
        "gotcha": "Renaming a layer can break material layer references; update the landscape material too.",
        "snippetTitle": "Rename a layer in an editor tool",
        "snippet": "#if WITH_EDITOR\nLayerInfo->SetLayerName(TEXT(\"Moss\"));\n#endif"
      }
    ],
    "related": [
      "ULandscapeComponent",
      "ALandscapeProxy",
      "ALandscape"
    ]
  },
  {
    "name": "UGeometryScriptLibrary_MeshVoxelFunctions",
    "category": "Landscape, Voxel Geometry Script & XR",
    "categoryId": "wave9-landscape-voxel-xr",
    "accent": "emerald",
    "module": "GeometryScriptingCore",
    "buildCs": "GeometryScriptingCore",
    "include": "GeometryScript/MeshVoxelFunctions.h",
    "kind": "UBlueprintFunctionLibrary (Geometry Scripting plugin)",
    "inherits": [
      "UBlueprintFunctionLibrary",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Geometry Script functions that rebuild a dynamic mesh through voxels: solidify (voxel wrap) and morphology (offset, dilate, contract).",
    "overview": "UGeometryScriptLibrary_MeshVoxelFunctions converts a mesh into a voxel grid (a signed distance field) and back into a mesh. Apply Mesh Solidify (Voxel Wrap) replaces the mesh with a watertight voxelized approximation, which is great for cleaning messy or self-intersecting geometry. Apply Mesh Morphology offsets the surface outward or inward, closing gaps or shrinking the shape. This is close to voxel remeshing in sculpting tools and useful for voxel-built models exported from editors.",
    "whenToUse": "Enable the Geometry Script plugin. Use these functions on a UDynamicMesh to make a watertight version of a model, merge overlapping parts into one shell, or thicken or shrink a shape.",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "ApplyMeshSolidify",
        "signature": "static UDynamicMesh* ApplyMeshSolidify(UDynamicMesh* TargetMesh, FGeometryScriptSolidifyOptions Options, UGeometryScriptDebug* Debug = nullptr)",
        "summary": "Replaces the mesh with a voxelized-and-meshed approximation (VoxWrap).",
        "params": [
          [
            "TargetMesh (UDynamicMesh*)",
            "Mesh to rebuild."
          ],
          [
            "Options (FGeometryScriptSolidifyOptions)",
            "Grid resolution, voxel size, and smoothing options."
          ]
        ],
        "blueprint": "Apply Mesh Solidify (Voxel Wrap)",
        "gotcha": "Higher grid resolution keeps more detail but costs more memory and time.",
        "snippetTitle": "Make a voxel model watertight",
        "snippet": "#include \"GeometryScript/MeshVoxelFunctions.h\"\n\nvoid SolidifyVoxelModel(UDynamicMesh* Mesh)\n{\n    FGeometryScriptSolidifyOptions Options;\n    Options.GridParameters.SizeMethod = EGeometryScriptGridSizingMethod::GridResolution;\n    Options.GridParameters.GridResolution = 128;\n    UGeometryScriptLibrary_MeshVoxelFunctions::ApplyMeshSolidify(Mesh, Options);\n}"
      },
      {
        "name": "ApplyMeshMorphology",
        "signature": "static UDynamicMesh* ApplyMeshMorphology(UDynamicMesh* TargetMesh, FGeometryScriptMorphologyOptions Options, UGeometryScriptDebug* Debug = nullptr)",
        "summary": "Replaces the mesh with an SDF-based offset mesh (VoxOffset): dilate, contract, close, or open.",
        "params": [
          [
            "TargetMesh (UDynamicMesh*)",
            "Mesh to modify."
          ],
          [
            "Options (FGeometryScriptMorphologyOptions)",
            "Operation type, distance, and grid settings."
          ]
        ],
        "blueprint": "Apply Mesh Morphology (Voxel Offset)",
        "gotcha": "Large offsets can remove thin details.",
        "snippetTitle": "Thicken a thin voxel shell",
        "snippet": "FGeometryScriptMorphologyOptions Morph;\nMorph.Operation = EGeometryScriptMorphologicalOpType::Dilate;\nMorph.Distance = 2.0f;\nUGeometryScriptLibrary_MeshVoxelFunctions::ApplyMeshMorphology(Mesh, Morph);"
      }
    ],
    "related": [
      "UDynamicMesh",
      "UDynamicMeshComponent",
      "UGeometryScriptLibrary_RemeshingFunctions",
      "UGeometryScriptLibrary_CollisionFunctions"
    ]
  },
  {
    "name": "UGeometryScriptLibrary_RemeshingFunctions",
    "category": "Landscape, Voxel Geometry Script & XR",
    "categoryId": "wave9-landscape-voxel-xr",
    "accent": "emerald",
    "module": "GeometryScriptingCore",
    "buildCs": "GeometryScriptingCore",
    "include": "GeometryScript/MeshRemeshFunctions.h",
    "kind": "UBlueprintFunctionLibrary (Geometry Scripting plugin)",
    "inherits": [
      "UBlueprintFunctionLibrary",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Geometry Script remeshing functions that rebuild a dynamic mesh with evenly sized, well-shaped triangles.",
    "overview": "Remeshing replaces the triangles of a mesh with a new triangulation while keeping the shape. Uniform remeshing makes triangles roughly the same size, which helps deformation, simulation, and further editing. Voxel models and generated meshes often have uneven triangles, so remeshing is a common cleanup step.",
    "whenToUse": "Use remeshing after voxel solidify, booleans, or procedural generation when you need evenly sized triangles.",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "ApplyUniformRemesh",
        "signature": "static UDynamicMesh* ApplyUniformRemesh(UDynamicMesh* TargetMesh, FGeometryScriptRemeshOptions RemeshOptions, FGeometryScriptUniformRemeshOptions UniformOptions, UGeometryScriptDebug* Debug = nullptr)",
        "summary": "Applies uniform remeshing to the target mesh.",
        "params": [
          [
            "TargetMesh (UDynamicMesh*)",
            "Mesh to remesh."
          ],
          [
            "RemeshOptions (FGeometryScriptRemeshOptions)",
            "Smoothing, projection, and constraint options."
          ],
          [
            "UniformOptions (FGeometryScriptUniformRemeshOptions)",
            "Target triangle size or count."
          ]
        ],
        "blueprint": "Apply Uniform Remesh",
        "gotcha": "Smaller target edge lengths create many more triangles.",
        "snippetTitle": "Remesh a generated mesh uniformly",
        "snippet": "#include \"GeometryScript/MeshRemeshFunctions.h\"\n\nvoid RemeshUniform(UDynamicMesh* Mesh)\n{\n    FGeometryScriptRemeshOptions RemeshOptions;\n    FGeometryScriptUniformRemeshOptions UniformOptions;\n    UniformOptions.TargetType = EGeometryScriptUniformRemeshTargetType::TriangleCount;\n    UniformOptions.TargetTriangleCount = 5000;\n    UGeometryScriptLibrary_RemeshingFunctions::ApplyUniformRemesh(Mesh, RemeshOptions, UniformOptions);\n}"
      }
    ],
    "related": [
      "UDynamicMesh",
      "UGeometryScriptLibrary_MeshVoxelFunctions",
      "UGeometryScriptLibrary_MeshBasicEditFunctions"
    ]
  },
  {
    "name": "UGeometryScriptLibrary_CollisionFunctions",
    "category": "Landscape, Voxel Geometry Script & XR",
    "categoryId": "wave9-landscape-voxel-xr",
    "accent": "emerald",
    "module": "GeometryScriptingCore",
    "buildCs": "GeometryScriptingCore",
    "include": "GeometryScript/CollisionFunctions.h",
    "kind": "UBlueprintFunctionLibrary (Geometry Scripting plugin)",
    "inherits": [
      "UBlueprintFunctionLibrary",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Geometry Script functions that generate and assign simple collision (convex hulls, boxes, spheres) for dynamic mesh components and static meshes.",
    "overview": "Procedural meshes need collision to block players and physics objects. UGeometryScriptLibrary_CollisionFunctions builds simple collision shapes from a dynamic mesh, such as convex hulls, and applies them to a UDynamicMeshComponent or a static mesh. It can also combine and simplify collision shapes.",
    "whenToUse": "Use it after generating or editing a procedural mesh at runtime so the mesh has collision that matches its shape.",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "SetSimpleCollisionOfDynamicMeshComponent",
        "signature": "static void SetSimpleCollisionOfDynamicMeshComponent(const FGeometryScriptSimpleCollision& SimpleCollision, UDynamicMeshComponent* DynamicMeshComponent, FGeometryScriptSetSimpleCollisionOptions Options, UGeometryScriptDebug* Debug = nullptr)",
        "summary": "Assigns a set of simple collision shapes to a dynamic mesh component.",
        "params": [
          [
            "SimpleCollision (const FGeometryScriptSimpleCollision&)",
            "Collision shapes to assign."
          ],
          [
            "DynamicMeshComponent (UDynamicMeshComponent*)",
            "Component that receives the collision."
          ],
          [
            "Options (FGeometryScriptSetSimpleCollisionOptions)",
            "Options such as emitting an editor transaction."
          ]
        ],
        "blueprint": "Set Simple Collision Of Dynamic Mesh Component",
        "gotcha": "The component still needs collision enabled (for example Query and Physics) before the shapes block anything.",
        "snippetTitle": "Give a procedural mesh simple collision",
        "snippet": "#include \"GeometryScript/CollisionFunctions.h\"\n\nvoid ApplyCollision(UDynamicMeshComponent* MeshComp, const FGeometryScriptSimpleCollision& Shapes)\n{\n    FGeometryScriptSetSimpleCollisionOptions Options;\n    UGeometryScriptLibrary_CollisionFunctions::SetSimpleCollisionOfDynamicMeshComponent(Shapes, MeshComp, Options);\n    MeshComp->SetCollisionEnabled(ECollisionEnabled::QueryAndPhysics);\n}"
      },
      {
        "name": "ResetDynamicMeshCollision",
        "signature": "static void ResetDynamicMeshCollision(UDynamicMeshComponent* Component, bool bEmitTransaction = false, UGeometryScriptDebug* Debug = nullptr)",
        "summary": "Clears the simple collision shapes from a dynamic mesh component.",
        "params": [
          [
            "Component (UDynamicMeshComponent*)",
            "Component to clear."
          ],
          [
            "bEmitTransaction (bool)",
            "Record an editor transaction."
          ]
        ],
        "blueprint": "Reset Dynamic Mesh Collision",
        "gotcha": "Regenerate collision after changing the mesh, otherwise the old shapes no longer match.",
        "snippetTitle": "Clear old collision before regenerating",
        "snippet": "UGeometryScriptLibrary_CollisionFunctions::ResetDynamicMeshCollision(MeshComp);"
      },
      {
        "name": "CombineSimpleCollision",
        "signature": "static void CombineSimpleCollision(FGeometryScriptSimpleCollision& CollisionToUpdate, const FGeometryScriptSimpleCollision& AppendCollision, UGeometryScriptDebug* Debug = nullptr)",
        "summary": "Adds the simple collision shapes from one collision set to another.",
        "params": [
          [
            "CollisionToUpdate (FGeometryScriptSimpleCollision&)",
            "Collision set that receives the shapes."
          ],
          [
            "AppendCollision (const FGeometryScriptSimpleCollision&)",
            "Shapes to add."
          ]
        ],
        "blueprint": "Combine Simple Collision",
        "gotcha": "Combining many shapes increases physics cost; simplify convex hulls when possible.",
        "snippetTitle": "Merge collision from two mesh parts",
        "snippet": "UGeometryScriptLibrary_CollisionFunctions::CombineSimpleCollision(BodyCollision, WheelCollision);"
      }
    ],
    "related": [
      "UDynamicMeshComponent",
      "UDynamicMesh",
      "UGeometryScriptLibrary_MeshVoxelFunctions"
    ]
  },
  {
    "name": "UHeadMountedDisplayFunctionLibrary",
    "category": "Landscape, Voxel Geometry Script & XR",
    "categoryId": "wave9-landscape-voxel-xr",
    "accent": "emerald",
    "module": "XRBase",
    "buildCs": "XRBase",
    "include": "HeadMountedDisplayFunctionLibrary.h",
    "kind": "UBlueprintFunctionLibrary (XRBase plugin)",
    "inherits": [
      "UBlueprintFunctionLibrary",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Blueprint and C++ helpers for VR headsets: enable the HMD, read head pose, set tracking origin, and configure the spectator screen.",
    "overview": "UHeadMountedDisplayFunctionLibrary is the main gameplay-facing XR library. It answers whether a headset is enabled, returns the head orientation and position, sets the tracking origin (floor or eye level), and controls world scale and spectator screen output. It is similar to Unity's XR InputDevices head pose queries or Godot's XRServer.",
    "whenToUse": "Use it in VR games to check headset state, recenter the view, or switch tracking origin. For controller poses, use UMotionControllerComponent.",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "IsHeadMountedDisplayEnabled",
        "signature": "static bool IsHeadMountedDisplayEnabled()",
        "summary": "Returns true if a head-mounted display is enabled.",
        "params": [],
        "blueprint": "Is Head Mounted Display Enabled",
        "gotcha": "Returns false in desktop play even if a headset is connected but disabled.",
        "snippetTitle": "Branch VR vs desktop logic",
        "snippet": "#include \"HeadMountedDisplayFunctionLibrary.h\"\n\nif (UHeadMountedDisplayFunctionLibrary::IsHeadMountedDisplayEnabled())\n{\n    SetupVRControls();\n}"
      },
      {
        "name": "GetOrientationAndPosition",
        "signature": "static void GetOrientationAndPosition(FRotator& DeviceRotation, FVector& DevicePosition)",
        "summary": "Returns the HMD orientation and position in tracking space.",
        "params": [
          [
            "DeviceRotation (FRotator&)",
            "Receives head rotation."
          ],
          [
            "DevicePosition (FVector&)",
            "Receives head position."
          ]
        ],
        "blueprint": "Get Orientation and Position",
        "gotcha": "The position is relative to the tracking origin, not the world.",
        "snippetTitle": "Read head pose",
        "snippet": "FRotator HeadRot;\nFVector HeadPos;\nUHeadMountedDisplayFunctionLibrary::GetOrientationAndPosition(HeadRot, HeadPos);"
      },
      {
        "name": "SetTrackingOrigin",
        "signature": "static void SetTrackingOrigin(EHMDTrackingOrigin::Type Origin)",
        "summary": "Sets the tracking origin to floor level or eye level.",
        "params": [
          [
            "Origin (EHMDTrackingOrigin::Type)",
            "Floor or eye level."
          ]
        ],
        "blueprint": "Set Tracking Origin",
        "gotcha": "Changing the origin moves the player's view height; do it during setup, not mid-action.",
        "snippetTitle": "Use floor-level tracking",
        "snippet": "UHeadMountedDisplayFunctionLibrary::SetTrackingOrigin(EHMDTrackingOrigin::Floor);"
      },
      {
        "name": "ResetOrientationAndPosition",
        "signature": "static void ResetOrientationAndPosition(float Yaw = 0.f, EOrientPositionSelector::Type Options = EOrientPositionSelector::OrientationAndPosition)",
        "summary": "Recenters the headset orientation and position.",
        "params": [
          [
            "Yaw (float)",
            "Yaw to reset to."
          ]
        ],
        "blueprint": "Reset Orientation and Position",
        "gotcha": "Recentering changes the player's forward direction.",
        "snippetTitle": "Recenter the VR view",
        "snippet": "UHeadMountedDisplayFunctionLibrary::ResetOrientationAndPosition();"
      }
    ],
    "related": [
      "UMotionControllerComponent",
      "IXRTrackingSystem",
      "UXRDeviceVisualizationComponent"
    ]
  },
  {
    "name": "UMotionControllerComponent",
    "category": "Landscape, Voxel Geometry Script & XR",
    "categoryId": "wave9-landscape-voxel-xr",
    "accent": "emerald",
    "module": "HeadMountedDisplay",
    "buildCs": "HeadMountedDisplay",
    "include": "MotionControllerComponent.h",
    "kind": "UPrimitiveComponent",
    "inherits": [
      "UPrimitiveComponent",
      "USceneComponent",
      "UActorComponent",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Component that follows a VR motion controller or hand, so you can attach controller meshes, lasers, or grab logic to it.",
    "overview": "UMotionControllerComponent tracks a motion source such as Left, Right, or a hand tracking source, and updates its transform every frame. Attach controller models or interaction components to it. It is the Unreal equivalent of a tracked controller node, like Unity's tracked pose driver or Godot's XRController3D.",
    "whenToUse": "Add two motion controller components to a VR pawn, set their Motion Source to Left and Right, and attach hand meshes or interaction tools.",
    "properties": [
      {
        "name": "MotionSource",
        "type": "FName",
        "desc": "Tracked source, such as Left, Right, LeftGrip, or RightAim."
      },
      {
        "name": "bDisplayDeviceModel",
        "type": "bool",
        "desc": "Show the controller model automatically."
      },
      {
        "name": "PlayerIndex",
        "type": "int32",
        "desc": "Player whose controller is tracked."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "SetTrackingMotionSource",
        "signature": "void SetTrackingMotionSource(const FName NewSource)",
        "summary": "Changes which motion source the component tracks.",
        "params": [
          [
            "NewSource (const FName)",
            "Motion source name."
          ]
        ],
        "blueprint": "Set Tracking Motion Source",
        "gotcha": "Use the source names provided by the XR runtime, such as Left or Right.",
        "snippetTitle": "Switch to the left grip pose",
        "snippet": "#include \"MotionControllerComponent.h\"\n\nLeftController->SetTrackingMotionSource(TEXT(\"LeftGrip\"));"
      },
      {
        "name": "IsTracked",
        "signature": "bool IsTracked() const",
        "summary": "Returns whether the controller is currently tracked.",
        "params": [],
        "blueprint": "Is Tracked (motion controller)",
        "gotcha": "Controllers lose tracking when they leave the sensors' view; hide lasers or pause interaction when false.",
        "snippetTitle": "Skip input when not tracked",
        "snippet": "if (!RightController->IsTracked())\n{\n    return;\n}"
      },
      {
        "name": "GetHandJointPosition",
        "signature": "FVector GetHandJointPosition(int jointIndex, bool& bValueFound)",
        "summary": "Returns the position of a hand tracking joint.",
        "params": [
          [
            "jointIndex (int)",
            "Joint index."
          ],
          [
            "bValueFound (bool&)",
            "Set to true if the joint was found."
          ]
        ],
        "blueprint": "Get Hand Joint Position",
        "gotcha": "Only valid when hand tracking is active.",
        "snippetTitle": "Read the index fingertip",
        "snippet": "bool bFound = false;\nFVector Tip = RightController->GetHandJointPosition(10, bFound);"
      }
    ],
    "related": [
      "UHeadMountedDisplayFunctionLibrary",
      "UXRDeviceVisualizationComponent",
      "IXRTrackingSystem"
    ]
  },
  {
    "name": "UXRDeviceVisualizationComponent",
    "category": "Landscape, Voxel Geometry Script & XR",
    "categoryId": "wave9-landscape-voxel-xr",
    "accent": "emerald",
    "module": "XRBase",
    "buildCs": "XRBase",
    "include": "XRDeviceVisualizationComponent.h",
    "kind": "UStaticMeshComponent (XRBase plugin)",
    "inherits": [
      "UStaticMeshComponent",
      "UMeshComponent",
      "UPrimitiveComponent",
      "USceneComponent",
      "UActorComponent",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Static mesh component that displays the model of a tracked XR device, such as a VR controller.",
    "overview": "UXRDeviceVisualizationComponent shows the controller model provided by the XR runtime, or a custom mesh. It is usually placed under a UMotionControllerComponent so it follows the controller. It can hide itself when the device is not tracked.",
    "whenToUse": "Use it to show controller models in VR without manually loading each headset's controller mesh.",
    "properties": [
      {
        "name": "bIsVisualizationActive",
        "type": "bool",
        "desc": "Whether the visualization is shown."
      },
      {
        "name": "DisplayModelSource",
        "type": "FName",
        "desc": "Source of the device model."
      },
      {
        "name": "CustomDisplayMesh",
        "type": "TObjectPtr<UStaticMesh>",
        "desc": "Optional custom mesh."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "SetIsVisualizationActive",
        "signature": "void SetIsVisualizationActive(bool bNewVisualizationState)",
        "summary": "Shows or hides the device model.",
        "params": [
          [
            "bNewVisualizationState (bool)",
            "Whether to show the model."
          ]
        ],
        "blueprint": "Set Is Visualization Active",
        "gotcha": "Hiding the model does not disable tracking.",
        "snippetTitle": "Hide controller models in a cutscene",
        "snippet": "#include \"XRDeviceVisualizationComponent.h\"\n\nControllerModel->SetIsVisualizationActive(false);"
      },
      {
        "name": "SetCustomDisplayMesh",
        "signature": "void SetCustomDisplayMesh(UStaticMesh* NewDisplayMesh)",
        "summary": "Uses a custom static mesh instead of the runtime's controller model.",
        "params": [
          [
            "NewDisplayMesh (UStaticMesh*)",
            "Mesh to display."
          ]
        ],
        "blueprint": "Set Custom Display Mesh",
        "gotcha": "Set the display model source to custom for the mesh to be used.",
        "snippetTitle": "Show a custom hand mesh",
        "snippet": "ControllerModel->SetCustomDisplayMesh(CustomHandMesh);"
      },
      {
        "name": "SetDisplayModelSource",
        "signature": "void SetDisplayModelSource(const FName NewDisplayModelSource)",
        "summary": "Selects where the device model comes from.",
        "params": [
          [
            "NewDisplayModelSource (const FName)",
            "Model source name."
          ]
        ],
        "blueprint": "Set Display Model Source",
        "gotcha": "Available sources depend on the XR runtime.",
        "snippetTitle": "Use the runtime controller model",
        "snippet": "ControllerModel->SetDisplayModelSource(TEXT(\"OpenXR\"));"
      }
    ],
    "related": [
      "UMotionControllerComponent",
      "UHeadMountedDisplayFunctionLibrary"
    ]
  },
  {
    "name": "IXRTrackingSystem",
    "category": "Landscape, Voxel Geometry Script & XR",
    "categoryId": "wave9-landscape-voxel-xr",
    "accent": "emerald",
    "module": "HeadMountedDisplay",
    "buildCs": "HeadMountedDisplay",
    "include": "IXRTrackingSystem.h",
    "kind": "C++ interface (modular feature)",
    "inherits": [
      "IModularFeature"
    ],
    "children": [],
    "oneLiner": "Low-level interface to the active XR tracking system: HMD pose, tracking origin, play area, and tracked devices.",
    "overview": "IXRTrackingSystem is the engine interface implemented by XR plugins such as OpenXR. It provides tracking state, the current HMD pose, tracking origin transforms, and enumeration of tracked devices. GEngine->XRSystem points to the active tracking system when XR is enabled.",
    "whenToUse": "Use IXRTrackingSystem for advanced XR code that needs direct tracking data. For common gameplay tasks, UHeadMountedDisplayFunctionLibrary is simpler.",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "GetCurrentPose",
        "signature": "virtual bool GetCurrentPose(int32 DeviceId, FQuat& CurrentOrientation, FVector& CurrentPosition)",
        "summary": "Gets the current orientation and position of a tracked device.",
        "params": [
          [
            "DeviceId (int32)",
            "Device ID, e.g. IXRTrackingSystem::HMDDeviceId."
          ],
          [
            "CurrentOrientation (FQuat&)",
            "Receives orientation."
          ],
          [
            "CurrentPosition (FVector&)",
            "Receives position."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Returns false if the device is not tracked.",
        "snippetTitle": "Read the HMD pose directly",
        "snippet": "#include \"IXRTrackingSystem.h\"\n\nif (GEngine->XRSystem.IsValid())\n{\n    FQuat Orientation;\n    FVector Position;\n    GEngine->XRSystem->GetCurrentPose(IXRTrackingSystem::HMDDeviceId, Orientation, Position);\n}"
      },
      {
        "name": "DoesSupportPositionalTracking",
        "signature": "virtual bool DoesSupportPositionalTracking() const",
        "summary": "Returns whether the tracking system supports positional (6DoF) tracking.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "3DoF devices only report rotation.",
        "snippetTitle": "Check positional tracking",
        "snippet": "const bool bSixDof = GEngine->XRSystem.IsValid() && GEngine->XRSystem->DoesSupportPositionalTracking();"
      },
      {
        "name": "EnumerateTrackedDevices",
        "signature": "virtual bool EnumerateTrackedDevices(TArray<int32>& OutDevices, EXRTrackedDeviceType Type = EXRTrackedDeviceType::Any)",
        "summary": "Lists IDs of tracked devices of a given type.",
        "params": [
          [
            "OutDevices (TArray<int32>&)",
            "Receives device IDs."
          ],
          [
            "Type (EXRTrackedDeviceType)",
            "Filter by device type."
          ]
        ],
        "blueprint": "Enumerate Tracked Devices",
        "gotcha": "Device IDs can change when devices reconnect.",
        "snippetTitle": "List controllers",
        "snippet": "TArray<int32> Devices;\nGEngine->XRSystem->EnumerateTrackedDevices(Devices, EXRTrackedDeviceType::Controller);"
      }
    ],
    "related": [
      "UHeadMountedDisplayFunctionLibrary",
      "UMotionControllerComponent"
    ]
  }
];
