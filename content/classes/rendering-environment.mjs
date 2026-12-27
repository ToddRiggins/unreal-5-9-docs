// Wave 5 — Rendering, Materials, Capture & Foliage (9 classes)
export const RENDERING_ENVIRONMENT = [
  {
    "name": "USpotLightComponent",
    "category": "Rendering, Materials, Capture & Foliage",
    "categoryId": "rendering-environment",
    "accent": "amber",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Components/SpotLightComponent.h",
    "kind": "ULightComponent class",
    "inherits": [
      "UPointLightComponent",
      "ULocalLightComponent",
      "ULightComponent",
      "USceneComponent",
      "UActorComponent",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Directional cone light component for flashlights, vehicle headlights, stage spotlights, and security searchlights.",
    "overview": "USpotLightComponent emits light within an adjustable inner and outer cone angle up to a configurable attenuation radius. Because its illumination is restricted to a cone frustum, it is cheaper to shadow-map than omnidirectional point lights and pairs naturally with volumetric fog shafts and IES light profiles.",
    "whenToUse": "Use USpotLightComponent for flashlights, car headlights, overhead streetlamps, security cones, or dramatic focused interior lighting.",
    "properties": [
      {
        "name": "InnerConeAngle",
        "type": "float",
        "desc": "Half-angle in degrees inside which the spotlight shines at full brightness."
      },
      {
        "name": "OuterConeAngle",
        "type": "float",
        "desc": "Half-angle in degrees where the spotlight edge smoothly falls off to zero."
      },
      {
        "name": "AttenuationRadius",
        "type": "float",
        "desc": "Maximum reach of the spotlight in centimeters."
      }
    ],
    "lifecycle": [
      {
        "name": "OnRegister()",
        "desc": "Registers the spotlight proxy with the scene renderer and Lumen/shadow systems."
      }
    ],
    "functions": [
      {
        "name": "SetInnerConeAngle",
        "signature": "void SetInnerConeAngle(float NewInnerConeAngle)",
        "summary": "Adjusts the spotlight's full-intensity inner cone half-angle in degrees at runtime.",
        "params": [
          [
            "NewInnerConeAngle",
            "Angle in degrees (clamped to <= OuterConeAngle)."
          ]
        ],
        "blueprint": "Set Inner Cone Angle",
        "gotcha": "Keep InnerConeAngle noticeably smaller than OuterConeAngle (e.g., 18° vs 32°) for a natural soft flashlight penumbra.",
        "snippetTitle": "Focus a player's flashlight beam when aiming down sights",
        "snippet": "FlashlightComp->SetInnerConeAngle(bIsFocusing ? 8.f : 18.f);\nFlashlightComp->SetOuterConeAngle(bIsFocusing ? 16.f : 34.f);"
      },
      {
        "name": "SetOuterConeAngle",
        "signature": "void SetOuterConeAngle(float NewOuterConeAngle)",
        "summary": "Sets the outer cutoff half-angle in degrees (1°–80°) and updates the render thread proxy.",
        "params": [
          [
            "NewOuterConeAngle",
            "Outer half-angle in degrees."
          ]
        ],
        "blueprint": "Set Outer Cone Angle",
        "gotcha": "Wider outer cone angles reduce shadow map texel density; keep cones as tight as your art direction allows.",
        "snippetTitle": "Widen a security searchlight cone when entering alert mode",
        "snippet": "Searchlight->SetOuterConeAngle(42.f);\nSearchlight->SetLightColor(FLinearColor(1.f, 0.15f, 0.1f));"
      },
      {
        "name": "SetIntensity",
        "signature": "void SetIntensity(float NewIntensity)",
        "summary": "Changes the light brightness at runtime (in Candelas, Lumens, or Unitless depending on IntensityUnits).",
        "params": [
          [
            "NewIntensity",
            "New light intensity value."
          ]
        ],
        "blueprint": "Set Intensity",
        "gotcha": "Set Mobility to Movable (or Stationary) if you intend to change intensity or color at runtime; Static lights ignore runtime updates.",
        "snippetTitle": "Flicker a failing flashlight beam when battery drops low",
        "snippet": "const float Flicker = FMath::FRandRange(0.2f, 1.0f);\nFlashlightComp->SetIntensity(BaseLumens * Flicker);"
      },
      {
        "name": "SetAttenuationRadius",
        "signature": "void SetAttenuationRadius(float NewRadius)",
        "summary": "Updates the maximum range of the spotlight in centimeters.",
        "params": [
          [
            "NewRadius",
            "New attenuation radius in cm."
          ]
        ],
        "blueprint": "Set Attenuation Radius",
        "gotcha": "Overlapping dozens of huge Movable spotlights kills GPU culling efficiency—keep AttenuationRadius tight to what the player can actually see.",
        "snippetTitle": "Switch vehicle headlights between low-beam and high-beam range",
        "snippet": "HeadlightLeft->SetAttenuationRadius(bHighBeams ? 6000.f : 2800.f);\nHeadlightRight->SetAttenuationRadius(bHighBeams ? 6000.f : 2800.f);"
      }
    ]
  },
  {
    "name": "URectLightComponent",
    "category": "Rendering, Materials, Capture & Foliage",
    "categoryId": "rendering-environment",
    "accent": "amber",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Components/RectLightComponent.h",
    "kind": "ULightComponent class",
    "inherits": [
      "ULocalLightComponent",
      "ULightComponent",
      "USceneComponent",
      "UActorComponent",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Physically based rectangular area light component for softboxes, neon billboards, TV screens, and ceiling light panels.",
    "overview": "URectLightComponent emits light evenly across a 2D rectangular surface (SourceWidth x SourceHeight), producing soft area specular highlights, realistic window bounce, and optional barn-door framing. It can even project a SourceTexture (like a glowing ad screen or stained-glass window) onto nearby surfaces.",
    "whenToUse": "Use URectLightComponent for cyberpunk neon signs, studio softboxes, fluorescent ceiling strips, monitors, and architectural window fill lights.",
    "properties": [
      {
        "name": "SourceWidth",
        "type": "float",
        "desc": "Horizontal width of the emitting rectangle in centimeters."
      },
      {
        "name": "SourceHeight",
        "type": "float",
        "desc": "Vertical height of the emitting rectangle in centimeters."
      },
      {
        "name": "BarnDoorAngle",
        "type": "float",
        "desc": "Angle in degrees of the virtual barn doors shaping the emitted beam."
      },
      {
        "name": "SourceTexture",
        "type": "TObjectPtr<UTexture>",
        "desc": "Optional texture sampled across the rect light for colored monitor/sign projection."
      }
    ],
    "lifecycle": [
      {
        "name": "OnRegister()",
        "desc": "Initializes the area light render proxy and barn-door clipping planes."
      }
    ],
    "functions": [
      {
        "name": "SetSourceWidth",
        "signature": "void SetSourceWidth(float NewValue)",
        "summary": "Updates the horizontal width of the rectangular light emitter in centimeters.",
        "params": [
          [
            "NewValue",
            "Width in cm."
          ]
        ],
        "blueprint": "Set Source Width",
        "gotcha": "Changing SourceWidth changes specular highlight size—keep SourceWidth smaller than AttenuationRadius.",
        "snippetTitle": "Resize a studio softbox rect light to match a holographic billboard",
        "snippet": "BillboardLight->SetSourceWidth(320.f);\nBillboardLight->SetSourceHeight(180.f);"
      },
      {
        "name": "SetSourceHeight",
        "signature": "void SetSourceHeight(float NewValue)",
        "summary": "Updates the vertical height of the rectangular emitter in centimeters.",
        "params": [
          [
            "NewValue",
            "Height in cm."
          ]
        ],
        "blueprint": "Set Source Height",
        "gotcha": "Avoid zero or negative dimensions; Unreal clamps tiny values to prevent specular division artifacts.",
        "snippetTitle": "Match a doorway light panel to an opening shutter",
        "snippet": "DoorLight->SetSourceHeight(FMath::Lerp(10.f, 220.f, ShutterOpenAlpha));"
      },
      {
        "name": "SetSourceTexture",
        "signature": "void SetSourceTexture(UTexture* NewValue)",
        "summary": "Assigns a 2D texture or MediaTexture so the area light casts dynamic colored illumination from a screen or sign.",
        "params": [
          [
            "NewValue",
            "UTexture (including UTexture2D or UMediaTexture) to project."
          ]
        ],
        "blueprint": "Set Source Texture",
        "gotcha": "Pairing a UMediaTexture with a URectLightComponent casts realistic real-time video bounce lighting onto characters standing near a TV or billboard!",
        "snippetTitle": "Project live video screen light onto a nearby room",
        "snippet": "ScreenRectLight->SetSourceTexture(ScreenMediaTexture);"
      },
      {
        "name": "SetBarnDoorAngle",
        "signature": "void SetBarnDoorAngle(float NewValue)",
        "summary": "Adjusts the barn-door framing angle (0°–88°) to control how tightly light spills sideways.",
        "params": [
          [
            "NewValue",
            "Angle in degrees."
          ]
        ],
        "blueprint": "Set Barn Door Angle",
        "gotcha": "Tightening BarnDoorAngle is a great way to stop hallway ceiling panels from bleeding unwanted light onto adjacent walls.",
        "snippetTitle": "Tighten barn doors on an overhead gallery light",
        "snippet": "GalleryLight->SetBarnDoorAngle(55.f);\nGalleryLight->SetBarnDoorLength(25.f);"
      }
    ]
  },
  {
    "name": "UVolumetricCloudComponent",
    "category": "Rendering, Materials, Capture & Foliage",
    "categoryId": "rendering-environment",
    "accent": "amber",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Components/VolumetricCloudComponent.h",
    "kind": "USceneComponent class",
    "inherits": [
      "USceneComponent",
      "UActorComponent",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Physically based ray-marched 3D sky cloud layer supporting fly-through flight, dynamic weather transitions, and real-time ground cloud shadows.",
    "overview": "UVolumetricCloudComponent renders a planetary-scale 3D volumetric cloud layer integrated with USkyAtmosphereComponent and directional sunlight. Driven by a Volumetric Cloud Material, it supports seamless transitions from clear skies to rolling storm fronts, aircraft fly-throughs, and soft dynamic cloud shadows across landscapes.",
    "whenToUse": "Use UVolumetricCloudComponent for outdoor open worlds, flight games, and dynamic time-of-day weather systems.",
    "properties": [
      {
        "name": "LayerBottomAltitude",
        "type": "float",
        "desc": "Altitude above ground where the cloud layer starts, in kilometers."
      },
      {
        "name": "LayerHeight",
        "type": "float",
        "desc": "Vertical thickness of the cloud layer in kilometers."
      },
      {
        "name": "Material",
        "type": "TObjectPtr<UMaterialInterface>",
        "desc": "Volumetric material defining 3D cloud density, noise, coverage, and wind drift."
      }
    ],
    "lifecycle": [
      {
        "name": "CreateRenderState_Concurrent()",
        "desc": "Uploads the cloud layer altitude, material, and tracing parameters to the render thread."
      }
    ],
    "functions": [
      {
        "name": "SetLayerBottomAltitude",
        "signature": "void SetLayerBottomAltitude(float NewValue)",
        "summary": "Changes the altitude (in kilometers) where the cloud deck begins above the ground.",
        "params": [
          [
            "NewValue",
            "Altitude in kilometers (e.g., 2.5f = 2.5 km)."
          ]
        ],
        "blueprint": "Set Layer Bottom Altitude",
        "gotcha": "Units are KILOMETERS, not Unreal's usual centimeters! Passing 5000 puts clouds 5,000 km into outer space.",
        "snippetTitle": "Lower the cloud deck as a storm front rolls in",
        "snippet": "CloudComp->SetLayerBottomAltitude(FMath::Lerp(5.0f, 1.8f, StormIntensity));\nCloudComp->SetLayerHeight(FMath::Lerp(8.0f, 14.0f, StormIntensity));"
      },
      {
        "name": "SetLayerHeight",
        "signature": "void SetLayerHeight(float NewValue)",
        "summary": "Sets the vertical thickness of the volumetric cloud layer in kilometers.",
        "params": [
          [
            "NewValue",
            "Cloud layer height in km."
          ]
        ],
        "blueprint": "Set Layer Height",
        "gotcha": "Taller cloud layers increase ray-march cost slightly—pair with ViewSampleCountScale to keep frame times predictable.",
        "snippetTitle": "Build towering cumulonimbus clouds during a thunderstorm",
        "snippet": "CloudComp->SetLayerHeight(12.0f);"
      },
      {
        "name": "SetMaterial",
        "signature": "void SetMaterial(UMaterialInterface* NewValue)",
        "summary": "Assigns a Volumetric Cloud Material or dynamic UMaterialInstanceDynamic for live weather blending.",
        "params": [
          [
            "NewValue",
            "Material with Domain = Volume."
          ]
        ],
        "blueprint": "Set Material",
        "gotcha": "To animate coverage or wind speed smoothly, create a UMaterialInstanceDynamic once, assign it via SetMaterial(), and update scalar parameters instead of swapping materials.",
        "snippetTitle": "Bind a dynamic cloud material to drive coverage from weather state",
        "snippet": "UMaterialInstanceDynamic* CloudMID = UMaterialInstanceDynamic::Create(BaseCloudMat, this);\nCloudComp->SetMaterial(CloudMID);\nCloudMID->SetScalarParameterValue(FName(\"CloudCoverage\"), 0.72f);"
      },
      {
        "name": "SetGroundAlbedo",
        "signature": "void SetGroundAlbedo(FColor NewValue)",
        "summary": "Sets the approximate ground bounce color illuminating the underside of the cloud layer.",
        "params": [
          [
            "NewValue",
            "Ground albedo FColor (e.g., snow white, desert sand, ocean blue)."
          ]
        ],
        "blueprint": "Set Ground Albedo",
        "gotcha": "Tinting GroundAlbedo to match the current biome (snowy mountains vs. dark ocean) makes cloud undersides look dramatically more realistic.",
        "snippetTitle": "Update cloud under-bounce color when entering a snowy biome",
        "snippet": "CloudComp->SetGroundAlbedo(FColor(195, 210, 225));"
      }
    ]
  },
  {
    "name": "USceneCaptureComponent2D",
    "category": "Rendering, Materials, Capture & Foliage",
    "categoryId": "rendering-environment",
    "accent": "amber",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Components/SceneCaptureComponent2D.h",
    "kind": "USceneCaptureComponent class",
    "inherits": [
      "USceneCaptureComponent",
      "USceneComponent",
      "UActorComponent",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Off-screen camera component that renders the 3D scene into a UTextureRenderTarget2D for security monitors, sniper scopes, minimaps, portals, and UI 3D portraits.",
    "overview": "USceneCaptureComponent2D acts like a secondary camera whose output writes directly to a UTextureRenderTarget2D instead of the main viewport. You can capture continuously every frame or disable bCaptureEveryFrame and call CaptureScene() on demand for zero-cost snapshots, minimaps, or throttled CCTV monitors.",
    "whenToUse": "Use USceneCaptureComponent2D for security cameras, sniper scopes, rear-view mirrors, live 3D character inspection panels, and top-down minimaps.",
    "properties": [
      {
        "name": "TextureTarget",
        "type": "TObjectPtr<UTextureRenderTarget2D>",
        "desc": "Destination render target texture that receives the captured image."
      },
      {
        "name": "FOVAngle",
        "type": "float",
        "desc": "Horizontal field of view in degrees (or use ProjectionType = Orthographic for minimaps)."
      },
      {
        "name": "bCaptureEveryFrame",
        "type": "bool",
        "desc": "When true, re-renders the scene every tick (disable and call CaptureScene() to save GPU cost!)."
      }
    ],
    "lifecycle": [
      {
        "name": "CaptureScene()",
        "desc": "Triggers an immediate off-screen render into TextureTarget."
      }
    ],
    "functions": [
      {
        "name": "CaptureScene",
        "signature": "void CaptureScene()",
        "summary": "Manually renders a single frame into TextureTarget—ideal when bCaptureEveryFrame is false.",
        "params": [],
        "blueprint": "Capture Scene",
        "gotcha": "Leaving bCaptureEveryFrame = true on multiple high-res captures can cut your framerate in half! Disable it and call CaptureScene() on a 10–15 Hz timer or only when visible.",
        "snippetTitle": "Capture a security camera feed at 15 FPS instead of every frame",
        "snippet": "SecurityCam->bCaptureEveryFrame = false;\nSecurityCam->bCaptureOnMovement = false;\n// Inside a 1/15s timer callback:\nif (bMonitorOnScreen)\n{\n    SecurityCam->CaptureScene();\n}"
      },
      {
        "name": "ShowOnlyActorComponents",
        "signature": "void ShowOnlyActorComponents(AActor* InActor, const bool bIncludeFromChildActors = false)",
        "summary": "Restricts the capture to render ONLY the components of a specific actor (ignoring the rest of the level).",
        "params": [
          [
            "InActor",
            "Actor whose components should be rendered."
          ],
          [
            "bIncludeFromChildActors",
            "Whether to include nested child actors."
          ]
        ],
        "blueprint": "Show Only Actor Components",
        "gotcha": "Set PrimitiveRenderMode = ESceneCapturePrimitiveRenderMode::PRM_UseShowOnlyList so the engine actually honors the ShowOnly list—perfect for 3D inventory character previews!",
        "snippetTitle": "Isolate a single character preview actor for an inventory UI portrait",
        "snippet": "PortraitCapture->PrimitiveRenderMode = ESceneCapturePrimitiveRenderMode::PRM_UseShowOnlyList;\nPortraitCapture->ClearShowOnlyComponents();\nPortraitCapture->ShowOnlyActorComponents(PreviewCharacter, true);\nPortraitCapture->CaptureScene();"
      },
      {
        "name": "HideActorComponents",
        "signature": "void HideActorComponents(AActor* InActor, const bool bIncludeFromChildActors = false)",
        "summary": "Excludes an actor's meshes from this capture (for example, hiding the player's own car roof or helmet in a mirror).",
        "params": [
          [
            "InActor",
            "Actor to hide from the capture."
          ],
          [
            "bIncludeFromChildActors",
            "Whether to also hide attached child actors."
          ]
        ],
        "blueprint": "Hide Actor Components",
        "gotcha": "Call ClearHiddenComponents() before repopulating if the hidden set changes dynamically.",
        "snippetTitle": "Hide the player's vehicle body from its own rear-view mirror capture",
        "snippet": "RearViewCapture->HideActorComponents(GetOwner(), true);"
      },
      {
        "name": "ClearShowOnlyComponents",
        "signature": "void ClearShowOnlyComponents()",
        "summary": "Clears all entries from the ShowOnlyComponents whitelist.",
        "params": [],
        "blueprint": "Clear Show Only Components",
        "gotcha": "Always clear the previous item before swapping a 3D inspection booth to a new weapon or character.",
        "snippetTitle": "Swap the inspected weapon inside a 3D UI preview capture",
        "snippet": "InspectCapture->ClearShowOnlyComponents();\nInspectCapture->ShowOnlyActorComponents(NewWeaponPreviewActor);\nInspectCapture->CaptureScene();"
      }
    ]
  },
  {
    "name": "UTextureRenderTarget2D",
    "category": "Rendering, Materials, Capture & Foliage",
    "categoryId": "rendering-environment",
    "accent": "amber",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Engine/TextureRenderTarget2D.h",
    "kind": "UTextureRenderTarget class",
    "inherits": [
      "UTextureRenderTarget",
      "UTexture",
      "UStreamableRenderAsset",
      "UObject"
    ],
    "children": [],
    "oneLiner": "GPU-writable 2D texture surface for SceneCaptures, dynamic snow/mud trails, canvas drawing, fog-of-war masks, and procedural materials.",
    "overview": "UTextureRenderTarget2D is a dynamic GPU texture that the engine can render into at runtime via USceneCaptureComponent2D, UKismetRenderingLibrary::DrawMaterialToRenderTarget, or compute shaders, and then immediately sample inside any Material or UMG Image brush.",
    "whenToUse": "Use UTextureRenderTarget2D for minimaps, security camera feeds, persistent snow/sand footprints, paint/graffiti decals, or fog-of-war maps.",
    "properties": [
      {
        "name": "SizeX",
        "type": "int32",
        "desc": "Horizontal resolution in pixels (power of two recommended, e.g., 512 or 1024)."
      },
      {
        "name": "SizeY",
        "type": "int32",
        "desc": "Vertical resolution in pixels."
      },
      {
        "name": "RenderTargetFormat",
        "type": "ETextureRenderTargetFormat",
        "desc": "Pixel format (e.g., RTF_RGBA8 for LDR masks, RTF_RGBA16f for HDR scene captures)."
      },
      {
        "name": "ClearColor",
        "type": "FLinearColor",
        "desc": "Background color applied when the render target is cleared."
      }
    ],
    "lifecycle": [
      {
        "name": "UpdateResource()",
        "desc": "Allocates or recreates the underlying GPU texture resource after size/format edits."
      }
    ],
    "functions": [
      {
        "name": "InitAutoFormat",
        "signature": "void InitAutoFormat(uint32 InSizeX, uint32 InSizeY)",
        "summary": "Initializes a newly created runtime UTextureRenderTarget2D with dimensions and default HDR/LDR pixel format.",
        "params": [
          [
            "InSizeX",
            "Width in pixels."
          ],
          [
            "InSizeY",
            "Height in pixels."
          ]
        ],
        "blueprint": "Create Render Target 2D (UKismetRenderingLibrary)",
        "gotcha": "Keep render target dimensions modest (256–1024) and use RTF_R8 or RTF_RGBA8 for masks like fog-of-war to save VRAM.",
        "snippetTitle": "Create a runtime 512x512 Render Target for a security camera",
        "snippet": "UTextureRenderTarget2D* RT = NewObject<UTextureRenderTarget2D>(this);\nRT->RenderTargetFormat = RTF_RGBA16f;\nRT->ClearColor = FLinearColor::Black;\nRT->InitAutoFormat(512, 512);\nSecurityCapture->TextureTarget = RT;"
      },
      {
        "name": "ResizeTarget",
        "signature": "void ResizeTarget(uint32 InSizeX, uint32 InSizeY)",
        "summary": "Resizes the GPU render target surface at runtime when graphics quality settings or viewport aspect ratios change.",
        "params": [
          [
            "InSizeX",
            "New width in pixels."
          ],
          [
            "InSizeY",
            "New height in pixels."
          ]
        ],
        "blueprint": "Resize Render Target 2D (UKismetRenderingLibrary)",
        "gotcha": "Resizing reallocates GPU memory and clears existing contents; call only on settings changes, never per frame.",
        "snippetTitle": "Scale down a scope render target on low graphics presets",
        "snippet": "ScopeRT->ResizeTarget(bLowQuality ? 256 : 512, bLowQuality ? 256 : 512);"
      },
      {
        "name": "GameThread_GetRenderTargetResource",
        "signature": "FTextureRenderTargetResource* GameThread_GetRenderTargetResource()",
        "summary": "Returns the render target resource handle for CPU pixel readbacks (ReadPixels) or custom canvas rendering.",
        "params": [],
        "blueprint": "Read Render Target Pixel (UKismetRenderingLibrary)",
        "gotcha": "ReadPixels() forces a full GPU pipeline flush and causes a severe frame hitch! Use it only for offline tools, screenshots, or async readback queues—never every frame.",
        "snippetTitle": "Read back pixels from a render target for a photo-mode snapshot",
        "snippet": "TArray<FColor> Pixels;\nif (FTextureRenderTargetResource* Res = PhotoRT->GameThread_GetRenderTargetResource())\n{\n    Res->ReadPixels(Pixels);\n}"
      },
      {
        "name": "UpdateResourceImmediate",
        "signature": "void UpdateResourceImmediate(bool bClearRenderTarget = true)",
        "summary": "Synchronizes render target state and optionally clears it to ClearColor on the render thread.",
        "params": [
          [
            "bClearRenderTarget",
            "If true, enqueues a clear to ClearColor."
          ]
        ],
        "blueprint": "Clear Render Target 2D (UKismetRenderingLibrary)",
        "gotcha": "Call this once when resetting a match's fog-of-war or persistent snow-trail render target.",
        "snippetTitle": "Reset a fog-of-war render target at the start of a new match",
        "snippet": "FogOfWarRT->ClearColor = FLinearColor::Black;\nFogOfWarRT->UpdateResourceImmediate(true);"
      }
    ]
  },
  {
    "name": "UTexture2D",
    "category": "Rendering, Materials, Capture & Foliage",
    "categoryId": "rendering-environment",
    "accent": "amber",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Engine/Texture2D.h",
    "kind": "UTexture class",
    "inherits": [
      "UTexture",
      "UStreamableRenderAsset",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Standard 2D image texture asset for materials, UI icons, sprites, and procedurally generated runtime textures.",
    "overview": "UTexture2D represents every 2D image asset imported into Unreal (albedo, normal, roughness, HUD icons) as well as transient textures created in C++ via UTexture2D::CreateTransient() for procedural noise, dynamic minimaps, voxel color palettes, or web-downloaded player avatars.",
    "whenToUse": "Use UTexture2D to bind texture parameters on materials/UMG widgets or upload CPU-generated RGBA pixel buffers to the GPU at runtime.",
    "properties": [
      {
        "name": "SRGB",
        "type": "uint32",
        "desc": "True for color/UI textures; false for linear data textures (normal maps, masks, LUTs)."
      },
      {
        "name": "Filter",
        "type": "TEnumAsByte<TextureFilter>",
        "desc": "Sampling filter (TF_Nearest for crisp pixel/voxel art, TF_Default/TF_Trilinear for smooth art)."
      },
      {
        "name": "LODGroup",
        "type": "TEnumAsByte<TextureGroup>",
        "desc": "Texture streaming and mipmap group (TEXTUREGROUP_UI, TEXTUREGROUP_World, etc.)."
      }
    ],
    "lifecycle": [
      {
        "name": "UpdateResource()",
        "desc": "Uploads modified mip data to the GPU texture resource."
      }
    ],
    "functions": [
      {
        "name": "CreateTransient",
        "signature": "static UTexture2D* CreateTransient(int32 InSizeX, int32 InSizeY, EPixelFormat InFormat = PF_B8G8R8A8, const FName InName = NAME_None)",
        "summary": "Creates a dynamic runtime UTexture2D in memory with the requested dimensions and pixel format.",
        "params": [
          [
            "InSizeX",
            "Width in pixels."
          ],
          [
            "InSizeY",
            "Height in pixels."
          ],
          [
            "InFormat",
            "Pixel format (PF_B8G8R8A8 matches FColor memory layout)."
          ],
          [
            "InName",
            "Optional debug object name."
          ]
        ],
        "blueprint": "N/A (C++ procedural texture)",
        "gotcha": "Store the returned UTexture2D* in a UPROPERTY() member variable so Unreal's garbage collector doesn't destroy it on the next GC sweep!",
        "snippetTitle": "Create a crisp nearest-neighbor procedural UTexture2D from FColor pixels",
        "snippet": "UTexture2D* Tex = UTexture2D::CreateTransient(Width, Height, PF_B8G8R8A8);\nTex->Filter = TF_Nearest;\nTex->SRGB = true;\nvoid* MipData = Tex->GetPlatformData()->Mips[0].BulkData.Lock(LOCK_READ_WRITE);\nFMemory::Memcpy(MipData, PixelColors.GetData(), PixelColors.Num() * sizeof(FColor));\nTex->GetPlatformData()->Mips[0].BulkData.Unlock();\nTex->UpdateResource();"
      },
      {
        "name": "GetSizeX",
        "signature": "int32 GetSizeX() const",
        "summary": "Returns the texture's horizontal width in pixels.",
        "params": [],
        "blueprint": "Blueprint Get Size X",
        "gotcha": "Use GetSizeX() and GetSizeY() to preserve aspect ratios when sizing UMG images dynamically.",
        "snippetTitle": "Compute aspect ratio from a loaded UTexture2D",
        "snippet": "const float Aspect = (Tex && Tex->GetSizeY() > 0) ? float(Tex->GetSizeX()) / float(Tex->GetSizeY()) : 1.f;"
      },
      {
        "name": "GetSizeY",
        "signature": "int32 GetSizeY() const",
        "summary": "Returns the texture's vertical height in pixels.",
        "params": [],
        "blueprint": "Blueprint Get Size Y",
        "gotcha": "Returns 0 if the texture has no valid platform data yet.",
        "snippetTitle": "Log dimensions of a dynamically loaded icon texture",
        "snippet": "UE_LOG(LogTemp, Log, TEXT(\"Texture %s: %dx%d\"), *Tex->GetName(), Tex->GetSizeX(), Tex->GetSizeY());"
      },
      {
        "name": "UpdateTextureRegions",
        "signature": "void UpdateTextureRegions(int32 MipIndex, uint32 NumRegions, const FUpdateTextureRegion2D* Regions, uint32 SrcPitch, uint32 SrcBpp, uint8* SrcData, TFunction<void(uint8*, const FUpdateTextureRegion2D*)> DataCleanupFunc = ...)",
        "summary": "Asynchronously uploads a sub-rectangle of pixel data to the GPU without blocking the game thread or recreating the texture resource.",
        "params": [
          [
            "MipIndex",
            "Target mip level (0 for full resolution)."
          ],
          [
            "NumRegions",
            "Number of FUpdateTextureRegion2D rectangles to update."
          ],
          [
            "Regions",
            "Array of destination/source pixel rectangles."
          ],
          [
            "SrcPitch",
            "Bytes per row (Width * 4 for BGRA8)."
          ],
          [
            "SrcBpp",
            "Bytes per pixel (4 for BGRA8)."
          ],
          [
            "SrcData",
            "Pointer to pixel bytes (must stay alive until render thread finishes or freed in DataCleanupFunc)."
          ]
        ],
        "blueprint": "N/A (C++ streaming update)",
        "gotcha": "Never pass a stack-local buffer to UpdateTextureRegions—the render thread reads SrcData asynchronously! Keep a persistent buffer or free a heap copy in DataCleanupFunc.",
        "snippetTitle": "Stream updated minimap pixels to the GPU without recreating the texture",
        "snippet": "FUpdateTextureRegion2D* Region = new FUpdateTextureRegion2D(0, 0, 0, 0, Width, Height);\nuint8* Copy = new uint8[ByteCount];\nFMemory::Memcpy(Copy, SrcPixels.GetData(), ByteCount);\nMinimapTex->UpdateTextureRegions(0, 1, Region, Width * 4, 4, Copy,\n    [](uint8* Data, const FUpdateTextureRegion2D* Reg) { delete[] Data; delete Reg; });"
      }
    ]
  },
  {
    "name": "UMaterialParameterCollection",
    "category": "Rendering, Materials, Capture & Foliage",
    "categoryId": "rendering-environment",
    "accent": "amber",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Materials/MaterialParameterCollection.h",
    "kind": "UObject class",
    "inherits": [
      "UObject"
    ],
    "children": [],
    "oneLiner": "Global shader parameter asset that broadcasts scalars and vectors (wind, wetness, player position, snow level) to hundreds of materials at once.",
    "overview": "UMaterialParameterCollection (MPC) stores up to 1024 scalar and 1024 vector parameters shared across every material that references the collection. Instead of creating hundreds of UMaterialInstanceDynamic objects to update global rain wetness, foliage bending around the player, or day/night emissive intensity, you update one MPC parameter per frame in C++ or Blueprint.",
    "whenToUse": "Use UMaterialParameterCollection for global world shader state—player position for grass bending, storm wetness, global snow accumulation, radar pulse rings, or hit-stop desaturation.",
    "properties": [
      {
        "name": "ScalarParameters",
        "type": "TArray<FCollectionScalarParameter>",
        "desc": "Named global float parameters shared with referencing shaders."
      },
      {
        "name": "VectorParameters",
        "type": "TArray<FCollectionVectorParameter>",
        "desc": "Named global FLinearColor / 4D vector parameters (e.g., PlayerWorldPos)."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "SetScalarParameterValue",
        "signature": "static void UKismetMaterialLibrary::SetScalarParameterValue(UObject* WorldContextObject, UMaterialParameterCollection* Collection, FName ParameterName, float ParameterValue)",
        "summary": "Sets a global float parameter on the world's UMaterialParameterCollectionInstance, immediately updating all referencing materials.",
        "params": [
          [
            "WorldContextObject",
            "World context (typically this or GetWorld())."
          ],
          [
            "Collection",
            "Target UMaterialParameterCollection asset."
          ],
          [
            "ParameterName",
            "Exact parameter name defined in the MPC asset."
          ],
          [
            "ParameterValue",
            "New float value."
          ]
        ],
        "blueprint": "Set Scalar Parameter Value (Material Parameter Collection)",
        "gotcha": "Prefer calling GetWorld()->GetParameterCollectionInstance(MPC)->SetScalarParameterValue(...) in hot Tick loops to avoid repeated lookup overhead.",
        "snippetTitle": "Update global rain wetness across every world material in one call",
        "snippet": "if (UMaterialParameterCollectionInstance* Inst = GetWorld()->GetParameterCollectionInstance(WeatherMPC))\n{\n    Inst->SetScalarParameterValue(FName(\"RainWetness\"), CurrentWetness);\n}"
      },
      {
        "name": "SetVectorParameterValue",
        "signature": "static void UKismetMaterialLibrary::SetVectorParameterValue(UObject* WorldContextObject, UMaterialParameterCollection* Collection, FName ParameterName, const FLinearColor& ParameterValue)",
        "summary": "Writes a 4-component vector (FLinearColor or packed XYZ world position + radius) to the collection.",
        "params": [
          [
            "WorldContextObject",
            "World context."
          ],
          [
            "Collection",
            "Target MPC asset."
          ],
          [
            "ParameterName",
            "Vector parameter name."
          ],
          [
            "ParameterValue",
            "FLinearColor (XYZ can store world coordinates, A can store radius or strength)."
          ]
        ],
        "blueprint": "Set Vector Parameter Value (Material Parameter Collection)",
        "gotcha": "Because FLinearColor uses 32-bit floats, huge Large World Coordinates (> 10 km from origin) lose precision—keep foliage-interaction offsets relative or within standard play bounds.",
        "snippetTitle": "Feed player position to all foliage shaders for interactive grass bending",
        "snippet": "if (UMaterialParameterCollectionInstance* Inst = GetWorld()->GetParameterCollectionInstance(WorldMPC))\n{\n    const FVector Loc = PlayerPawn->GetActorLocation();\n    Inst->SetVectorParameterValue(FName(\"PlayerWorldPos\"), FLinearColor(Loc.X, Loc.Y, Loc.Z, 120.f));\n}"
      },
      {
        "name": "GetScalarParameterValue",
        "signature": "bool UMaterialParameterCollectionInstance::GetScalarParameterValue(FName ParameterName, float& OutParameterValue) const",
        "summary": "Reads the current runtime value of a scalar parameter from the world's collection instance.",
        "params": [
          [
            "ParameterName",
            "Scalar parameter name."
          ],
          [
            "OutParameterValue",
            "Receives the current float value."
          ]
        ],
        "blueprint": "Get Scalar Parameter Value",
        "gotcha": "Returns false if ParameterName does not exist in the collection—check spelling against the asset.",
        "snippetTitle": "Read the current global snow coverage level from an MPC",
        "snippet": "float SnowLevel = 0.f;\nif (UMaterialParameterCollectionInstance* Inst = GetWorld()->GetParameterCollectionInstance(WeatherMPC))\n{\n    Inst->GetScalarParameterValue(FName(\"SnowCoverage\"), SnowLevel);\n}"
      },
      {
        "name": "GetScalarParameterByName",
        "signature": "const FCollectionScalarParameter* GetScalarParameterByName(FName Name) const",
        "summary": "Looks up a scalar parameter definition and default value directly on the UMaterialParameterCollection asset.",
        "params": [
          [
            "Name",
            "Parameter FName to look up."
          ]
        ],
        "blueprint": "N/A (C++ asset query)",
        "gotcha": "This returns the asset's DEFAULT value, not the live world value—use GetParameterCollectionInstance() for live runtime values.",
        "snippetTitle": "Verify an expected shader parameter exists on the assigned MPC asset",
        "snippet": "if (WeatherMPC && WeatherMPC->GetScalarParameterByName(FName(\"RainWetness\")))\n{\n    UE_LOG(LogTemp, Verbose, TEXT(\"WeatherMPC supports RainWetness\"));\n}"
      }
    ]
  },
  {
    "name": "UHierarchicalInstancedStaticMeshComponent",
    "category": "Rendering, Materials, Capture & Foliage",
    "categoryId": "rendering-environment",
    "accent": "amber",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Components/HierarchicalInstancedStaticMeshComponent.h",
    "kind": "UInstancedStaticMeshComponent class",
    "inherits": [
      "UInstancedStaticMeshComponent",
      "UStaticMeshComponent",
      "UMeshComponent",
      "UPrimitiveComponent",
      "USceneComponent",
      "UActorComponent",
      "UObject"
    ],
    "children": [
      "UFoliageInstancedStaticMeshComponent"
    ],
    "oneLiner": "GPU-instanced static mesh renderer with per-cluster frustum culling and smooth per-instance LOD transitions for tens of thousands of trees, rocks, and props.",
    "overview": "UHierarchicalInstancedStaticMeshComponent (HISM) extends UInstancedStaticMeshComponent by organizing instances into a spatial BVH cluster tree. Unlike a plain ISM—which forces all instances to share a single LOD and culls only as one giant bounding box—HISM culls off-screen clusters and smoothly swaps LODs by distance, making it ideal for dense forests, city props, and procedural worlds.",
    "whenToUse": "Use HISM instead of plain ISM whenever you render hundreds or thousands of instanced meshes spread across a large area that need distance LODs and frustum culling (or use Nanite meshes with ISM/HISM).",
    "properties": [
      {
        "name": "bAutoRebuildTreeOnInstanceChanges",
        "type": "bool",
        "desc": "When true, automatically rebuilds the spatial cluster tree after adding/removing instances (disable during batch adds!)."
      },
      {
        "name": "InstanceStartCullDistance",
        "type": "int32",
        "desc": "Distance in cm where instances begin fading out."
      },
      {
        "name": "InstanceEndCullDistance",
        "type": "int32",
        "desc": "Distance in cm beyond which instances are completely culled."
      }
    ],
    "lifecycle": [
      {
        "name": "BuildTreeIfOutdated()",
        "desc": "Rebuilds the BVH cluster tree for culling and LOD selection after bulk instance edits."
      }
    ],
    "functions": [
      {
        "name": "AddInstances",
        "signature": "TArray<int32> AddInstances(const TArray<FTransform>& InstanceTransforms, bool bShouldReturnIndices, bool bWorldSpace = false, bool bUpdateNavigation = true)",
        "summary": "Batch-inserts many mesh instances in a single tree update—orders of magnitude faster than calling AddInstance() in a loop.",
        "params": [
          [
            "InstanceTransforms",
            "Array of transforms for all new instances."
          ],
          [
            "bShouldReturnIndices",
            "True to return the newly assigned instance indices."
          ],
          [
            "bWorldSpace",
            "True if transforms are in world space, false for component-local space."
          ],
          [
            "bUpdateNavigation",
            "Whether to dirty navmesh bounds around new instances."
          ]
        ],
        "blueprint": "Add Instances",
        "gotcha": "Calling AddInstance() 5,000 times with bAutoRebuildTreeOnInstanceChanges = true rebuilds the BVH 5,000 times! Always batch with AddInstances() instead.",
        "snippetTitle": "Batch-spawn 2,000 forest rocks into a HISM in one BVH build",
        "snippet": "TArray<FTransform> RockTransforms;\nRockTransforms.Reserve(2000);\nfor (int32 i = 0; i < 2000; ++i)\n{\n    RockTransforms.Emplace(FRotator(0.f, FMath::FRandRange(0.f, 360.f), 0.f), SampleTerrainPoint());\n}\nRockHISM->AddInstances(RockTransforms, false, true, false);"
      },
      {
        "name": "RemoveInstance",
        "signature": "virtual bool RemoveInstance(int32 InstanceIndex)",
        "summary": "Removes a single instance (e.g., a chopped tree or mined rock) by its index.",
        "params": [
          [
            "InstanceIndex",
            "Zero-based index of the instance (from FHitResult::Item)."
          ]
        ],
        "blueprint": "Remove Instance",
        "gotcha": "Removing an instance swaps the LAST instance into the removed slot! If you need to remove multiple indices, sort them in DESCENDING order or use RemoveInstances(Indices).",
        "snippetTitle": "Remove a harvested tree hit by a player's axe trace",
        "snippet": "if (UHierarchicalInstancedStaticMeshComponent* HISM = Cast<UHierarchicalInstancedStaticMeshComponent>(Hit.GetComponent()))\n{\n    if (Hit.Item != INDEX_NONE)\n    {\n        HISM->RemoveInstance(Hit.Item);\n    }\n}"
      },
      {
        "name": "GetInstancesOverlappingSphere",
        "signature": "virtual TArray<int32> GetInstancesOverlappingSphere(const FVector& Center, float Radius, bool bSphereInWorldSpace = true) const",
        "summary": "Fast BVH-accelerated query returning indices of all instances overlapping a 3D sphere.",
        "params": [
          [
            "Center",
            "Sphere center position."
          ],
          [
            "Radius",
            "Sphere radius in cm."
          ],
          [
            "bSphereInWorldSpace",
            "True if Center is in world coordinates."
          ]
        ],
        "blueprint": "Get Instances Overlapping Sphere",
        "gotcha": "Uses the HISM's spatial tree directly, making explosion tree-clearing or building footprint flattening super fast.",
        "snippetTitle": "Clear all foliage instances inside a newly placed building footprint",
        "snippet": "TArray<int32> Overlapped = TreeHISM->GetInstancesOverlappingSphere(BuildCenter, 450.f, true);\nTreeHISM->RemoveInstances(Overlapped);"
      },
      {
        "name": "BuildTreeIfOutdated",
        "signature": "void BuildTreeIfOutdated(bool Async, bool ForceUpdate)",
        "summary": "Triggers an immediate or background rebuild of the HISM's spatial culling and LOD cluster tree.",
        "params": [
          [
            "Async",
            "True to build the BVH on a worker thread."
          ],
          [
            "ForceUpdate",
            "True to rebuild even if not flagged dirty."
          ]
        ],
        "blueprint": "N/A (C++ optimization)",
        "gotcha": "If you temporarily set bAutoRebuildTreeOnInstanceChanges = false during procedural generation, call BuildTreeIfOutdated(true, false) once you finish.",
        "snippetTitle": "Rebuild the HISM cluster tree asynchronously after procedural placement",
        "snippet": "RockHISM->bAutoRebuildTreeOnInstanceChanges = true;\nRockHISM->BuildTreeIfOutdated(true, false);"
      }
    ]
  },
  {
    "name": "AInstancedFoliageActor",
    "category": "Rendering, Materials, Capture & Foliage",
    "categoryId": "rendering-environment",
    "accent": "amber",
    "module": "Foliage",
    "buildCs": "Foliage",
    "include": "InstancedFoliageActor.h",
    "kind": "AActor class",
    "inherits": [
      "AISMPartitionActor",
      "APartitionActor",
      "AActor",
      "UObject"
    ],
    "children": [],
    "oneLiner": "World-partitioned container actor that owns all painted foliage HISM components and lets gameplay interact with or harvest painted trees and bushes.",
    "overview": "AInstancedFoliageActor manages the UFoliageInstancedStaticMeshComponent buckets created by Unreal's Foliage Paint tool and Procedural Foliage Volumes. In World Partition levels, Unreal automatically partitions foliage into grid cells of AInstancedFoliageActors so forests stream cleanly as the player explores.",
    "whenToUse": "Use AInstancedFoliageActor when inspecting, harvesting, burning, or converting painted foliage instances into physics/destructible actors at runtime.",
    "properties": [
      {
        "name": "FoliageInfos",
        "type": "TMap<UFoliageType*, TUniqueObj<FFoliageInfo>>",
        "desc": "Map of UFoliageType assets to their runtime instanced mesh components and instance metadata."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "GetInstancedFoliageActorForCurrentLevel",
        "signature": "static AInstancedFoliageActor* GetInstancedFoliageActorForCurrentLevel(const UWorld* InWorld, bool bCreateIfNone = false)",
        "summary": "Retrieves the level's AInstancedFoliageActor (optionally creating one in editor tools).",
        "params": [
          [
            "InWorld",
            "Target UWorld."
          ],
          [
            "bCreateIfNone",
            "Pass false at runtime to avoid spawning empty actors."
          ]
        ],
        "blueprint": "N/A (C++ Foliage module)",
        "gotcha": "In World Partition levels there are MULTIPLE AInstancedFoliageActors (one per grid cell)—use Hit.GetComponent() on a line trace or iterate with TActorIterator<AInstancedFoliageActor> instead of assuming a single actor.",
        "snippetTitle": "Convert a hit painted tree into a falling physics actor on harvest",
        "snippet": "if (UFoliageInstancedStaticMeshComponent* FoliageISM = Cast<UFoliageInstancedStaticMeshComponent>(Hit.GetComponent()))\n{\n    FTransform TreeXf;\n    if (FoliageISM->GetInstanceTransform(Hit.Item, TreeXf, true))\n    {\n        FoliageISM->RemoveInstance(Hit.Item);\n        GetWorld()->SpawnActor<AFallingTreeActor>(FallingTreeClass, TreeXf);\n    }\n}"
      },
      {
        "name": "GetFoliageInfos",
        "signature": "const TMap<UFoliageType*, TUniqueObj<FFoliageInfo>>& GetFoliageInfos() const",
        "summary": "Returns the map of all UFoliageType assets and their backing components stored inside this foliage actor.",
        "params": [],
        "blueprint": "N/A (C++ Foliage module)",
        "gotcha": "Check Pair.Value->GetComponent() for nullptr before accessing instances, as some foliage types spawn actors instead of HISMs.",
        "snippetTitle": "Count total painted foliage instances in a loaded foliage partition",
        "snippet": "int32 TotalInstances = 0;\nfor (const auto& Pair : FoliageActor->GetFoliageInfos())\n{\n    if (UHierarchicalInstancedStaticMeshComponent* Comp = Pair.Value->GetComponent())\n    {\n        TotalInstances += Comp->GetInstanceCount();\n    }\n}"
      },
      {
        "name": "FindInfo",
        "signature": "FFoliageInfo* FindInfo(const UFoliageType* InType)",
        "summary": "Looks up the FFoliageInfo bucket (and its HISM component) for a specific UFoliageType asset.",
        "params": [
          [
            "InType",
            "The UFoliageType asset to find."
          ]
        ],
        "blueprint": "N/A (C++ Foliage module)",
        "gotcha": "Returns nullptr if that foliage type was never painted in this actor's grid cell.",
        "snippetTitle": "Query all pine trees within a wildfire radius",
        "snippet": "if (FFoliageInfo* Info = FoliageActor->FindInfo(PineTreeFoliageType))\n{\n    if (UHierarchicalInstancedStaticMeshComponent* Comp = Info->GetComponent())\n    {\n        TArray<int32> Burned = Comp->GetInstancesOverlappingSphere(FireCenter, FireRadius, true);\n    }\n}"
      },
      {
        "name": "AddInstances",
        "signature": "static void AddInstances(UWorld* InWorld, UFoliageType* InFoliageType, const TArray<FTransform>& InTransforms)",
        "summary": "Adds new foliage instances of a UFoliageType into the appropriate world/partitioned AInstancedFoliageActor.",
        "params": [
          [
            "InWorld",
            "Target UWorld."
          ],
          [
            "InFoliageType",
            "Foliage type asset to spawn."
          ],
          [
            "InTransforms",
            "World-space transforms for each instance."
          ]
        ],
        "blueprint": "N/A (C++ Foliage module)",
        "gotcha": "Primarily intended for editor/procedural world-building tools; for runtime-spawned foliage, prefer your own HISM component.",
        "snippetTitle": "Populate foliage instances from a C++ world-generation tool",
        "snippet": "AInstancedFoliageActor::AddInstances(GetWorld(), FernFoliageType, GeneratedFernTransforms);"
      }
    ]
  }
];
