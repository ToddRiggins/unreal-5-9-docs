// Wave 7 — Materials, Mesh Bases & Post-Process (9 classes)
export const RENDERING_MATERIALS_EXTRA = [
  {
    "name": "UMaterialInterface",
    "category": "Materials, Mesh Bases & Post-Process",
    "categoryId": "rendering-materials-extra",
    "accent": "violet",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Materials/MaterialInterface.h",
    "kind": "UObject class",
    "inherits": [
      "UObject"
    ],
    "children": [
      "UMaterial",
      "UMaterialInstance",
      "UMaterialInstanceDynamic",
      "UMaterialInstanceConstant"
    ],
    "oneLiner": "Common base class for both base UMaterial graphs and all Material Instances, used everywhere materials are assigned to meshes or decals.",
    "overview": "UMaterialInterface is the type you should always use in UPROPERTY pointers and function signatures whenever an actor, weapon, or UI brush accepts a material. Accepting UMaterialInterface lets designers assign either a base UMaterial, an editor-created UMaterialInstanceConstant, or a runtime UMaterialInstanceDynamic seamlessly.",
    "whenToUse": "Use UMaterialInterface for all material UPROPERTY references, mesh SetMaterial calls, and querying base blend mode or physical material.",
    "properties": [],
    "lifecycle": [
      {
        "name": "GetBaseMaterial()",
        "desc": "Walks the parent chain to return the root UMaterial asset."
      },
      {
        "name": "GetPhysicalMaterial()",
        "desc": "Returns the UPhysicalMaterial used for footstep audio, friction, and impact decals."
      }
    ],
    "functions": [
      {
        "name": "GetBaseMaterial",
        "signature": "virtual UMaterial* GetBaseMaterial()",
        "summary": "Traverses parent material instances and returns the root compiled UMaterial graph.",
        "params": [],
        "blueprint": "Get Base Material",
        "gotcha": "Prefer calling GetBlendMode() or GetPhysicalMaterial() directly on UMaterialInterface unless you specifically need root UMaterial properties.",
        "snippetTitle": "Inspect the root UMaterial of any assigned mesh material",
        "snippet": "if (UMaterialInterface* Mat = MeshComp->GetMaterial(0))\n{\n    if (UMaterial* BaseMat = Mat->GetBaseMaterial())\n    {\n        UE_LOG(LogTemp, Log, TEXT(\"Root material: %s\"), *BaseMat->GetName());\n    }\n}"
      },
      {
        "name": "GetPhysicalMaterial",
        "signature": "virtual UPhysicalMaterial* GetPhysicalMaterial() const",
        "summary": "Returns the physical surface material assigned to this material for footsteps, hit sparks, and bullet penetration.",
        "params": [],
        "blueprint": "Get Physical Material",
        "gotcha": "Enable bReturnPhysicalMaterial = true on FCollisionQueryParams when line-tracing so FHitResult::PhysMaterial is populated automatically.",
        "snippetTitle": "Read the surface type directly from a material interface",
        "snippet": "if (UPhysicalMaterial* PhysMat = MatInterface->GetPhysicalMaterial())\n{\n    const EPhysicalSurface Surface = PhysMat->SurfaceType;\n    PlayFootstepForSurface(Surface);\n}"
      },
      {
        "name": "GetBlendMode",
        "signature": "virtual EBlendMode GetBlendMode() const",
        "summary": "Returns the material's rendering blend mode (Opaque, Masked, Translucent, Additive, Modulate).",
        "params": [],
        "blueprint": "Get Blend Mode",
        "gotcha": "Use GetBlendMode() to detect translucent materials when sorting custom preview thumbnails or toggling shadow casting.",
        "snippetTitle": "Skip shadow casting automatically for translucent materials",
        "snippet": "if (MatInterface && MatInterface->GetBlendMode() == BLEND_Translucent)\n{\n    PreviewMesh->SetCastShadow(false);\n}"
      },
      {
        "name": "GetScalarParameterValue",
        "signature": "bool GetScalarParameterValue(const FHashedMaterialParameterInfo& ParameterInfo, float& OutValue, bool bOveriddenOnly = false) const",
        "summary": "Reads a named scalar parameter value from a material or material instance.",
        "params": [
          [
            "ParameterInfo",
            "FHashedMaterialParameterInfo constructed from the parameter FName."
          ],
          [
            "OutValue",
            "Receives the scalar parameter value if found."
          ],
          [
            "bOveriddenOnly",
            "When true, succeeds only if overridden on this instance."
          ]
        ],
        "blueprint": "Get Scalar Parameter Value",
        "gotcha": "Cache the returned value or FHashedMaterialParameterInfo if you query parameters frequently.",
        "snippetTitle": "Query a default glow intensity parameter from a material interface",
        "snippet": "float EmissivePower = 1.0f;\nMatInterface->GetScalarParameterValue(FHashedMaterialParameterInfo(FName(TEXT(\"EmissivePower\"))), EmissivePower);"
      }
    ]
  },
  {
    "name": "UMaterial",
    "category": "Materials, Mesh Bases & Post-Process",
    "categoryId": "rendering-materials-extra",
    "accent": "violet",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Materials/Material.h",
    "kind": "UMaterialInterface class",
    "inherits": [
      "UMaterialInterface",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Master shader graph asset defining surface shading model, blend mode, domain, and compiled HLSL shaders.",
    "overview": "UMaterial represents a full Unreal Material Graph asset authored in the Material Editor. In production games, you keep a small set of well-parameterized master UMaterials and create lightweight UMaterialInstanceConstant assets for art variations and UMaterialInstanceDynamic objects for runtime gameplay effects.",
    "whenToUse": "Use UMaterial when querying master shader properties, default engine fallback materials, or building editor material-authoring tools.",
    "properties": [],
    "lifecycle": [
      {
        "name": "GetDefaultMaterial(EMaterialDomain)",
        "desc": "Returns Unreal's built-in fallback material for a given domain (Surface, PostProcess, UI, Decal)."
      }
    ],
    "functions": [
      {
        "name": "GetDefaultMaterial",
        "signature": "static UMaterial* GetDefaultMaterial(EMaterialDomain Domain)",
        "summary": "Returns the engine's safe built-in fallback UMaterial for the specified material domain.",
        "params": [
          [
            "Domain",
            "Material domain such as MD_Surface, MD_PostProcess, or MD_UI."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Use GetDefaultMaterial(MD_Surface) as a safe fallback in procedural mesh tools so missing assets never crash rendering.",
        "snippetTitle": "Assign Unreal's default surface material as a safe fallback",
        "snippet": "UMaterialInterface* Mat = CustomMaterial ? CustomMaterial : UMaterial::GetDefaultMaterial(MD_Surface);\nDynamicMeshComp->SetMaterial(0, Mat);"
      },
      {
        "name": "IsTwoSided",
        "signature": "virtual bool IsTwoSided() const override",
        "summary": "Returns true if the master material renders both front and back faces.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Two-sided materials disable backface culling; use them intentionally for foliage, cloth, and thin glass rather than solid props.",
        "snippetTitle": "Check whether a material is two-sided",
        "snippet": "if (BaseMaterial->IsTwoSided())\n{\n    UE_LOG(LogTemp, Verbose, TEXT(\"Material renders both faces\"));\n}"
      },
      {
        "name": "IsMasked",
        "signature": "virtual bool IsMasked() const override",
        "summary": "Returns true if the material uses masked alpha-cutout blending.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Masked materials are much cheaper than translucent materials and work cleanly with Nanite and Lumen.",
        "snippetTitle": "Verify whether a foliage material uses masked blending",
        "snippet": "const bool bUsesAlphaCutout = BaseMaterial->IsMasked();"
      },
      {
        "name": "GetShadingModels",
        "signature": "virtual FMaterialShadingModelField GetShadingModels() const override",
        "summary": "Returns the bitfield of shading models (DefaultLit, Unlit, Subsurface, ClearCoat, Hair) used by this material.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Check HasShadingModel(MSM_Unlit) when validating UI or emissive VFX materials in automated asset validators.",
        "snippetTitle": "Validate that a UI material uses the Unlit shading model",
        "snippet": "const bool bIsUnlit = BaseMaterial->GetShadingModels().HasShadingModel(MSM_Unlit);"
      }
    ]
  },
  {
    "name": "UMaterialInstance",
    "category": "Materials, Mesh Bases & Post-Process",
    "categoryId": "rendering-materials-extra",
    "accent": "violet",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Materials/MaterialInstance.h",
    "kind": "UMaterialInterface class",
    "inherits": [
      "UMaterialInterface",
      "UObject"
    ],
    "children": [
      "UMaterialInstanceConstant",
      "UMaterialInstanceDynamic"
    ],
    "oneLiner": "Shared base class for Material Instances that inherit a parent shader graph while overriding scalar, vector, texture, and static switch parameters.",
    "overview": "UMaterialInstance sits between UMaterialInterface and its two concrete subclasses: UMaterialInstanceConstant (editor-authored assets) and UMaterialInstanceDynamic (runtime-mutable instances). It exposes Parent chains, parameter override arrays, and inheritance checks.",
    "whenToUse": "Use UMaterialInstance when inspecting parent-child material inheritance or reading overridden parameter arrays generically.",
    "properties": [],
    "lifecycle": [
      {
        "name": "IsChildOf(const UMaterialInterface*)",
        "desc": "Checks whether this instance derives directly or indirectly from a given parent material."
      }
    ],
    "functions": [
      {
        "name": "IsChildOf",
        "signature": "virtual bool IsChildOf(const UMaterialInterface* Material) const override",
        "summary": "Returns true if this material instance inherits from the specified parent UMaterialInterface anywhere up its chain.",
        "params": [
          [
            "Material",
            "Candidate ancestor UMaterial or UMaterialInstance."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "IsChildOf walks the entire parent hierarchy, making it ideal for validating that character skins derive from your master character shader.",
        "snippetTitle": "Verify a mesh material inherits from the master character shader",
        "snippet": "if (UMaterialInstance* MI = Cast<UMaterialInstance>(MeshComp->GetMaterial(0)))\n{\n    if (MI->IsChildOf(MasterCharacterMaterial))\n    {\n        ApplyDamageOverlay(MI);\n    }\n}"
      },
      {
        "name": "GetVectorParameterValue",
        "signature": "virtual bool GetVectorParameterValue(const FHashedMaterialParameterInfo& ParameterInfo, FLinearColor& OutValue, bool bOveriddenOnly = false) const override",
        "summary": "Reads a linear color/vector parameter value from the instance or its parent chain.",
        "params": [
          [
            "ParameterInfo",
            "Parameter name wrapped in FHashedMaterialParameterInfo."
          ],
          [
            "OutValue",
            "Output FLinearColor value."
          ],
          [
            "bOveriddenOnly",
            "When true, only matches parameters explicitly overridden on this instance."
          ]
        ],
        "blueprint": "Get Vector Parameter Value",
        "gotcha": "Vector parameters in materials are stored in linear color space (FLinearColor), not sRGB FColor.",
        "snippetTitle": "Read a team accent color parameter from a Material Instance",
        "snippet": "FLinearColor TeamTint = FLinearColor::White;\nMatInstance->GetVectorParameterValue(FHashedMaterialParameterInfo(FName(TEXT(\"TeamColor\"))), TeamTint);"
      },
      {
        "name": "GetTextureParameterValue",
        "signature": "virtual bool GetTextureParameterValue(const FHashedMaterialParameterInfo& ParameterInfo, UTexture*& OutValue, bool bOveriddenOnly = false) const override",
        "summary": "Retrieves the UTexture bound to a named texture parameter on this material instance.",
        "params": [
          [
            "ParameterInfo",
            "Texture parameter name info."
          ],
          [
            "OutValue",
            "Output pointer receiving the UTexture."
          ],
          [
            "bOveriddenOnly",
            "When true, succeeds only if overridden on this instance."
          ]
        ],
        "blueprint": "Get Texture Parameter Value",
        "gotcha": "Always null-check OutValue after GetTextureParameterValue returns true, as a parameter slot can be overridden to None.",
        "snippetTitle": "Inspect the albedo texture assigned to a weapon skin material instance",
        "snippet": "UTexture* AlbedoTex = nullptr;\nif (MatInstance->GetTextureParameterValue(FHashedMaterialParameterInfo(FName(TEXT(\"BaseColorMap\"))), AlbedoTex) && AlbedoTex)\n{\n    UE_LOG(LogTemp, Log, TEXT(\"Albedo texture: %s\"), *AlbedoTex->GetName());\n}"
      },
      {
        "name": "Parent (property)",
        "signature": "TObjectPtr<UMaterialInterface> Parent",
        "summary": "Direct parent UMaterial or UMaterialInstance from which this instance inherits its shader and default parameters.",
        "params": [],
        "blueprint": "Get Parent",
        "gotcha": "Never mutate Parent on a cooked UMaterialInstanceConstant at runtime; create a UMaterialInstanceDynamic instead.",
        "snippetTitle": "Log the direct parent of a Material Instance",
        "snippet": "if (MatInstance && MatInstance->Parent)\n{\n    UE_LOG(LogTemp, Log, TEXT(\"Parent material: %s\"), *MatInstance->Parent->GetName());\n}"
      }
    ]
  },
  {
    "name": "UMaterialInstanceConstant",
    "category": "Materials, Mesh Bases & Post-Process",
    "categoryId": "rendering-materials-extra",
    "accent": "violet",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Materials/MaterialInstanceConstant.h",
    "kind": "UMaterialInstance class",
    "inherits": [
      "UMaterialInstance",
      "UMaterialInterface",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Editor-authored static Material Instance asset (MI_*) cooked for zero runtime parameter overhead and static switch permutations.",
    "overview": "UMaterialInstanceConstant is the asset class created whenever an artist clicks Create Material Instance in the Content Browser. Unlike UMaterialInstanceDynamic, its parameters are baked at edit/cook time (including static switch parameters) and cannot be mutated in packaged builds.",
    "whenToUse": "Use UMaterialInstanceConstant in editor automation tools, asset importers, and data validators that configure or inspect static MI_* assets.",
    "properties": [],
    "lifecycle": [
      {
        "name": "SetScalarParameterValueEditorOnly / SetTextureParameterValueEditorOnly",
        "desc": "Editor-only helpers for authoring Material Instance assets from C++ scripts."
      }
    ],
    "functions": [
      {
        "name": "K2_GetScalarParameterValue",
        "signature": "float K2_GetScalarParameterValue(FName ParameterName) const",
        "summary": "Returns the value of a named scalar parameter on this Material Instance Constant (or 0 if not found).",
        "params": [
          [
            "ParameterName",
            "Exact FName of the scalar parameter."
          ]
        ],
        "blueprint": "Get Scalar Parameter Value",
        "gotcha": "For runtime parameter animation in gameplay, create a UMaterialInstanceDynamic from this asset via UMaterialInstanceDynamic::Create().",
        "snippetTitle": "Read a baked roughness scalar value from an MI asset",
        "snippet": "const float Roughness = MatInstConst->K2_GetScalarParameterValue(FName(TEXT(\"RoughnessScale\")));"
      },
      {
        "name": "K2_GetVectorParameterValue",
        "signature": "FLinearColor K2_GetVectorParameterValue(FName ParameterName) const",
        "summary": "Returns the FLinearColor value of a named vector parameter on this Material Instance Constant.",
        "params": [
          [
            "ParameterName",
            "Exact FName of the vector parameter."
          ]
        ],
        "blueprint": "Get Vector Parameter Value",
        "gotcha": "K2_GetVectorParameterValue returns FLinearColor::Black if the parameter name does not exist—double-check exact spelling.",
        "snippetTitle": "Read a baked tint color from a character skin MI asset",
        "snippet": "const FLinearColor SkinTint = MatInstConst->K2_GetVectorParameterValue(FName(TEXT(\"PrimaryTint\")));"
      },
      {
        "name": "K2_GetTextureParameterValue",
        "signature": "UTexture* K2_GetTextureParameterValue(FName ParameterName) const",
        "summary": "Returns the UTexture assigned to a named texture parameter on this Material Instance Constant.",
        "params": [
          [
            "ParameterName",
            "Exact FName of the texture parameter."
          ]
        ],
        "blueprint": "Get Texture Parameter Value",
        "gotcha": "Returns nullptr if the parameter is missing or unassigned.",
        "snippetTitle": "Fetch a normal map texture from a static Material Instance",
        "snippet": "UTexture* NormalMap = MatInstConst->K2_GetTextureParameterValue(FName(TEXT(\"NormalMap\")));"
      },
      {
        "name": "SetParentEditorOnly",
        "signature": "void SetParentEditorOnly(UMaterialInterface* NewParent, bool RecacheAll = true)",
        "summary": "Editor-only function that assigns a new parent UMaterial or UMaterialInstanceConstant during automated asset generation.",
        "params": [
          [
            "NewParent",
            "Parent material asset to inherit from."
          ],
          [
            "RecacheAll",
            "When true, immediately refreshes cached shader uniform expressions."
          ]
        ],
        "blueprint": "Editor Scripting (UMaterialEditingLibrary)",
        "gotcha": "Wrap calls to SetParentEditorOnly inside #if WITH_EDITOR so packaged shipping builds compile cleanly.",
        "snippetTitle": "Assign a parent master material in an editor asset tool",
        "snippet": "#if WITH_EDITOR\nNewMIC->SetParentEditorOnly(MasterMaterial);\nNewMIC->PostEditChange();\n#endif"
      }
    ]
  },
  {
    "name": "UPostProcessComponent",
    "category": "Materials, Mesh Bases & Post-Process",
    "categoryId": "rendering-materials-extra",
    "accent": "violet",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Components/PostProcessComponent.h",
    "kind": "USceneComponent class",
    "inherits": [
      "USceneComponent",
      "UActorComponent",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Attachable post-processing component that blends color grading, bloom, vignette, and custom post-process materials around any actor or camera.",
    "overview": "UPostProcessComponent gives any actor the full power of an APostProcessVolume without spawning a separate volume actor. Attach it to a player character for low-health desaturation, underwater tinting, night-vision goggles, or detective-vision outline shaders, and blend it smoothly via BlendWeight.",
    "whenToUse": "Use UPostProcessComponent whenever a gameplay effect needs localized or actor-owned post-processing (poison screen, stealth vision, time-slow vignette) blended dynamically in C++.",
    "properties": [],
    "lifecycle": [
      {
        "name": "AddOrUpdateBlendable(TScriptInterface<IBlendableInterface>, float Weight)",
        "desc": "Adds or updates a custom post-process material or blendable weight cleanly."
      }
    ],
    "functions": [
      {
        "name": "AddOrUpdateBlendable",
        "signature": "void AddOrUpdateBlendable(TScriptInterface<IBlendableInterface> InBlendableObject, float InWeight = 1.0f)",
        "summary": "Adds a post-process material (such as an outline or thermal-vision MID) to the component or updates its active blend weight.",
        "params": [
          [
            "InBlendableObject",
            "UMaterialInterface or UMaterialInstanceDynamic to blend."
          ],
          [
            "InWeight",
            "Blend weight from 0.0 (off) to 1.0 (full strength)."
          ]
        ],
        "blueprint": "Add Or Update Blendable",
        "gotcha": "Set bUnbound = true when you want an actor-owned UPostProcessComponent (like night-vision goggles on the player) to affect the entire screen regardless of collision bounds.",
        "snippetTitle": "Toggle a thermal-vision post-process material on the player",
        "snippet": "PlayerPostProcess->bUnbound = true;\nPlayerPostProcess->AddOrUpdateBlendable(ThermalVisionMID, bThermalActive ? 1.0f : 0.0f);"
      },
      {
        "name": "BlendWeight (property)",
        "signature": "float BlendWeight",
        "summary": "Overall blend strength (0.0 to 1.0) of all post-process overrides on this component.",
        "params": [],
        "blueprint": "Set Blend Weight",
        "gotcha": "Interpolating BlendWeight from 0 to 1 is far cheaper than modifying individual post-process structs every tick.",
        "snippetTitle": "Smoothly fade in a low-health vignette and desaturation effect",
        "snippet": "const float TargetWeight = (HealthRatio < 0.3f) ? (1.0f - HealthRatio / 0.3f) : 0.0f;\nDamagePostProcess->BlendWeight = FMath::FInterpTo(DamagePostProcess->BlendWeight, TargetWeight, DeltaTime, 4.0f);"
      },
      {
        "name": "Settings (property)",
        "signature": "FPostProcessSettings Settings",
        "summary": "Full post-process settings struct controlling exposure, bloom, vignette, chromatic aberration, and color grading.",
        "params": [],
        "blueprint": "Set Settings",
        "gotcha": "Always set the corresponding bOverride_<PropertyName> = true flag before changing a field in Settings, or Unreal ignores the value.",
        "snippetTitle": "Enable vignette and desaturation overrides on a PostProcessComponent",
        "snippet": "DamagePostProcess->Settings.bOverride_VignetteIntensity = true;\nDamagePostProcess->Settings.VignetteIntensity = 0.85f;\nDamagePostProcess->Settings.bOverride_ColorSaturation = true;\nDamagePostProcess->Settings.ColorSaturation = FVector4(0.35f, 0.35f, 0.35f, 1.0f);"
      },
      {
        "name": "Priority (property)",
        "signature": "float Priority",
        "summary": "Controls evaluation order when multiple post-process volumes or components overlap; higher values win.",
        "params": [],
        "blueprint": "Set Priority",
        "gotcha": "Give player-owned status effect post-process components a higher Priority (e.g., 10.0f) than level lighting volumes (0.0f) so gameplay feedback always reads clearly.",
        "snippetTitle": "Ensure a detective-vision component overrides level post-process volumes",
        "snippet": "DetectiveVisionPP->Priority = 10.0f;\nDetectiveVisionPP->bEnabled = true;"
      }
    ]
  },
  {
    "name": "UReflectionCaptureComponent",
    "category": "Materials, Mesh Bases & Post-Process",
    "categoryId": "rendering-materials-extra",
    "accent": "violet",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Components/ReflectionCaptureComponent.h",
    "kind": "USceneComponent class",
    "inherits": [
      "USceneComponent",
      "UActorComponent",
      "UObject"
    ],
    "children": [
      "USphereReflectionCaptureComponent",
      "UBoxReflectionCaptureComponent"
    ],
    "oneLiner": "Scene component that captures localized environment cubemaps to provide crisp fallback reflections for metallic and glossy surfaces.",
    "overview": "UReflectionCaptureComponent (and its Sphere and Box subclasses) bakes or captures a static cubemap of surrounding geometry and lighting. Even in Lumen-enabled UE 5.9 projects, reflection captures serve as fast fallback reflections for off-screen surfaces, translucent glass, and lower scalability tiers.",
    "whenToUse": "Use UReflectionCaptureComponent when placing localized glossy reflection probes, tuning reflection brightness, or refreshing captures after dynamic lighting swaps.",
    "properties": [],
    "lifecycle": [
      {
        "name": "MarkDirtyForRecapture()",
        "desc": "Marks the capture cubemap stale so the renderer recaptures it."
      }
    ],
    "functions": [
      {
        "name": "MarkDirtyForRecapture",
        "signature": "void MarkDirtyForRecapture()",
        "summary": "Flags this reflection capture as dirty so the engine recaptures its environment cubemap.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Recapturing reflection probes causes a brief GPU stall; only trigger it during loading screens or major lighting state switches, never during active combat.",
        "snippetTitle": "Mark a room's reflection capture dirty after switching power lights on",
        "snippet": "if (UReflectionCaptureComponent* Probe = RoomReflectionActor->GetCaptureComponent())\n{\n    Probe->MarkDirtyForRecapture();\n}"
      },
      {
        "name": "GetInfluenceBoundingRadius",
        "signature": "virtual float GetInfluenceBoundingRadius() const",
        "summary": "Returns the world-space radius within which this reflection capture influences glossy materials.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Keep capture influence radii tight to individual rooms so indoor reflections do not bleed through walls onto outdoor surfaces.",
        "snippetTitle": "Inspect a reflection capture probe's influence radius",
        "snippet": "const float Radius = Probe->GetInfluenceBoundingRadius();"
      },
      {
        "name": "SetCaptureIsDirty",
        "signature": "void SetCaptureIsDirty()",
        "summary": "Marks the reflection capture's derived data dirty so the next capture build updates it.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Call UReflectionCaptureComponent::UpdateReflectionCaptureContents(GetWorld()) after marking multiple probes dirty to batch the recapture.",
        "snippetTitle": "Batch-update reflection captures after a dynamic sky change",
        "snippet": "Probe->SetCaptureIsDirty();\nUReflectionCaptureComponent::UpdateReflectionCaptureContents(GetWorld());"
      },
      {
        "name": "Brightness (property)",
        "signature": "float Brightness",
        "summary": "Scalar multiplier adjusting the intensity of captured reflections (default 1.0).",
        "params": [],
        "blueprint": "Brightness (property)",
        "gotcha": "Keep Brightness at 1.0 for physically accurate PBR; tweak only for stylized art direction.",
        "snippetTitle": "Verify reflection probe brightness in an automated lighting check",
        "snippet": "if (Probe->Brightness > 2.0f)\n{\n    UE_LOG(LogTemp, Warning, TEXT(\"Reflection probe %s has high brightness: %.2f\"), *Probe->GetName(), Probe->Brightness);\n}"
      }
    ]
  },
  {
    "name": "UNiagaraDataInterface",
    "category": "Materials, Mesh Bases & Post-Process",
    "categoryId": "rendering-materials-extra",
    "accent": "violet",
    "module": "Niagara",
    "buildCs": "Niagara",
    "include": "NiagaraDataInterface.h",
    "kind": "UNiagaraDataInterfaceBase class",
    "inherits": [
      "UNiagaraDataInterfaceBase",
      "UNiagaraMergeable",
      "UObject"
    ],
    "children": [
      "UNiagaraDataInterfaceSkeletalMesh",
      "UNiagaraDataInterfaceSpline",
      "UNiagaraDataInterfaceArray"
    ],
    "oneLiner": "Extensible bridge that feeds external gameplay data—such as skeletal meshes, splines, audio spectra, or custom C++ buffers—directly into Niagara VFX graphs.",
    "overview": "UNiagaraDataInterface is how Niagara particle systems read live world data beyond simple float/vector parameters. Built-in subclasses expose Skeletal Meshes, Splines, Curves, and Arrays, and C++ programmers can subclass UNiagaraDataInterface to stream custom simulation buffers or gameplay state straight to CPU/GPU particles.",
    "whenToUse": "Use UNiagaraDataInterface when binding runtime gameplay objects (arrays, splines, custom data) to Niagara systems or authoring custom Niagara C++ data interfaces.",
    "properties": [],
    "lifecycle": [
      {
        "name": "InitPerInstanceData(...)",
        "desc": "Allocates per-NiagaraSystemInstance runtime state for this data interface."
      },
      {
        "name": "PerInstanceTick(...)",
        "desc": "Updates cached gameplay data each frame before particles simulate."
      }
    ],
    "functions": [
      {
        "name": "GetFunctions",
        "signature": "virtual void GetFunctions(TArray<FNiagaraFunctionSignature>& OutFunctions)",
        "summary": "Declares the callable function nodes exposed by this Data Interface inside the Niagara Graph Editor.",
        "params": [
          [
            "OutFunctions",
            "Array populated with FNiagaraFunctionSignature descriptors."
          ]
        ],
        "blueprint": "Niagara Graph nodes",
        "gotcha": "Mark each FNiagaraFunctionSignature with bMemberFunction = true and add the Data Interface input as the first parameter.",
        "snippetTitle": "Declare a custom Niagara Data Interface function signature",
        "snippet": "FNiagaraFunctionSignature Sig;\nSig.Name = FName(TEXT(\"GetShieldIntensity\"));\nSig.bMemberFunction = true;\nSig.bSupportsCPU = true;\nSig.Inputs.Add(FNiagaraVariable(FNiagaraTypeDefinition(GetClass()), TEXT(\"Interface\")));\nSig.Outputs.Add(FNiagaraVariable(FNiagaraTypeDefinition::GetFloatDef(), TEXT(\"Intensity\")));\nOutFunctions.Add(Sig);"
      },
      {
        "name": "GetVMExternalFunction",
        "signature": "virtual void GetVMExternalFunction(const FVMExternalFunctionBindingInfo& BindingInfo, void* InstanceData, FVMExternalFunction& OutFunc)",
        "summary": "Binds a declared Niagara function signature to a C++ VM execution callback for CPU emitters.",
        "params": [
          [
            "BindingInfo",
            "Signature metadata identifying which Niagara function is being bound."
          ],
          [
            "InstanceData",
            "Per-instance data pointer allocated by InitPerInstanceData."
          ],
          [
            "OutFunc",
            "Output VM delegate bound to your C++ handler."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Keep VM callbacks branch-light and cache gameplay pointers during PerInstanceTick so particle loops run at full SIMD speed.",
        "snippetTitle": "Bind a Niagara CPU VM function to a C++ member handler",
        "snippet": "if (BindingInfo.Name == FName(TEXT(\"GetShieldIntensity\")))\n{\n    OutFunc = FVMExternalFunction::CreateUObject(this, &UMyShieldDI::VMGetShieldIntensity);\n}"
      },
      {
        "name": "Equals",
        "signature": "virtual bool Equals(const UNiagaraDataInterface* Other) const",
        "summary": "Compares two instances of this Data Interface for value equality during Niagara compilation and asset merging.",
        "params": [
          [
            "Other",
            "Other data interface to compare against."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Always override both Equals() and CopyToInternal() when adding custom UPROPERTY fields to a UNiagaraDataInterface subclass.",
        "snippetTitle": "Implement Equals on a custom Niagara Data Interface",
        "snippet": "bool UMyShieldDI::Equals(const UNiagaraDataInterface* Other) const\n{\n    if (!Super::Equals(Other)) return false;\n    const UMyShieldDI* Typed = CastChecked<const UMyShieldDI>(Other);\n    return FMath::IsNearlyEqual(DefaultIntensity, Typed->DefaultIntensity);\n}"
      },
      {
        "name": "CopyToInternal",
        "signature": "virtual bool CopyToInternal(UNiagaraDataInterface* Destination) const",
        "summary": "Copies custom properties from this Data Interface to a destination instance when spawning or overriding Niagara parameters.",
        "params": [
          [
            "Destination",
            "Target data interface receiving copied properties."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Call Super::CopyToInternal(Destination) first and return false if the base copy fails.",
        "snippetTitle": "Copy custom fields inside CopyToInternal",
        "snippet": "bool UMyShieldDI::CopyToInternal(UNiagaraDataInterface* Destination) const\n{\n    if (!Super::CopyToInternal(Destination)) return false;\n    UMyShieldDI* Typed = CastChecked<UMyShieldDI>(Destination);\n    Typed->DefaultIntensity = DefaultIntensity;\n    return true;\n}"
      }
    ]
  },
  {
    "name": "USkinnedMeshComponent",
    "category": "Materials, Mesh Bases & Post-Process",
    "categoryId": "rendering-materials-extra",
    "accent": "violet",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Components/SkinnedMeshComponent.h",
    "kind": "UMeshComponent class",
    "inherits": [
      "UMeshComponent",
      "UPrimitiveComponent",
      "USceneComponent",
      "UActorComponent",
      "UObject"
    ],
    "children": [
      "USkeletalMeshComponent",
      "UPoseableMeshComponent"
    ],
    "oneLiner": "Base rendering component for bone-driven meshes, providing bone transforms, socket queries, modular leader-pose syncing, and bone hiding.",
    "overview": "USkinnedMeshComponent implements the shared bone-skinning foundation used by both USkeletalMeshComponent and UPoseableMeshComponent. It provides bone-index lookups, world-space bone transforms, HideBoneByName() for dismemberment or first-person head hiding, and SetLeaderPoseComponent() for zero-cost modular armor and clothing.",
    "whenToUse": "Use USkinnedMeshComponent when querying bone transforms, hiding bones (e.g., hiding a player's head in first-person), or syncing modular clothing meshes to a hero skeleton.",
    "properties": [],
    "lifecycle": [
      {
        "name": "SetLeaderPoseComponent(USkinnedMeshComponent*)",
        "desc": "Shares another skinned mesh's evaluated bone transforms without running a second AnimInstance."
      }
    ],
    "functions": [
      {
        "name": "SetLeaderPoseComponent",
        "signature": "void SetLeaderPoseComponent(USkinnedMeshComponent* NewLeaderBoneComponent, bool bForceUpdate = false, bool bFollowerShouldTickPose = false)",
        "summary": "Makes this modular mesh copy its bone transforms directly from a leader mesh (replaces legacy SetMasterPoseComponent).",
        "params": [
          [
            "NewLeaderBoneComponent",
            "Primary body USkinnedMeshComponent driving the animation."
          ],
          [
            "bForceUpdate",
            "When true, immediately refreshes bone maps."
          ],
          [
            "bFollowerShouldTickPose",
            "Usually false so the follower skips duplicate animation ticking."
          ]
        ],
        "blueprint": "Set Leader Pose Component",
        "gotcha": "SetLeaderPoseComponent replaced the older SetMasterPoseComponent name in UE 5—use SetLeaderPoseComponent in UE 5.9 to avoid deprecation warnings.",
        "snippetTitle": "Sync modular armor pieces to a character's main skeletal mesh",
        "snippet": "ChestArmorMesh->SetLeaderPoseComponent(GetMesh());\nHelmetMesh->SetLeaderPoseComponent(GetMesh());"
      },
      {
        "name": "HideBoneByName",
        "signature": "void HideBoneByName(FName BoneName, EPhysBodyOp PhysBodyOption)",
        "summary": "Hides a bone and all of its child bones from rendering and optionally disables their physics bodies.",
        "params": [
          [
            "BoneName",
            "FName of the bone to hide (such as head or weapon_r)."
          ],
          [
            "PhysBodyOption",
            "Whether to leave or terminate physics bodies (e.g., PBO_None or PBO_Term)."
          ]
        ],
        "blueprint": "Hide Bone by Name",
        "gotcha": "Pair HideBoneByName(FName(\"head\"), PBO_None) with UnHideBoneByName() when toggling seamlessly between first-person and third-person camera views.",
        "snippetTitle": "Hide the character's head bone when entering first-person mode",
        "snippet": "GetMesh()->HideBoneByName(FName(TEXT(\"head\")), EPhysBodyOp::PBO_None);"
      },
      {
        "name": "GetBoneLocation",
        "signature": "FVector GetBoneLocation(FName BoneName, EBoneSpaces::Type Space = EBoneSpaces::WorldSpace) const",
        "summary": "Returns the position of a named bone in either WorldSpace or ComponentSpace.",
        "params": [
          [
            "BoneName",
            "Exact FName of the skeleton bone."
          ],
          [
            "Space",
            "EBoneSpaces::WorldSpace or EBoneSpaces::ComponentSpace."
          ]
        ],
        "blueprint": "Get Bone Location",
        "gotcha": "Check GetBoneIndex(BoneName) != INDEX_NONE first if bone names can vary across enemy skeletons.",
        "snippetTitle": "Spawn a hit spark at an enemy's chest bone location",
        "snippet": "const FVector ChestPos = EnemyMesh->GetBoneLocation(FName(TEXT(\"spine_03\")), EBoneSpaces::WorldSpace);\nUNiagaraFunctionLibrary::SpawnSystemAtLocation(GetWorld(), HitVFX, ChestPos);"
      },
      {
        "name": "GetBoneIndex",
        "signature": "int32 GetBoneIndex(FName BoneName) const",
        "summary": "Resolves a bone's FName to its integer skeleton bone index, or INDEX_NONE if not present.",
        "params": [
          [
            "BoneName",
            "Name of the bone to look up."
          ]
        ],
        "blueprint": "Get Bone Index",
        "gotcha": "Cache bone indices at BeginPlay if you query them inside Tick or tight hit-detection loops.",
        "snippetTitle": "Safely verify a skeleton contains a socket or bone before attaching",
        "snippet": "if (EnemyMesh->GetBoneIndex(FName(TEXT(\"head\"))) != INDEX_NONE)\n{\n    AttachWeakpointMarker(EnemyMesh, FName(TEXT(\"head\")));\n}"
      }
    ]
  },
  {
    "name": "UMeshComponent",
    "category": "Materials, Mesh Bases & Post-Process",
    "categoryId": "rendering-materials-extra",
    "accent": "violet",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Components/MeshComponent.h",
    "kind": "UPrimitiveComponent class",
    "inherits": [
      "UPrimitiveComponent",
      "USceneComponent",
      "UActorComponent",
      "UObject"
    ],
    "children": [
      "UStaticMeshComponent",
      "USkinnedMeshComponent",
      "UDynamicMeshComponent",
      "UProceduralMeshComponent"
    ],
    "oneLiner": "Common base class for all renderable mesh components (Static, Skeletal, Dynamic, Procedural) providing unified material slot and parameter APIs.",
    "overview": "UMeshComponent sits directly above UStaticMeshComponent, USkinnedMeshComponent, and UDynamicMeshComponent. Writing gameplay helpers against UMeshComponent lets your highlight, dissolve, hit-flash, and team-color systems work automatically on props, characters, and procedural meshes alike.",
    "whenToUse": "Use UMeshComponent in generic visual-feedback code (hit flashes, stealth cloaks, material swaps) so one function handles both static props and animated characters.",
    "properties": [],
    "lifecycle": [
      {
        "name": "SetScalarParameterValueOnMaterials(FName, float)",
        "desc": "Updates a scalar parameter across every material slot without manually creating MIDs first."
      }
    ],
    "functions": [
      {
        "name": "SetScalarParameterValueOnMaterials",
        "signature": "void SetScalarParameterValueOnMaterials(const FName ParameterName, const float ParameterValue)",
        "summary": "Automatically creates dynamic material instances as needed and sets a scalar parameter on all material slots of this mesh.",
        "params": [
          [
            "ParameterName",
            "Scalar parameter name in the material."
          ],
          [
            "ParameterValue",
            "Float value to apply."
          ]
        ],
        "blueprint": "Set Scalar Parameter Value on Materials",
        "gotcha": "This is the fastest one-liner in Unreal for dissolve fades, damage flashes, or wetness across multi-slot character meshes.",
        "snippetTitle": "Trigger a damage hit-flash across every material slot on any mesh",
        "snippet": "for (UMeshComponent* Mesh : MeshComponents)\n{\n    Mesh->SetScalarParameterValueOnMaterials(FName(TEXT(\"HitFlash\")), 1.0f);\n}"
      },
      {
        "name": "SetVectorParameterValueOnMaterials",
        "signature": "void SetVectorParameterValueOnMaterials(const FName ParameterName, const FVector ParameterValue)",
        "summary": "Sets a 3-channel vector parameter across every material slot on the mesh component.",
        "params": [
          [
            "ParameterName",
            "Vector parameter name in the material."
          ],
          [
            "ParameterValue",
            "FVector (RGB) value to apply."
          ]
        ],
        "blueprint": "Set Vector Parameter Value on Materials",
        "gotcha": "Notice this takes FVector (RGB) rather than FLinearColor; if you need Alpha too, create a UMaterialInstanceDynamic and call SetVectorParameterValue(Name, LinearColor).",
        "snippetTitle": "Apply a team glow color across all slots of a mesh",
        "snippet": "MeshComp->SetVectorParameterValueOnMaterials(FName(TEXT(\"TeamColor\")), FVector(0.1f, 0.75f, 1.0f));"
      },
      {
        "name": "GetMaterials",
        "signature": "virtual TArray<UMaterialInterface*> GetMaterials() const",
        "summary": "Returns an array of all materials currently assigned across every slot on this mesh component.",
        "params": [],
        "blueprint": "Get Materials",
        "gotcha": "Save the array returned by GetMaterials() before applying a temporary override material (like petrification or hologram) so you can restore original materials cleanly.",
        "snippetTitle": "Cache original materials before applying a temporary hologram override",
        "snippet": "SavedMaterials = MeshComp->GetMaterials();\nfor (int32 i = 0; i < SavedMaterials.Num(); ++i)\n{\n    MeshComp->SetMaterial(i, HologramMaterial);\n}"
      },
      {
        "name": "GetMaterialSlotNames",
        "signature": "virtual TArray<FName> GetMaterialSlotNames() const",
        "summary": "Returns the artist-authored slot names (such as Head, Armor, Visor) on the underlying mesh.",
        "params": [],
        "blueprint": "Get Material Slot Names",
        "gotcha": "Prefer SetMaterialByName(SlotName, Mat) over hardcoded integer indices when swapping specific parts like a character's visor.",
        "snippetTitle": "Swap only the Visor material slot by name",
        "snippet": "if (MeshComp->GetMaterialSlotNames().Contains(FName(TEXT(\"Visor\"))))\n{\n    MeshComp->SetMaterialByName(FName(TEXT(\"Visor\")), DamagedVisorMat);\n}"
      }
    ]
  }
];
