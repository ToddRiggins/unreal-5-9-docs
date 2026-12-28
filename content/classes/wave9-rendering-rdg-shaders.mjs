// Wave 9 — Rendering, RDG & Custom Shaders (10 classes)
export const WAVE9_RENDERING_RDG_SHADERS = [
  {
    "name": "FRDGBuilder",
    "category": "Rendering, RDG & Custom Shaders",
    "categoryId": "wave9-rendering-rdg-shaders",
    "accent": "violet",
    "module": "RenderCore",
    "buildCs": "RenderCore",
    "include": "RenderGraphBuilder.h",
    "kind": "Plain C++ render graph builder",
    "inherits": [],
    "children": [],
    "oneLiner": "Records render passes and GPU resources (textures, buffers) into a Render Dependency Graph, then executes them in an optimized order.",
    "overview": "FRDGBuilder is the entry point of Unreal's Render Dependency Graph (RDG), the modern way to write rendering code. Instead of issuing GPU commands immediately, you declare resources with CreateTexture and CreateBuffer, add passes with AddPass, and finally call Execute. RDG works out resource transitions, memory aliasing, and pass culling for you. Think of it as a recorded command list with automatic resource management, similar to Unity's RenderGraph or Godot's RenderingDevice calls but declarative.",
    "whenToUse": "Use FRDGBuilder inside render-thread code (scene view extensions, custom render passes, compute shader dispatches) when you add GPU work. Gameplay code should not touch it directly.",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "CreateTexture",
        "signature": "FRDGTextureRef CreateTexture(const FRDGTextureDesc& Desc, const TCHAR* Name, ERDGTextureFlags Flags = ERDGTextureFlags::None)",
        "summary": "Declares a transient texture that passes can read or write.",
        "params": [
          [
            "Desc (const FRDGTextureDesc&)",
            "Size, format, and usage flags."
          ],
          [
            "Name (const TCHAR*)",
            "Debug name shown in RenderDoc and RDG insights."
          ]
        ],
        "blueprint": "C++ only (render thread)",
        "gotcha": "The texture only exists while the graph executes. Use QueueTextureExtraction to keep the result after Execute.",
        "snippetTitle": "Create a temporary render target",
        "snippet": "#include \"RenderGraphBuilder.h\"\n\nFRDGTextureDesc Desc = FRDGTextureDesc::Create2D(\n    FIntPoint(512, 512), PF_FloatRGBA,\n    FClearValueBinding::Black, TexCreate_ShaderResource | TexCreate_RenderTargetable);\nFRDGTextureRef TempTexture = GraphBuilder.CreateTexture(Desc, TEXT(\"MyTempTexture\"));"
      },
      {
        "name": "AddPass",
        "signature": "FRDGPassRef AddPass(FRDGEventName&& Name, const ParameterStructType* ParameterStruct, ERDGPassFlags Flags, ExecuteLambdaType&& ExecuteLambda)",
        "summary": "Adds a pass whose lambda runs on the RHI thread and records GPU commands.",
        "params": [
          [
            "Name (FRDGEventName&&)",
            "Pass name for GPU captures."
          ],
          [
            "ParameterStruct (const ParameterStructType*)",
            "Shader parameters, which tell RDG which resources the pass uses."
          ],
          [
            "Flags (ERDGPassFlags)",
            "Raster, compute, async compute, or copy."
          ],
          [
            "ExecuteLambda",
            "Lambda that issues draw or dispatch commands."
          ]
        ],
        "blueprint": "C++ only (render thread)",
        "gotcha": "RDG decides which resources a pass uses from the parameter struct. Resources not listed there may be culled or left in the wrong state.",
        "snippetTitle": "Add a compute pass",
        "snippet": "GraphBuilder.AddPass(\n    RDG_EVENT_NAME(\"MyComputePass\"),\n    PassParameters,\n    ERDGPassFlags::Compute,\n    [PassParameters](FRHIComputeCommandList& RHICmdList)\n    {\n        // Bind pipeline and dispatch compute shader here.\n    });"
      },
      {
        "name": "Execute",
        "signature": "void Execute()",
        "summary": "Compiles the graph, culls unused passes, and executes the recorded passes.",
        "params": [],
        "blueprint": "C++ only (render thread)",
        "gotcha": "After Execute the builder and its transient resources are finished; create a new builder for the next frame.",
        "snippetTitle": "Execute the graph",
        "snippet": "GraphBuilder.Execute();"
      },
      {
        "name": "RegisterExternalTexture",
        "signature": "FRDGTextureRef RegisterExternalTexture(const TRefCountPtr<IPooledRenderTarget>& ExternalPooledTexture, const TCHAR* Name = nullptr, ERDGTextureFlags Flags = ERDGTextureFlags::None)",
        "summary": "Wraps an existing pooled render target so graph passes can use it.",
        "params": [
          [
            "ExternalPooledTexture (const TRefCountPtr<IPooledRenderTarget>&)",
            "Existing render target."
          ]
        ],
        "blueprint": "C++ only (render thread)",
        "gotcha": "Use this for scene textures that live outside the graph, such as the scene color.",
        "snippetTitle": "Use an existing render target in the graph",
        "snippet": "FRDGTextureRef SceneColorRDG = GraphBuilder.RegisterExternalTexture(SceneColorPooled, TEXT(\"SceneColor\"));"
      }
    ],
    "related": [
      "FRDGTexture",
      "FGlobalShader",
      "FSceneViewExtensionBase",
      "FRHICommandListImmediate"
    ]
  },
  {
    "name": "FRDGTexture",
    "category": "Rendering, RDG & Custom Shaders",
    "categoryId": "wave9-rendering-rdg-shaders",
    "accent": "violet",
    "module": "RenderCore",
    "buildCs": "RenderCore",
    "include": "RenderGraphResources.h",
    "kind": "Plain C++ render graph resource",
    "inherits": [
      "FRDGTextureSRV",
      "FRDGViewableResource",
      "FRDGResource"
    ],
    "children": [],
    "oneLiner": "A texture tracked by the Render Dependency Graph, used as a render target, depth target, or shader resource inside graph passes.",
    "overview": "FRDGTexture represents a GPU texture inside an RDG graph. You usually hold it as FRDGTextureRef (a pointer). It can be created by the graph (transient) or registered from an external pooled render target. During pass execution you can get the underlying RHI texture with GetRHI.",
    "whenToUse": "Use FRDGTextureRef for any texture that graph passes read or write. Create shader resource or render target views (FRDGTextureSRV, FRDGTextureRTV) when binding it to shaders.",
    "properties": [
      {
        "name": "Desc",
        "type": "FRDGTextureDesc",
        "desc": "Creation description: dimensions, format, and flags."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "GetRHI",
        "signature": "FRHITexture* GetRHI()",
        "summary": "Returns the underlying RHI texture. Only valid while a pass is executing.",
        "params": [],
        "blueprint": "C++ only (render thread)",
        "gotcha": "Calling it outside pass execution is invalid because the physical memory may not be allocated yet.",
        "snippetTitle": "Get the RHI texture inside a pass",
        "snippet": "#include \"RenderGraphResources.h\"\n\nGraphBuilder.AddPass(RDG_EVENT_NAME(\"UseTexture\"), PassParameters, ERDGPassFlags::Compute,\n    [TempTexture](FRHIComputeCommandList& RHICmdList)\n    {\n        FRHITexture* RHITexture = TempTexture->GetRHI();\n    });"
      },
      {
        "name": "GetHandle",
        "signature": "FRDGTextureHandle GetHandle()",
        "summary": "Returns a handle that identifies this texture in the graph.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Handles are used by internal graph bookkeeping; most code just keeps the FRDGTextureRef.",
        "snippetTitle": "Store a texture handle",
        "snippet": "FRDGTextureHandle Handle = TempTexture->GetHandle();"
      },
      {
        "name": "IsCulled",
        "signature": "bool IsCulled() const",
        "summary": "Returns whether the graph culled this resource because no pass uses it.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Only meaningful after the graph is compiled.",
        "snippetTitle": "Check if a texture was culled",
        "snippet": "if (TempTexture->IsCulled())\n{\n    UE_LOG(LogTemp, Verbose, TEXT(\"Temp texture unused\"));\n}"
      }
    ],
    "related": [
      "FRDGBuilder",
      "FRHICommandListImmediate",
      "FTextureRenderTargetResource"
    ]
  },
  {
    "name": "FGlobalShader",
    "category": "Rendering, RDG & Custom Shaders",
    "categoryId": "wave9-rendering-rdg-shaders",
    "accent": "violet",
    "module": "RenderCore",
    "buildCs": "RenderCore",
    "include": "GlobalShader.h",
    "kind": "FShader base class for global shaders",
    "inherits": [
      "FShader"
    ],
    "children": [],
    "oneLiner": "Base class for shaders that are not tied to a material, such as custom compute, post-process, or utility shaders.",
    "overview": "FGlobalShader is the base for global shaders: shaders compiled once for the engine rather than per material. Custom compute shaders and many post-processing shaders derive from it. You declare the shader class with DECLARE_GLOBAL_SHADER and register the shader file with IMPLEMENT_GLOBAL_SHADER, then fetch an instance from the global shader map to dispatch it inside an RDG pass.",
    "whenToUse": "Use FGlobalShader when you write your own compute or pixel shaders in a plugin (for example a voxel lighting or simulation compute shader). For material-driven shading, use materials and UMaterialExpressionCustom instead.",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "ShouldCompilePermutation",
        "signature": "static bool ShouldCompilePermutation(const FGlobalShaderPermutationParameters& Parameters)",
        "summary": "Optional static function that decides whether a shader permutation is compiled for a platform.",
        "params": [
          [
            "Parameters (const FGlobalShaderPermutationParameters&)",
            "Platform and permutation info."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Return false for platforms that do not support the shader, for example when compute shaders are unavailable.",
        "snippetTitle": "Skip unsupported platforms",
        "snippet": "#include \"GlobalShader.h\"\n\nclass FMyVoxelCS : public FGlobalShader\n{\npublic:\n    DECLARE_GLOBAL_SHADER(FMyVoxelCS);\n    SHADER_USE_PARAMETER_STRUCT(FMyVoxelCS, FGlobalShader);\n\n    static bool ShouldCompilePermutation(const FGlobalShaderPermutationParameters& Parameters)\n    {\n        return IsFeatureLevelSupported(Parameters.Platform, ERHIFeatureLevel::SM5);\n    }\n};"
      },
      {
        "name": "ModifyCompilationEnvironment",
        "signature": "static void ModifyCompilationEnvironment(const FGlobalShaderPermutationParameters& Parameters, FShaderCompilerEnvironment& OutEnvironment)",
        "summary": "Optional static function that adds defines or compiler flags for the shader.",
        "params": [
          [
            "OutEnvironment (FShaderCompilerEnvironment&)",
            "Environment to modify."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Defines set here are visible in the .usf file as preprocessor macros.",
        "snippetTitle": "Pass a define to the shader",
        "snippet": "static void ModifyCompilationEnvironment(const FGlobalShaderPermutationParameters& Parameters, FShaderCompilerEnvironment& OutEnvironment)\n{\n    FGlobalShader::ModifyCompilationEnvironment(Parameters, OutEnvironment);\n    OutEnvironment.SetDefine(TEXT(\"VOXEL_GRID_SIZE\"), 64);\n}"
      },
      {
        "name": "IMPLEMENT_GLOBAL_SHADER",
        "signature": "IMPLEMENT_GLOBAL_SHADER(ShaderClass, SourceFilename, FunctionName, Frequency)",
        "summary": "Macro that registers the shader class with its .usf file, entry point, and frequency.",
        "params": [
          [
            "ShaderClass",
            "Your FGlobalShader subclass."
          ],
          [
            "SourceFilename",
            "Virtual shader path, for example /Plugin/MyPlugin/MyShader.usf."
          ],
          [
            "FunctionName",
            "Entry point function in the shader file."
          ],
          [
            "Frequency",
            "SF_Compute, SF_Pixel, SF_Vertex, etc."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Map the virtual shader directory with AddShaderSourceDirectoryMapping in your module's StartupModule, or the shader file will not be found.",
        "snippetTitle": "Register a compute shader",
        "snippet": "IMPLEMENT_GLOBAL_SHADER(FMyVoxelCS, \"/Plugin/MyPlugin/VoxelCS.usf\", \"MainCS\", SF_Compute);"
      }
    ],
    "related": [
      "FRDGBuilder",
      "FVertexFactory",
      "UMaterialExpressionCustom"
    ]
  },
  {
    "name": "FSceneViewExtensionBase",
    "category": "Rendering, RDG & Custom Shaders",
    "categoryId": "wave9-rendering-rdg-shaders",
    "accent": "violet",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "SceneViewExtension.h",
    "kind": "TSharedFromThis base class implementing ISceneViewExtension",
    "inherits": [
      "ISceneViewExtension",
      "TSharedFromThis<FSceneViewExtensionBase>"
    ],
    "children": [],
    "oneLiner": "Base class for view extensions: hooks that run during rendering of each view, used for custom post-processing, stereo rendering, and per-view overrides.",
    "overview": "A scene view extension lets plugin or game code take part in rendering without modifying the renderer. You subclass FSceneViewExtensionBase and override hooks such as SetupViewFamily, BeginRenderViewFamily, and SubscribeToPostProcessingPass. Register it with FSceneViewExtensions::NewExtension so the renderer calls it for each view family. XR plugins use view extensions for stereo rendering.",
    "whenToUse": "Use a view extension to add custom render passes, change view settings, or inject post-process work from a plugin. For simple full-screen effects on gameplay cameras, a post-process material is easier.",
    "properties": [
      {
        "name": "IsActiveThisFrameFunctions",
        "type": "TArray<FSceneViewExtensionIsActiveFunctor>",
        "desc": "Functors that decide whether the extension is active this frame."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "IsActiveThisFrame",
        "signature": "virtual bool IsActiveThisFrame(const FSceneViewExtensionContext& Context) const",
        "summary": "Returns whether the extension should run for this frame and context.",
        "params": [
          [
            "Context (const FSceneViewExtensionContext&)",
            "World and viewport context."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Override it to disable the extension in editor viewports or for specific worlds.",
        "snippetTitle": "Only run in game worlds",
        "snippet": "#include \"SceneViewExtension.h\"\n\nbool FMyViewExtension::IsActiveThisFrame(const FSceneViewExtensionContext& Context) const\n{\n    return Context.GetWorld() && Context.GetWorld()->IsGameWorld();\n}"
      },
      {
        "name": "FSceneViewExtensions::NewExtension",
        "signature": "template<typename ExtensionType, typename... TArgs> static TSharedRef<ExtensionType> FSceneViewExtensions::NewExtension(TArgs&&... Args)",
        "summary": "Creates and registers a view extension.",
        "params": [
          [
            "Args",
            "Arguments forwarded to the extension constructor."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Keep the returned shared pointer alive in your subsystem or module; the renderer holds only a weak reference.",
        "snippetTitle": "Register a view extension from a world subsystem",
        "snippet": "void UMyRenderSubsystem::Initialize(FSubsystemCollectionBase& Collection)\n{\n    Super::Initialize(Collection);\n    ViewExtension = FSceneViewExtensions::NewExtension<FMyViewExtension>(GetWorld());\n}"
      },
      {
        "name": "Constructor",
        "signature": "FSceneViewExtensionBase(const FAutoRegister& AutoRegister)",
        "summary": "Constructs the extension. Always create it through FSceneViewExtensions::NewExtension.",
        "params": [
          [
            "AutoRegister (const FAutoRegister&)",
            "Token that proves the extension is registered correctly."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Do not construct view extensions directly; the auto-register token is only available to NewExtension.",
        "snippetTitle": "Declare a custom extension",
        "snippet": "class FMyViewExtension : public FSceneViewExtensionBase\n{\npublic:\n    FMyViewExtension(const FAutoRegister& AutoRegister, UWorld* InWorld)\n        : FSceneViewExtensionBase(AutoRegister), World(InWorld) {}\n\nprivate:\n    UWorld* World = nullptr;\n};"
      }
    ],
    "related": [
      "FRDGBuilder",
      "UTickableWorldSubsystem",
      "UCanvasRenderTarget2D"
    ]
  },
  {
    "name": "UCanvasRenderTarget2D",
    "category": "Rendering, RDG & Custom Shaders",
    "categoryId": "wave9-rendering-rdg-shaders",
    "accent": "violet",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Engine/CanvasRenderTarget2D.h",
    "kind": "UTextureRenderTarget2D",
    "inherits": [
      "UTextureRenderTarget2D",
      "UTextureRenderTarget",
      "UTexture",
      "UObject"
    ],
    "children": [],
    "oneLiner": "A render target you can draw into with Canvas commands (text, lines, textures) from Blueprint or C++, useful for minimaps and dynamic textures.",
    "overview": "UCanvasRenderTarget2D extends UTextureRenderTarget2D with a canvas drawing callback. When you call UpdateResource, it creates a UCanvas and fires OnCanvasRenderTargetUpdate, where you draw shapes, text, or other textures. The result can be used as a texture in materials or UI. It is similar to drawing into a RenderTexture with GL or a Viewport in Godot, but exposed to Blueprint.",
    "whenToUse": "Use it for minimaps, fog-of-war masks, dynamic signs, paint canvases, or any texture generated at runtime with 2D drawing commands.",
    "properties": [
      {
        "name": "OnCanvasRenderTargetUpdate",
        "type": "FOnCanvasRenderTargetUpdate",
        "desc": "Delegate called when the render target is updated; draw here."
      },
      {
        "name": "World (weak)",
        "type": "TWeakObjectPtr<UWorld>",
        "desc": "World used for the canvas."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "CreateCanvasRenderTarget2D",
        "signature": "static UCanvasRenderTarget2D* CreateCanvasRenderTarget2D(UObject* WorldContextObject, TSubclassOf<UCanvasRenderTarget2D> CanvasRenderTarget2DClass, int32 Width = 1024, int32 Height = 1024)",
        "summary": "Creates a canvas render target of the given size.",
        "params": [
          [
            "WorldContextObject (UObject*)",
            "Any object in the world."
          ],
          [
            "CanvasRenderTarget2DClass (TSubclassOf<UCanvasRenderTarget2D>)",
            "Class to create, usually UCanvasRenderTarget2D."
          ],
          [
            "Width / Height (int32)",
            "Size in pixels."
          ]
        ],
        "blueprint": "Create Canvas Render Target 2D",
        "gotcha": "Bind OnCanvasRenderTargetUpdate before calling UpdateResource, or nothing is drawn.",
        "snippetTitle": "Create a minimap texture",
        "snippet": "#include \"Engine/CanvasRenderTarget2D.h\"\n\nUCanvasRenderTarget2D* Minimap = UCanvasRenderTarget2D::CreateCanvasRenderTarget2D(\n    this, UCanvasRenderTarget2D::StaticClass(), 512, 512);"
      },
      {
        "name": "UpdateResource",
        "signature": "void UpdateResource()",
        "summary": "Redraws the render target by firing the OnCanvasRenderTargetUpdate delegate.",
        "params": [],
        "blueprint": "Update Resource (Canvas Render Target 2D)",
        "gotcha": "Redraw only when content changes; updating every frame costs GPU time.",
        "snippetTitle": "Redraw the minimap",
        "snippet": "Minimap->OnCanvasRenderTargetUpdate.AddDynamic(this, &AMyMinimap::DrawMinimap);\nMinimap->UpdateResource();"
      },
      {
        "name": "GetSize",
        "signature": "void GetSize(int32& Width, int32& Height)",
        "summary": "Returns the width and height of the render target.",
        "params": [
          [
            "Width / Height (int32&)",
            "Receive the size."
          ]
        ],
        "blueprint": "Get Size",
        "gotcha": "Use the size to position drawings relative to the texture.",
        "snippetTitle": "Center a drawing",
        "snippet": "int32 Width, Height;\nMinimap->GetSize(Width, Height);\nconst FVector2D Center(Width * 0.5f, Height * 0.5f);"
      }
    ],
    "related": [
      "UTextureRenderTarget2D",
      "FTextureRenderTargetResource"
    ]
  },
  {
    "name": "FTextureRenderTargetResource",
    "category": "Rendering, RDG & Custom Shaders",
    "categoryId": "wave9-rendering-rdg-shaders",
    "accent": "violet",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "TextureResource.h",
    "kind": "FTexture render resource",
    "inherits": [
      "FTexture",
      "FRenderTarget",
      "FRenderResource"
    ],
    "children": [],
    "oneLiner": "The render-thread resource behind a render target texture, used to read pixels back or access the GPU texture.",
    "overview": "Every UTextureRenderTarget has a render resource that lives on the render thread. FTextureRenderTargetResource is the base for those resources. Gameplay code gets it from GameThread_GetRenderTargetResource and uses it to read pixels back to the CPU, for example to sample a height or mask texture generated at runtime.",
    "whenToUse": "Use it when C++ needs to read render target pixels on the CPU or hand the render target to rendering code. For drawing into render targets from gameplay, use canvas drawing or scene capture components.",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "ReadPixels",
        "signature": "virtual bool ReadPixels(TArray<FColor>& OutImageData, FReadSurfaceDataFlags InFlags = FReadSurfaceDataFlags(), FIntRect InSrcRect = FIntRect(0, 0, 0, 0))",
        "summary": "Reads the render target pixels into an array of colors (inherited from FRenderTarget).",
        "params": [
          [
            "OutImageData (TArray<FColor>&)",
            "Receives the pixels."
          ],
          [
            "InFlags (FReadSurfaceDataFlags)",
            "Read options such as linear or gamma space."
          ],
          [
            "InSrcRect (FIntRect)",
            "Optional source rectangle."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Reading pixels stalls the GPU until rendering catches up. Avoid doing it every frame.",
        "snippetTitle": "Read a render target into CPU memory",
        "snippet": "#include \"TextureResource.h\"\n#include \"Engine/TextureRenderTarget2D.h\"\n\nvoid ReadMask(UTextureRenderTarget2D* RT, TArray<FColor>& OutPixels)\n{\n    if (FTextureRenderTargetResource* Resource = RT->GameThread_GetRenderTargetResource())\n    {\n        Resource->ReadPixels(OutPixels);\n    }\n}"
      },
      {
        "name": "GetSizeXY",
        "signature": "virtual FIntPoint GetSizeXY() const",
        "summary": "Returns the width and height of the render target.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "The size can differ from the asset size if it was resized.",
        "snippetTitle": "Check pixel count",
        "snippet": "const FIntPoint Size = Resource->GetSizeXY();\ncheck(OutPixels.Num() == Size.X * Size.Y);"
      },
      {
        "name": "GetRenderTargetTexture",
        "signature": "virtual FRHITexture* GetRenderTargetTexture() const (FTexture)",
        "summary": "Returns the underlying RHI texture for render-thread use.",
        "params": [],
        "blueprint": "C++ only (render thread)",
        "gotcha": "Only access RHI textures on the render thread.",
        "snippetTitle": "Access the GPU texture on the render thread",
        "snippet": "ENQUEUE_RENDER_COMMAND(GetRTTexture)([Resource](FRHICommandListImmediate& RHICmdList)\n{\n    FRHITexture* Texture = Resource->GetRenderTargetTexture();\n});"
      }
    ],
    "related": [
      "UCanvasRenderTarget2D",
      "UTextureRenderTarget2D",
      "FRDGTexture"
    ]
  },
  {
    "name": "FVertexFactory",
    "category": "Rendering, RDG & Custom Shaders",
    "categoryId": "wave9-rendering-rdg-shaders",
    "accent": "violet",
    "module": "RenderCore",
    "buildCs": "RenderCore",
    "include": "VertexFactory.h",
    "kind": "FRenderResource base class",
    "inherits": [
      "FRenderResource"
    ],
    "children": [],
    "oneLiner": "Describes how vertex data (positions, normals, UVs, colors) is laid out and fed to vertex shaders.",
    "overview": "A vertex factory connects mesh vertex buffers to vertex shader inputs. It declares the vertex layout (vertex declaration) and sets up shader parameters for streams. FLocalVertexFactory handles static meshes, and other factories handle skeletal meshes, landscapes, particles, and Niagara. Custom rendering of procedural geometry sometimes needs a custom vertex factory.",
    "whenToUse": "Most gameplay and procedural mesh work never touches vertex factories, because UProceduralMeshComponent and UDynamicMeshComponent provide them. Use FVertexFactory when writing custom rendering code or a custom mesh component with its own vertex layout.",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "GetDeclaration",
        "signature": "FVertexDeclarationRHIRef& GetDeclaration()",
        "summary": "Returns the vertex declaration that describes the vertex input layout.",
        "params": [],
        "blueprint": "C++ only (render thread)",
        "gotcha": "The declaration is created when the resource is initialized on the render thread.",
        "snippetTitle": "Inspect the vertex declaration",
        "snippet": "#include \"VertexFactory.h\"\n\nFVertexDeclarationRHIRef& Declaration = VertexFactory->GetDeclaration();"
      },
      {
        "name": "GetType",
        "signature": "virtual FVertexFactoryType* GetType()",
        "summary": "Returns the registered type of this vertex factory.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Shader compilation uses the type to pick the right vertex factory shader code.",
        "snippetTitle": "Log the factory type",
        "snippet": "UE_LOG(LogTemp, Log, TEXT(\"VF type: %s\"), VertexFactory->GetType()->GetName());"
      },
      {
        "name": "InitDeclaration",
        "signature": "void InitDeclaration(const FVertexDeclarationElementList& Elements, EVertexInputStreamType StreamType = EVertexInputStreamType::Default)",
        "summary": "Creates the vertex declaration from a list of elements (protected helper for subclasses).",
        "params": [
          [
            "Elements (const FVertexDeclarationElementList&)",
            "Vertex elements."
          ],
          [
            "StreamType (EVertexInputStreamType)",
            "Stream type, such as default or position-only."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Call it from InitRHI in a custom vertex factory.",
        "snippetTitle": "Build a declaration in a custom factory",
        "snippet": "// Inside a custom vertex factory's InitRHI:\nFVertexDeclarationElementList Elements;\n// Add position, normal, and UV elements...\nInitDeclaration(Elements);"
      }
    ],
    "related": [
      "FGlobalShader",
      "FPrimitiveSceneProxy",
      "FRDGBuilder"
    ]
  },
  {
    "name": "FRHICommandListImmediate",
    "category": "Rendering, RDG & Custom Shaders",
    "categoryId": "wave9-rendering-rdg-shaders",
    "accent": "violet",
    "module": "RHI",
    "buildCs": "RHI",
    "include": "RHICommandList.h",
    "kind": "FRHICommandList subclass",
    "inherits": [
      "FRHICommandList",
      "FRHICommandListBase"
    ],
    "children": [],
    "oneLiner": "The immediate RHI command list used on the render thread to record low-level GPU commands and flush them.",
    "overview": "The Render Hardware Interface (RHI) is Unreal's abstraction over DirectX, Vulkan, and Metal. FRHICommandListImmediate is the command list the render thread uses to submit GPU work. Modern rendering code usually records passes through RDG, and the pass lambdas receive command lists. Direct use is for low-level tasks such as reading back textures or flushing commands.",
    "whenToUse": "Use it only in render-thread code that needs low-level GPU access. Prefer FRDGBuilder for new rendering features.",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "Get",
        "signature": "static FRHICommandListImmediate& Get()",
        "summary": "Returns the immediate command list for the render thread.",
        "params": [],
        "blueprint": "C++ only (render thread)",
        "gotcha": "Only call on the render thread.",
        "snippetTitle": "Get the immediate command list",
        "snippet": "#include \"RHICommandList.h\"\n\nENQUEUE_RENDER_COMMAND(MyRenderWork)([](FRHICommandListImmediate& RHICmdList)\n{\n    // Record low-level GPU commands here.\n});"
      },
      {
        "name": "ImmediateFlush",
        "signature": "void ImmediateFlush(EImmediateFlushType::Type FlushType)",
        "summary": "Flushes queued commands, optionally waiting for the GPU or RHI thread.",
        "params": [
          [
            "FlushType (EImmediateFlushType::Type)",
            "What to flush and whether to wait."
          ]
        ],
        "blueprint": "C++ only (render thread)",
        "gotcha": "Flushing and waiting causes stalls. Use it only when results must be ready, such as before reading back data.",
        "snippetTitle": "Flush pending GPU commands",
        "snippet": "RHICmdList.ImmediateFlush(EImmediateFlushType::FlushRHIThread);"
      },
      {
        "name": "ReadSurfaceData",
        "signature": "void ReadSurfaceData(FRHITexture* Texture, FIntRect Rect, TArray<FColor>& OutData, FReadSurfaceDataFlags InFlags)",
        "summary": "Reads pixels from a texture into CPU memory.",
        "params": [
          [
            "Texture (FRHITexture*)",
            "Texture to read."
          ],
          [
            "Rect (FIntRect)",
            "Rectangle to read."
          ],
          [
            "OutData (TArray<FColor>&)",
            "Receives pixels."
          ]
        ],
        "blueprint": "C++ only (render thread)",
        "gotcha": "This blocks until the GPU finishes; it is slow if used often.",
        "snippetTitle": "Read back a texture",
        "snippet": "TArray<FColor> Pixels;\nRHICmdList.ReadSurfaceData(Texture, FIntRect(0, 0, SizeX, SizeY), Pixels, FReadSurfaceDataFlags());"
      }
    ],
    "related": [
      "FRDGBuilder",
      "FTextureRenderTargetResource"
    ]
  },
  {
    "name": "UMaterialExpressionCustom",
    "category": "Rendering, RDG & Custom Shaders",
    "categoryId": "wave9-rendering-rdg-shaders",
    "accent": "violet",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "Materials/MaterialExpressionCustom.h",
    "kind": "UMaterialExpression",
    "inherits": [
      "UMaterialExpression",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Material graph node that contains custom HLSL code, with named inputs and optional additional outputs.",
    "overview": "UMaterialExpressionCustom is the Custom node in the Material Editor. It lets you write HLSL directly inside a material, with input pins you define and a code string that returns a value. It is useful for math that is awkward to build from nodes, such as voxel blending, procedural patterns, or custom lighting tricks.",
    "whenToUse": "Use the Custom node for small pieces of shader math inside a material. For full shader programs or compute shaders, write a global shader instead.",
    "properties": [
      {
        "name": "Code",
        "type": "FString",
        "desc": "The HLSL code."
      },
      {
        "name": "OutputType",
        "type": "TEnumAsByte<ECustomMaterialOutputType>",
        "desc": "Type returned by the code: float1 to float4 or material attributes."
      },
      {
        "name": "Description",
        "type": "FString",
        "desc": "Title shown on the node."
      },
      {
        "name": "Inputs",
        "type": "TArray<FCustomInput>",
        "desc": "Named input pins."
      },
      {
        "name": "AdditionalOutputs",
        "type": "TArray<FCustomOutput>",
        "desc": "Extra output pins."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "Code",
        "signature": "FString Code",
        "summary": "Property: HLSL code executed by the node.",
        "params": [],
        "blueprint": "Code",
        "gotcha": "Custom HLSL is not validated like nodes; errors show up when the material compiles.",
        "snippetTitle": "Set custom code from an editor tool",
        "snippet": "#include \"Materials/MaterialExpressionCustom.h\"\n\nCustomNode->Code = TEXT(\"return sin(Time * Speed) * 0.5 + 0.5;\");\nCustomNode->OutputType = CMOT_Float1;"
      },
      {
        "name": "Inputs",
        "signature": "TArray<FCustomInput> Inputs",
        "summary": "Property: input pins, each with an InputName used as a variable in the code.",
        "params": [],
        "blueprint": "Inputs",
        "gotcha": "Input names must be valid HLSL identifiers and match the names used in Code.",
        "snippetTitle": "Add Time and Speed inputs",
        "snippet": "FCustomInput TimeInput;\nTimeInput.InputName = TEXT(\"Time\");\nCustomNode->Inputs.Add(TimeInput);\n\nFCustomInput SpeedInput;\nSpeedInput.InputName = TEXT(\"Speed\");\nCustomNode->Inputs.Add(SpeedInput);"
      },
      {
        "name": "RebuildOutputs",
        "signature": "void RebuildOutputs()",
        "summary": "Rebuilds the node's output pins after changing AdditionalOutputs (editor).",
        "params": [],
        "blueprint": "C++ only (editor)",
        "gotcha": "Call after editing AdditionalOutputs so the graph shows the new pins.",
        "snippetTitle": "Add an extra output",
        "snippet": "#if WITH_EDITOR\nFCustomOutput Extra;\nExtra.OutputName = TEXT(\"Mask\");\nExtra.OutputType = CMOT_Float1;\nCustomNode->AdditionalOutputs.Add(Extra);\nCustomNode->RebuildOutputs();\n#endif"
      }
    ],
    "related": [
      "UMaterial",
      "UMaterialInstanceDynamic",
      "FGlobalShader"
    ]
  },
  {
    "name": "FPrimitiveSceneProxy",
    "category": "Rendering, RDG & Custom Shaders",
    "categoryId": "wave9-rendering-rdg-shaders",
    "accent": "violet",
    "module": "Engine",
    "buildCs": "Engine",
    "include": "PrimitiveSceneProxy.h",
    "kind": "Plain C++ render-thread proxy",
    "inherits": [],
    "children": [],
    "oneLiner": "The render-thread mirror of a primitive component, which draws the component and reports how it should be rendered.",
    "overview": "Each UPrimitiveComponent (static mesh, procedural mesh, custom component) creates an FPrimitiveSceneProxy that lives on the render thread. The proxy holds a copy of the data needed for rendering, so the game thread can keep changing the component safely. Custom components override CreateSceneProxy to supply their own proxy, which implements GetDynamicMeshElements to draw.",
    "whenToUse": "Use a custom FPrimitiveSceneProxy when building a custom primitive component that draws its own geometry. For procedural meshes, UProceduralMeshComponent and UDynamicMeshComponent already provide proxies.",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "GetDynamicMeshElements",
        "signature": "virtual void GetDynamicMeshElements(const TArray<const FSceneView*>& Views, const FSceneViewFamily& ViewFamily, uint32 VisibilityMap, FMeshElementCollector& Collector) const",
        "summary": "Called to gather dynamic mesh elements to draw for the visible views.",
        "params": [
          [
            "Views (const TArray<const FSceneView*>&)",
            "Views being rendered."
          ],
          [
            "VisibilityMap (uint32)",
            "Bitmask of views where the proxy is visible."
          ],
          [
            "Collector (FMeshElementCollector&)",
            "Collector that receives mesh elements."
          ]
        ],
        "blueprint": "C++ only (render thread)",
        "gotcha": "Runs on the render thread; never access game-thread UObjects directly from here.",
        "snippetTitle": "Draw debug geometry from a proxy",
        "snippet": "#include \"PrimitiveSceneProxy.h\"\n\nvoid FMyProxy::GetDynamicMeshElements(const TArray<const FSceneView*>& Views, const FSceneViewFamily& ViewFamily, uint32 VisibilityMap, FMeshElementCollector& Collector) const\n{\n    for (int32 ViewIndex = 0; ViewIndex < Views.Num(); ViewIndex++)\n    {\n        if (VisibilityMap & (1 << ViewIndex))\n        {\n            // Add mesh batches to Collector here.\n        }\n    }\n}"
      },
      {
        "name": "GetViewRelevance",
        "signature": "virtual FPrimitiveViewRelevance GetViewRelevance(const FSceneView* View) const",
        "summary": "Reports whether the proxy is drawn in the dynamic or static pass, and other relevance flags.",
        "params": [
          [
            "View (const FSceneView*)",
            "View being rendered."
          ]
        ],
        "blueprint": "C++ only (render thread)",
        "gotcha": "If bDynamicRelevance is false, GetDynamicMeshElements is not called.",
        "snippetTitle": "Mark the proxy as dynamic",
        "snippet": "FPrimitiveViewRelevance FMyProxy::GetViewRelevance(const FSceneView* View) const\n{\n    FPrimitiveViewRelevance Result;\n    Result.bDrawRelevance = IsShown(View);\n    Result.bDynamicRelevance = true;\n    return Result;\n}"
      },
      {
        "name": "CreateRenderThreadResources",
        "signature": "virtual void CreateRenderThreadResources(FRHICommandListBase& RHICmdList)",
        "summary": "Called on the render thread to create GPU resources for the proxy.",
        "params": [
          [
            "RHICmdList (FRHICommandListBase&)",
            "Command list for resource creation."
          ]
        ],
        "blueprint": "C++ only (render thread)",
        "gotcha": "Create vertex buffers here, not in the game-thread constructor.",
        "snippetTitle": "Create proxy GPU resources",
        "snippet": "void FMyProxy::CreateRenderThreadResources(FRHICommandListBase& RHICmdList)\n{\n    // Initialize vertex and index buffers.\n}"
      }
    ],
    "related": [
      "UPrimitiveComponent",
      "FVertexFactory",
      "UProceduralMeshComponent"
    ]
  }
];
