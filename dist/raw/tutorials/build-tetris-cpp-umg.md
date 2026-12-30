# Build Tetris in Unreal Engine 5.9 (C++ & UMG GUI)

> Step-by-step Unreal Engine 5.9 tutorial: build a complete playable Tetris game in C++ with Enhanced Input, Instanced Static Meshes, a deep UMG GUI walkthrough, and Blueprint equivalents.

Canonical URL: https://toddriggins.github.io/unreal-5-9-docs/dist/docs/tutorials/build-tetris-cpp-umg/
Section: Build-a-Game Tutorials
Updated: 2026-12-30

This hands-on tutorial walks you through building a **complete, playable Tetris game in Unreal Engine 5.9** from a blank C++ project to a polished playable build. It is written **C++-first** with clean, modern UE 5.9 architecture, an **extra-thorough deep dive into Unreal's UMG GUI workflow** (Slots, Anchors, Alignment, `BindWidget`, a live 4×4 Next Piece grid, and Input Modes), and **matching Blueprint node graphs** so both C++ and Blueprint learners can follow every step.

![Playable 3D Tetris well in Unreal Engine 5.9 with a tidy, flat stack of colorful tetrominoes resting on the floor, a falling light-blue J-piece near the top, and the top-right UMG HUD showing Score 506, Level 1, Lines 2, and the 4x4 Next Piece preview grid](media/tetris-preview.png "What you'll build: playable 3D Tetris in Unreal Engine 5.9 with a live UMG HUD and Next Piece grid")

Every Unreal Engine class used below links directly into our [Class & Module Reference](../../../api/classes/index.html) so you can inspect method signatures, gotchas, and extra C++ snippets in one click.

## Classes Used in This Tutorial

| Role | Unreal Engine Class | Module | What It Does in Tetris |
| --- | --- | --- | --- |
| **Game Rules** | [AGameModeBase](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/AGameModeBase/) | `Engine` | Sets our custom PlayerController and starts the match flow |
| **Player Input & UI Owner** | [APlayerController](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/APlayerController/) | `Engine` | Binds Enhanced Input, spawns HUD & Menu widgets, switches Input Modes |
| **Playfield Actor** | [AActor](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/AActor/) | `Engine` | Base class for `ATetrisBoard`, holding the 10×20 grid and tick/timer loop |
| **Block Rendering** | [UInstancedStaticMeshComponent](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UInstancedStaticMeshComponent/) | `Engine` | Renders up to 200+ colored 3D blocks in a single draw call |
| **Fixed Camera** | [ACameraActor](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/ACameraActor/) | `Engine` | Frames the 10×20 playfield cleanly from the front |
| **Input Binding** | [UEnhancedInputComponent](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UEnhancedInputComponent/) | `EnhancedInput` | Connects `UInputAction` assets to C++ Move/Rotate/Drop/Pause handlers |
| **Input Subsystem** | [UEnhancedInputLocalPlayerSubsystem](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UEnhancedInputLocalPlayerSubsystem/) | `EnhancedInput` | Registers our `UInputMappingContext` on the local player |
| **Input Assets** | [UInputAction](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UInputAction/) · [UInputMappingContext](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UInputMappingContext/) | `EnhancedInput` | Data assets defining keys (Arrows/WASD, Space, Esc/P) |
| **Widget Base** | [UUserWidget](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UUserWidget/) | `UMG` | C++ parent class for `WBP_TetrisHUD` and `WBP_TetrisMenu` |
| **Root Canvas & Slot** | [UCanvasPanel](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UCanvasPanel/) · [UCanvasPanelSlot](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UCanvasPanelSlot/) | `UMG` | Viewport-anchored positioning (Anchors, Alignment, Position, ZOrder) |
| **Styled Card / Backdrop** | [UBorder](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UBorder/) | `UMG` | Draws dark translucent HUD cards and dimmed modal backdrops |
| **Box Layouts** | [UVerticalBox](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UVerticalBox/) · [UHorizontalBox](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UHorizontalBox/) | `UMG` | Stacks score rows, Next Piece box, and menu buttons cleanly |
| **Fixed Size & Gaps** | [USizeBox](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/USizeBox/) · [USpacer](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/USpacer/) | `UMG` | Locks exact pixel sizes (136×136 preview) and adds clean spacing |
| **4×4 Preview Grid** | [UUniformGridPanel](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UUniformGridPanel/) · [UImage](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UImage/) | `UMG` | Renders the 4×4 Next Piece preview with identical square tiles |
| **Text & Buttons** | [UTextBlock](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UTextBlock/) · [UButton](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UButton/) | `UMG` | Displays live Score/Level/Lines and handles Play/Resume/Restart/Quit clicks |
| **Input Mode Helper** | [UWidgetBlueprintLibrary](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UWidgetBlueprintLibrary/) | `UMG` | Cleanly switches between UI-Only, Game-Only, and Game-And-UI focus |
| **Optional High Scores** | [USaveGame](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/USaveGame/) · [UGameplayStatics](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UGameplayStatics/) | `Engine` | Saves persistent high scores to disk |

## 1. Project Setup & `.Build.cs`

1. Open the **Unreal Engine 5.9 Project Browser**, choose **Games → Blank**, select **C++**, set Target Platform to **Desktop**, and name the project **`Tetris59`**.
2. Open `Source/Tetris59/Tetris59.Build.cs` in your IDE (Visual Studio 2022 / Rider / VS Code) and add `"EnhancedInput"`, `"UMG"`, `"Slate"`, and `"SlateCore"` to `PublicDependencyModuleNames`. After editing `Build.cs`, close the editor and rebuild **Tetris59Editor** (Visual Studio / `Build.bat` on Windows, or VS Code / Rider / `Build.sh Tetris59Editor Linux Development -Project=...` on Linux — see [Unreal Engine 5.9 on Linux](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/build/linux-development/)):

```csharp
// Source/Tetris59/Tetris59.Build.cs
using UnrealBuildTool;

public class Tetris59 : ModuleRules
{
    public Tetris59(ReadOnlyTargetRules Target) : base(Target)
    {
        PCHUsage = PCHUsageMode.UseExplicitOrSharedPCHs;

        PublicDependencyModuleNames.AddRange(new string[]
        {
            "Core",
            "CoreUObject",
            "Engine",
            "InputCore",
            "EnhancedInput", // UInputAction, UInputMappingContext, UEnhancedInputComponent
            "UMG",           // UUserWidget, UTextBlock, UButton, UBorder, UUniformGridPanel
            "Slate",         // FSlateBrush, FInputMode*, ESlateVisibility
            "SlateCore"      // FMargin, FAnchors, alignment enums
        });
    }
}
```

> **Why all three UI modules?** `UMG` gives you the widget classes (`UUserWidget`, `UButton`, `UTextBlock`), while `Slate` and `SlateCore` supply the underlying structs and enums (`FMargin`, `FAnchors`, `FInputModeUIOnly`) that UMG wraps. Missing any of them causes linker errors (`LNK2019`) the first time you compile C++ UI code.

### Recommended Folder Layout

Keep your C++ classes and Content Browser assets organized from minute one:

```text
Source/Tetris59/
├── TetrisTypes.h                   // ETetrominoType, ETetrisMatchState, delegate types
├── TetrisBoard.h / .cpp            // 10×20 grid, rotation, collision, line clears, ISM rendering
├── TetrisGameMode.h / .cpp         // Wires default PlayerController & Pawn (none needed)
├── TetrisPlayerController.h / .cpp // Enhanced Input, spawns HUD/Menu, switches Input Modes
├── TetrisHUDWidget.h / .cpp        // Live Score/Level/Lines + 4×4 Next Piece grid
└── TetrisMenuWidget.h / .cpp       // Title / Pause / Game Over overlay buttons

Content/Tetris/
├── Maps/L_Tetris                   // Main level with ATetrisBoard + ACameraActor + lighting
├── Input/                          // IMC_Tetris + IA_MoveLeft, IA_MoveRight, IA_Rotate, IA_SoftDrop, IA_HardDrop, IA_Pause
├── Materials/M_TetrisBlock         // Simple material reading PerInstanceCustomData (R, G, B)
└── UI/                             // WBP_TetrisHUD & WBP_TetrisMenu (reparented to C++)
```

## 2. Architecture Overview

A common mistake when learning Unreal is letting gameplay actors directly find and mutate UI widgets (or putting game rules inside a Widget Blueprint). Instead, we separate **Simulation**, **Input/UI Ownership**, and **Presentation** using **Delegates**:

<figure class="figure">
<svg viewBox="0 0 860 270" width="100%" role="img" aria-label="Tetris UE 5.9 C++ Architecture and Delegate Data Flow" style="display:block;border-radius:12px;background:#0f172a;border:1px solid #1e293b;">
  <defs>
    <marker id="tet-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#38bdf8"/>
    </marker>
    <marker id="tet-arrow-em" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#34d399"/>
    </marker>
  </defs>
  <text x="24" y="30" fill="#94a3b8" font-family="Inter, Segoe UI, sans-serif" font-size="12" font-weight="700" letter-spacing="1">UE 5.9 TETRIS ARCHITECTURE · DECOUPLED BY DELEGATES</text>

  <rect x="24" y="54" width="230" height="106" rx="10" fill="#1e293b" stroke="#38bdf8" stroke-width="1.5"/>
  <text x="40" y="79" fill="#38bdf8" font-family="JetBrains Mono, monospace" font-size="13" font-weight="700">ATetrisPlayerController</text>
  <text x="40" y="100" fill="#cbd5e1" font-family="Inter, sans-serif" font-size="12">• Binds Enhanced Input actions</text>
  <text x="40" y="120" fill="#cbd5e1" font-family="Inter, sans-serif" font-size="12">• Creates HUD &amp; Menu widgets</text>
  <text x="40" y="140" fill="#cbd5e1" font-family="Inter, sans-serif" font-size="12">• Switches Game / UI Input Modes</text>

  <rect x="316" y="54" width="236" height="136" rx="10" fill="#1e293b" stroke="#34d399" stroke-width="1.5"/>
  <text x="332" y="79" fill="#34d399" font-family="JetBrains Mono, monospace" font-size="13" font-weight="700">ATetrisBoard (AActor)</text>
  <text x="332" y="100" fill="#cbd5e1" font-family="Inter, sans-serif" font-size="12">• 10×20 int32 grid &amp; 7 Tetrominoes</text>
  <text x="332" y="120" fill="#cbd5e1" font-family="Inter, sans-serif" font-size="12">• Rotation, wall kicks, line clears</text>
  <text x="332" y="140" fill="#cbd5e1" font-family="Inter, sans-serif" font-size="12">• UInstancedStaticMeshComponent</text>
  <text x="332" y="160" fill="#a7f3d0" font-family="Inter, sans-serif" font-size="11.5" font-weight="600">Broadcasts: OnScoreChanged,</text>
  <text x="332" y="176" fill="#a7f3d0" font-family="Inter, sans-serif" font-size="11.5" font-weight="600">OnNextPieceChanged, OnStateChanged</text>

  <rect x="614" y="48" width="222" height="84" rx="10" fill="#1e293b" stroke="#2dd4bf" stroke-width="1.5"/>
  <text x="630" y="72" fill="#2dd4bf" font-family="JetBrains Mono, monospace" font-size="13" font-weight="700">UTetrisHUDWidget</text>
  <text x="630" y="93" fill="#cbd5e1" font-family="Inter, sans-serif" font-size="12">• Subscribes to Score &amp; NextPiece</text>
  <text x="630" y="113" fill="#cbd5e1" font-family="Inter, sans-serif" font-size="12">• Updates TextBlocks &amp; 4×4 Grid</text>

  <rect x="614" y="150" width="222" height="92" rx="10" fill="#1e293b" stroke="#f472b6" stroke-width="1.5"/>
  <text x="630" y="174" fill="#f472b6" font-family="JetBrains Mono, monospace" font-size="13" font-weight="700">UTetrisMenuWidget</text>
  <text x="630" y="195" fill="#cbd5e1" font-family="Inter, sans-serif" font-size="12">• Title / Pause / Game Over card</text>
  <text x="630" y="215" fill="#cbd5e1" font-family="Inter, sans-serif" font-size="12">• Play, Resume, Restart, Quit</text>
  <text x="630" y="233" fill="#fbcfe8" font-family="Inter, sans-serif" font-size="11">Calls PlayerController actions</text>

  <rect x="24" y="184" width="230" height="58" rx="10" fill="#172033" stroke="#64748b" stroke-width="1" stroke-dasharray="4 3"/>
  <text x="40" y="207" fill="#e2e8f0" font-family="JetBrains Mono, monospace" font-size="12.5" font-weight="700">ATetrisGameMode</text>
  <text x="40" y="227" fill="#94a3b8" font-family="Inter, sans-serif" font-size="11.5">Sets PlayerControllerClass; DefaultPawn=null</text>

  <line x1="254" y1="104" x2="312" y2="104" stroke="#38bdf8" stroke-width="2" marker-end="url(#tet-arrow)"/>
  <text x="260" y="95" fill="#7dd3fc" font-family="Inter, sans-serif" font-size="10.5">Move/Drop</text>

  <line x1="552" y1="90" x2="610" y2="90" stroke="#34d399" stroke-width="2" marker-end="url(#tet-arrow-em)"/>
  <text x="556" y="81" fill="#6ee7b7" font-family="Inter, sans-serif" font-size="10.5">Delegates</text>

  <path d="M 552 150 C 580 150, 582 184, 610 184" fill="none" stroke="#34d399" stroke-width="2" marker-end="url(#tet-arrow-em)"/>
</svg>
<figcaption>ATetrisBoard owns the 10×20 puzzle simulation and never includes any UMG headers—widgets subscribe to its multicast delegates.</figcaption>
</figure>

| Class | Parent Class | Single Responsibility |
| --- | --- | --- |
| `ATetrisGameMode` | [AGameModeBase](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/AGameModeBase/) | Configures `PlayerControllerClass = ATetrisPlayerController::StaticClass()` and sets `DefaultPawnClass = nullptr` (no walking character needed!). |
| `ATetrisBoard` | [AActor](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/AActor/) | Stores the 10×20 grid, active piece, next piece, gravity timer, scoring, and renders all blocks with one [UInstancedStaticMeshComponent](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UInstancedStaticMeshComponent/). |
| `ATetrisPlayerController` | [APlayerController](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/APlayerController/) | Sets up Enhanced Input, snaps the viewport to the board's [ACameraActor](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/ACameraActor/), spawns `UTetrisHUDWidget` and `UTetrisMenuWidget`, and manages Input Modes. |
| `UTetrisHUDWidget` | [UUserWidget](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UUserWidget/) | Displays Score, Level, Lines, Controls hint, and the 4×4 Next Piece preview grid. |
| `UTetrisMenuWidget` | [UUserWidget](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UUserWidget/) | Displays Title, Pause, and Game Over overlays with Play, Resume, Restart, and Quit buttons. |

## 3. The Playfield & Tetromino Logic in C++ (`ATetrisBoard`)

### Step 3.1 — Shared Types & Delegates (`TetrisTypes.h`)

Create `Source/Tetris59/TetrisTypes.h` first. Defining enums and dynamic multicast delegates in one small header lets both C++ and Blueprints bind to the exact same events.

```cpp
// Source/Tetris59/TetrisTypes.h
#pragma once

#include "CoreMinimal.h"
#include "TetrisTypes.generated.h"

UENUM(BlueprintType)
enum class ETetrominoType : uint8
{
    None = 0 UMETA(DisplayName = "Empty"),
    I        UMETA(DisplayName = "I (Cyan)"),
    O        UMETA(DisplayName = "O (Yellow)"),
    T        UMETA(DisplayName = "T (Purple)"),
    S        UMETA(DisplayName = "S (Green)"),
    Z        UMETA(DisplayName = "Z (Red)"),
    J        UMETA(DisplayName = "J (Blue)"),
    L        UMETA(DisplayName = "L (Orange)")
};

UENUM(BlueprintType)
enum class ETetrisMatchState : uint8
{
    Title    UMETA(DisplayName = "Title Screen"),
    Playing  UMETA(DisplayName = "Playing"),
    Paused   UMETA(DisplayName = "Paused"),
    GameOver UMETA(DisplayName = "Game Over")
};

// Dynamic multicast delegates work in BOTH C++ (AddDynamic) and Blueprints (Bind Event)!
DECLARE_DYNAMIC_MULTICAST_DELEGATE_ThreeParams(FOnTetrisScoreChanged, int32, NewScore, int32, NewLevel, int32, NewLines);
DECLARE_DYNAMIC_MULTICAST_DELEGATE_OneParam(FOnTetrisNextPieceChanged, ETetrominoType, NextPiece);
DECLARE_DYNAMIC_MULTICAST_DELEGATE_OneParam(FOnTetrisStateChanged, ETetrisMatchState, NewState);

namespace TetrisShapes
{
    // Returns the 4 local (Col, Row) cells of a Tetromino in a 4×4 bounding box for Rotation (0..3).
    inline void GetCells(ETetrominoType Type, int32 Rotation, FIntPoint OutCells[4])
    {
        static const FIntPoint Base[8][4] = {
            { {0,0}, {0,0}, {0,0}, {0,0} }, // None
            { {0,1}, {1,1}, {2,1}, {3,1} }, // I
            { {1,1}, {2,1}, {1,2}, {2,2} }, // O
            { {1,1}, {0,2}, {1,2}, {2,2} }, // T
            { {1,1}, {2,1}, {0,2}, {1,2} }, // S
            { {0,1}, {1,1}, {1,2}, {2,2} }, // Z
            { {0,1}, {0,2}, {1,2}, {2,2} }, // J
            { {2,1}, {0,2}, {1,2}, {2,2} }, // L
        };

        const int32 Idx = FMath::Clamp(static_cast<int32>(Type), 0, 7);
        const int32 Rot = ((Rotation % 4) + 4) % 4;
        for (int32 i = 0; i < 4; ++i)
        {
            int32 X = Base[Idx][i].X;
            int32 Y = Base[Idx][i].Y;
            if (Type != ETetrominoType::O)
            {
                for (int32 r = 0; r < Rot; ++r)
                {
                    const int32 OldX = X;
                    X = 3 - Y;
                    Y = OldX;
                }
            }
            OutCells[i] = FIntPoint(X, Y);
        }
    }

    // Vibrant linear RGB colors for both 3D Instanced Static Meshes and the 2D UMG preview grid.
    inline FLinearColor GetColor(ETetrominoType Type)
    {
        switch (Type)
        {
        case ETetrominoType::I: return FLinearColor(0.05f, 0.85f, 0.95f); // Cyan
        case ETetrominoType::O: return FLinearColor(0.98f, 0.82f, 0.08f); // Yellow
        case ETetrominoType::T: return FLinearColor(0.65f, 0.22f, 0.95f); // Purple
        case ETetrominoType::S: return FLinearColor(0.12f, 0.88f, 0.35f); // Green
        case ETetrominoType::Z: return FLinearColor(0.95f, 0.18f, 0.22f); // Red
        case ETetrominoType::J: return FLinearColor(0.14f, 0.42f, 0.98f); // Blue
        case ETetrominoType::L: return FLinearColor(0.98f, 0.48f, 0.08f); // Orange
        default:                return FLinearColor(0.08f, 0.10f, 0.16f); // Empty cell
        }
    }
}
```

### Step 3.2 — `ATetrisBoard` Header (`TetrisBoard.h`)

Notice how we render the entire 10×20 playfield (plus border frame) using a single [UInstancedStaticMeshComponent](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UInstancedStaticMeshComponent/). Instead of spawning 200 separate `AActor` cubes, we call `ClearInstances()` and `AddInstance()` only when the board state changes—zero per-frame allocations and a single GPU draw call.

```cpp
// Source/Tetris59/TetrisBoard.h
#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Actor.h"
#include "TetrisTypes.h"
#include "TetrisBoard.generated.h"

class UInstancedStaticMeshComponent;

UCLASS()
class TETRIS59_API ATetrisBoard : public AActor
{
    GENERATED_BODY()

public:
    ATetrisBoard();

    static constexpr int32 BoardWidth  = 10;
    static constexpr int32 BoardHeight = 20;

    /** World size of one Tetris cell in Unreal units (cm). */
    UPROPERTY(EditAnywhere, BlueprintReadOnly, Category = "Tetris|Layout")
    float CellSize = 100.f;

    /** Instanced mesh rendering every locked block and the active falling piece. */
    UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "Tetris|Rendering")
    TObjectPtr<UInstancedStaticMeshComponent> BlockInstances;

    /** Instanced mesh rendering the dark background frame behind the 10×20 grid. */
    UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "Tetris|Rendering")
    TObjectPtr<UInstancedStaticMeshComponent> FrameInstances;

    // --- Multicast Delegates (UI subscribes here) ---
    UPROPERTY(BlueprintAssignable, Category = "Tetris|Events")
    FOnTetrisScoreChanged OnScoreChanged;

    UPROPERTY(BlueprintAssignable, Category = "Tetris|Events")
    FOnTetrisNextPieceChanged OnNextPieceChanged;

    UPROPERTY(BlueprintAssignable, Category = "Tetris|Events")
    FOnTetrisStateChanged OnStateChanged;

    // --- Public Gameplay API (callable from both C++ and Blueprints!) ---
    UFUNCTION(BlueprintCallable, Category = "Tetris|Gameplay")
    void StartNewGame();

    UFUNCTION(BlueprintCallable, Category = "Tetris|Gameplay")
    void SetPausedState(bool bNewPaused);

    UFUNCTION(BlueprintCallable, Category = "Tetris|Gameplay")
    bool TryMoveHorizontal(int32 DeltaCol);

    UFUNCTION(BlueprintCallable, Category = "Tetris|Gameplay")
    bool TryRotateClockwise();

    UFUNCTION(BlueprintCallable, Category = "Tetris|Gameplay")
    void SoftDropStep();

    /** Call with true when the soft-drop key is pressed and false when it is released. */
    UFUNCTION(BlueprintCallable, Category = "Tetris")
    void SetSoftDropping(bool bEnabled);

    /** Seconds per row while soft drop is held (frame-rate independent). */
    UPROPERTY(EditDefaultsOnly, Category = "Tetris")
    float SoftDropInterval = 0.04f;

    UFUNCTION(BlueprintCallable, Category = "Tetris|Gameplay")
    void HardDrop();

    UFUNCTION(BlueprintPure, Category = "Tetris|Gameplay")
    ETetrisMatchState GetMatchState() const { return MatchState; }

    UFUNCTION(BlueprintPure, Category = "Tetris|Gameplay")
    int32 GetScore() const { return Score; }

    // Do NOT name this getter GetLevel(): AActor already declares a UFUNCTION GetLevel()
    // that returns ULevel*, and Unreal Header Tool rejects a same-named UFUNCTION in a subclass
    // ("Override of UFUNCTION 'GetLevel' in parent 'AActor' cannot have a UFUNCTION() declaration").
    // The DisplayName meta keeps the friendly "Get Level" label in Blueprint graphs.
    UFUNCTION(BlueprintPure, Category = "Tetris", meta = (DisplayName = "Get Level"))
    int32 GetTetrisLevel() const { return Level; }

    UFUNCTION(BlueprintPure, Category = "Tetris|Gameplay")
    int32 GetLinesCleared() const { return LinesCleared; }

    UFUNCTION(BlueprintPure, Category = "Tetris|Gameplay")
    ETetrominoType GetNextPiece() const { return NextPiece; }

protected:
    virtual void BeginPlay() override;
    virtual void Tick(float DeltaSeconds) override;

private:
    // Row 0 = bottom of well, Row 19 = top of well.
    TArray<ETetrominoType> Grid;

    ETetrisMatchState MatchState = ETetrisMatchState::Title;
    ETetrominoType ActivePiece   = ETetrominoType::None;
    ETetrominoType NextPiece     = ETetrominoType::None;
    FIntPoint ActiveOrigin       = FIntPoint(3, 16);
    int32 ActiveRotation         = 0;

    int32 Score        = 0;
    int32 Level        = 1;
    int32 LinesCleared = 0;
    float DropTimer    = 0.f;

    bool bSoftDropping        = false;
    float SoftDropAccumulator = 0.f;

    TArray<ETetrominoType> PieceBag;

    ETetrominoType DrawNextFromBag();
    bool CanPlace(ETetrominoType Type, FIntPoint Origin, int32 Rotation) const;
    void SpawnNextPiece();
    void LockActivePiece();
    void ClearCompletedLines();
    float GetDropInterval() const;
    void BuildFrame();
    void RebuildBlockInstances();
    void SetMatchState(ETetrisMatchState NewState);
};
```

### Step 3.3 — `ATetrisBoard` Implementation (`TetrisBoard.cpp`)

```cpp
// Source/Tetris59/TetrisBoard.cpp
#include "TetrisBoard.h"
#include "Components/InstancedStaticMeshComponent.h"

ATetrisBoard::ATetrisBoard()
{
    PrimaryActorTick.bCanEverTick = true;

    RootComponent = CreateDefaultSubobject<USceneComponent>(TEXT("Root"));

    BlockInstances = CreateDefaultSubobject<UInstancedStaticMeshComponent>(TEXT("BlockInstances"));
    BlockInstances->SetupAttachment(RootComponent);
    BlockInstances->NumCustomDataFloats = 3; // R, G, B per block instance

    FrameInstances = CreateDefaultSubobject<UInstancedStaticMeshComponent>(TEXT("FrameInstances"));
    FrameInstances->SetupAttachment(RootComponent);
    FrameInstances->NumCustomDataFloats = 3;

    Grid.Init(ETetrominoType::None, BoardWidth * BoardHeight);
}

void ATetrisBoard::BeginPlay()
{
    Super::BeginPlay();
    BuildFrame();
    RebuildBlockInstances();
}

void ATetrisBoard::Tick(float DeltaSeconds)
{
    Super::Tick(DeltaSeconds);

    if (MatchState != ETetrisMatchState::Playing)
    {
        return;
    }

    // Held soft drop: step down on a fixed time interval, not once per frame.
    if (bSoftDropping)
    {
        SoftDropAccumulator += DeltaSeconds;
        while (SoftDropAccumulator >= SoftDropInterval)
        {
            SoftDropStep();
            SoftDropAccumulator -= SoftDropInterval;
            if (MatchState != ETetrisMatchState::Playing || !bSoftDropping)
            {
                break; // The piece locked into Game Over, or soft drop was released
            }
        }
    }

    DropTimer += DeltaSeconds;
    const float Interval = GetDropInterval();
    if (DropTimer >= Interval)
    {
        DropTimer -= Interval;
        SoftDropStep();
    }
}

void ATetrisBoard::StartNewGame()
{
    Grid.Init(ETetrominoType::None, BoardWidth * BoardHeight);
    PieceBag.Reset();

    Score        = 0;
    Level        = 1;
    LinesCleared = 0;
    DropTimer    = 0.f;
    bSoftDropping       = false;
    SoftDropAccumulator = 0.f;

    NextPiece = DrawNextFromBag();
    OnScoreChanged.Broadcast(Score, Level, LinesCleared);
    SetMatchState(ETetrisMatchState::Playing);
    SpawnNextPiece();
}

void ATetrisBoard::SetPausedState(bool bNewPaused)
{
    if (MatchState == ETetrisMatchState::Playing && bNewPaused)
    {
        SetMatchState(ETetrisMatchState::Paused);
    }
    else if (MatchState == ETetrisMatchState::Paused && !bNewPaused)
    {
        SetMatchState(ETetrisMatchState::Playing);
    }
}

bool ATetrisBoard::TryMoveHorizontal(int32 DeltaCol)
{
    if (MatchState != ETetrisMatchState::Playing) return false;

    const FIntPoint Candidate = ActiveOrigin + FIntPoint(DeltaCol, 0);
    if (CanPlace(ActivePiece, Candidate, ActiveRotation))
    {
        ActiveOrigin = Candidate;
        RebuildBlockInstances();
        return true;
    }
    return false;
}

bool ATetrisBoard::TryRotateClockwise()
{
    if (MatchState != ETetrisMatchState::Playing) return false;

    const int32 NextRot = (ActiveRotation + 1) % 4;
    // Simple wall kicks: try in-place, then nudge left/right up to 2 columns
    static constexpr int32 Kicks[] = { 0, -1, 1, -2, 2 };
    for (int32 KickX : Kicks)
    {
        const FIntPoint Candidate = ActiveOrigin + FIntPoint(KickX, 0);
        if (CanPlace(ActivePiece, Candidate, NextRot))
        {
            ActiveOrigin   = Candidate;
            ActiveRotation = NextRot;
            RebuildBlockInstances();
            return true;
        }
    }
    return false;
}

void ATetrisBoard::SoftDropStep()
{
    if (MatchState != ETetrisMatchState::Playing) return;

    const FIntPoint Below = ActiveOrigin + FIntPoint(0, -1);
    if (CanPlace(ActivePiece, Below, ActiveRotation))
    {
        ActiveOrigin = Below;
        RebuildBlockInstances();
    }
    else
    {
        LockActivePiece();
    }
}

void ATetrisBoard::SetSoftDropping(bool bEnabled)
{
    bSoftDropping       = bEnabled;
    SoftDropAccumulator = 0.f;

    // Step once immediately on press so a quick tap of S / Down still feels crisp.
    if (bEnabled && MatchState == ETetrisMatchState::Playing)
    {
        SoftDropStep();
    }
}

void ATetrisBoard::HardDrop()
{
    if (MatchState != ETetrisMatchState::Playing) return;

    int32 DroppedRows = 0;
    while (CanPlace(ActivePiece, ActiveOrigin + FIntPoint(0, -1), ActiveRotation))
    {
        ActiveOrigin.Y -= 1;
        ++DroppedRows;
    }
    Score += DroppedRows * 2;
    OnScoreChanged.Broadcast(Score, Level, LinesCleared);
    LockActivePiece();
}

ETetrominoType ATetrisBoard::DrawNextFromBag()
{
    // Standard 7-bag randomizer prevents long droughts of I-pieces
    if (PieceBag.IsEmpty())
    {
        PieceBag = {
            ETetrominoType::I, ETetrominoType::O, ETetrominoType::T,
            ETetrominoType::S, ETetrominoType::Z, ETetrominoType::J, ETetrominoType::L
        };
        for (int32 i = PieceBag.Num() - 1; i > 0; --i)
        {
            PieceBag.Swap(i, FMath::RandRange(0, i));
        }
    }
    return PieceBag.Pop();
}

bool ATetrisBoard::CanPlace(ETetrominoType Type, FIntPoint Origin, int32 Rotation) const
{
    FIntPoint Cells[4];
    TetrisShapes::GetCells(Type, Rotation, Cells);
    for (int32 i = 0; i < 4; ++i)
    {
        const int32 Col = Origin.X + Cells[i].X;
        const int32 Row = Origin.Y + (3 - Cells[i].Y); // Flip local Y so row 0 is bottom
        if (Col < 0 || Col >= BoardWidth || Row < 0)
        {
            return false;
        }
        if (Row < BoardHeight && Grid[Row * BoardWidth + Col] != ETetrominoType::None)
        {
            return false;
        }
    }
    return true;
}

void ATetrisBoard::SpawnNextPiece()
{
    ActivePiece    = NextPiece;
    NextPiece      = DrawNextFromBag();
    ActiveOrigin   = FIntPoint(3, BoardHeight - 4);
    ActiveRotation = 0;
    DropTimer      = 0.f;

    OnNextPieceChanged.Broadcast(NextPiece);

    if (!CanPlace(ActivePiece, ActiveOrigin, ActiveRotation))
    {
        SetMatchState(ETetrisMatchState::GameOver);
    }
    RebuildBlockInstances();
}

void ATetrisBoard::LockActivePiece()
{
    FIntPoint Cells[4];
    TetrisShapes::GetCells(ActivePiece, ActiveRotation, Cells);
    for (int32 i = 0; i < 4; ++i)
    {
        const int32 Col = ActiveOrigin.X + Cells[i].X;
        const int32 Row = ActiveOrigin.Y + (3 - Cells[i].Y);
        if (Col >= 0 && Col < BoardWidth && Row >= 0 && Row < BoardHeight)
        {
            Grid[Row * BoardWidth + Col] = ActivePiece;
        }
    }
    ClearCompletedLines();
    SpawnNextPiece();
}

void ATetrisBoard::ClearCompletedLines()
{
    int32 ClearedThisTurn = 0;
    for (int32 Row = 0; Row < BoardHeight; ++Row)
    {
        bool bFull = true;
        for (int32 Col = 0; Col < BoardWidth; ++Col)
        {
            if (Grid[Row * BoardWidth + Col] == ETetrominoType::None)
            {
                bFull = false;
                break;
            }
        }
        if (bFull)
        {
            ++ClearedThisTurn;
            for (int32 MoveRow = Row; MoveRow < BoardHeight - 1; ++MoveRow)
            {
                for (int32 Col = 0; Col < BoardWidth; ++Col)
                {
                    Grid[MoveRow * BoardWidth + Col] = Grid[(MoveRow + 1) * BoardWidth + Col];
                }
            }
            for (int32 Col = 0; Col < BoardWidth; ++Col)
            {
                Grid[(BoardHeight - 1) * BoardWidth + Col] = ETetrominoType::None;
            }
            --Row; // Re-check the shifted row
        }
    }

    if (ClearedThisTurn > 0)
    {
        static constexpr int32 LinePoints[5] = { 0, 100, 300, 500, 800 };
        Score        += LinePoints[FMath::Clamp(ClearedThisTurn, 0, 4)] * Level;
        LinesCleared += ClearedThisTurn;
        Level         = 1 + (LinesCleared / 10);
        OnScoreChanged.Broadcast(Score, Level, LinesCleared);
    }
}

float ATetrisBoard::GetDropInterval() const
{
    // Starts at 0.80s/row at Level 1 and ramps smoothly to 0.08s/row at high levels
    return FMath::Max(0.08f, 0.80f * FMath::Pow(0.86f, static_cast<float>(Level - 1)));
}

void ATetrisBoard::BuildFrame()
{
    FrameInstances->ClearInstances();
    const FVector Scale(0.96f);
    const FLinearColor BorderColor(0.12f, 0.16f, 0.24f);

    auto AddBorderCell = [&](int32 Col, int32 Row)
    {
        const FVector Pos(0.f, Col * CellSize, Row * CellSize);
        const int32 Idx = FrameInstances->AddInstance(FTransform(FRotator::ZeroRotator, Pos, Scale));
        FrameInstances->SetCustomDataValue(Idx, 0, BorderColor.R);
        FrameInstances->SetCustomDataValue(Idx, 1, BorderColor.G);
        FrameInstances->SetCustomDataValue(Idx, 2, BorderColor.B);
    };

    for (int32 Row = -1; Row <= BoardHeight; ++Row)
    {
        AddBorderCell(-1, Row);
        AddBorderCell(BoardWidth, Row);
    }
    for (int32 Col = 0; Col < BoardWidth; ++Col)
    {
        AddBorderCell(Col, -1);          // bottom bar
        AddBorderCell(Col, BoardHeight); // top bar (closes the top of the well)
    }
}

void ATetrisBoard::RebuildBlockInstances()
{
    BlockInstances->ClearInstances();
    const FVector Scale(0.92f);

    auto AddBlock = [&](int32 Col, int32 Row, ETetrominoType Type)
    {
        const FVector Pos(0.f, Col * CellSize, Row * CellSize);
        const int32 Idx = BlockInstances->AddInstance(FTransform(FRotator::ZeroRotator, Pos, Scale));
        const FLinearColor Color = TetrisShapes::GetColor(Type);
        BlockInstances->SetCustomDataValue(Idx, 0, Color.R);
        BlockInstances->SetCustomDataValue(Idx, 1, Color.G);
        BlockInstances->SetCustomDataValue(Idx, 2, Color.B);
    };

    for (int32 Row = 0; Row < BoardHeight; ++Row)
    {
        for (int32 Col = 0; Col < BoardWidth; ++Col)
        {
            const ETetrominoType Cell = Grid[Row * BoardWidth + Col];
            if (Cell != ETetrominoType::None)
            {
                AddBlock(Col, Row, Cell);
            }
        }
    }

    if (MatchState == ETetrisMatchState::Playing || MatchState == ETetrisMatchState::Paused)
    {
        FIntPoint Cells[4];
        TetrisShapes::GetCells(ActivePiece, ActiveRotation, Cells);
        for (int32 i = 0; i < 4; ++i)
        {
            const int32 Col = ActiveOrigin.X + Cells[i].X;
            const int32 Row = ActiveOrigin.Y + (3 - Cells[i].Y);
            if (Row >= 0 && Row < BoardHeight)
            {
                AddBlock(Col, Row, ActivePiece);
            }
        }
    }
}

void ATetrisBoard::SetMatchState(ETetrisMatchState NewState)
{
    if (MatchState != NewState)
    {
        MatchState = NewState;
        if (MatchState == ETetrisMatchState::GameOver)
        {
            bSoftDropping       = false;
            SoftDropAccumulator = 0.f;
        }
        OnStateChanged.Broadcast(MatchState);
    }
}
```

### Step 3.4 — One-Minute Block Material & Fixed Camera Setup

1. **Block Material (`Content/Tetris/Materials/M_TetrisBlock`):** Create a Material and add three **PerInstanceCustomData** nodes, setting their **Data Index** values to `0`, `1`, and `2`. Combine them with two **AppendVector** nodes: `DataIndex 0` + `DataIndex 1` → first **AppendVector** (R, G), then that result + `DataIndex 2` → second **AppendVector** (R, G, B), and plug the result into **Base Color**. Set **Roughness = 0.28**.
   - *Shortcut:* a single **PerInstanceCustomData3Vector** node (Data Index `0`) outputs the same `(R, G, B)` float3 straight into **Base Color**, reading custom data floats `0`, `1`, and `2`.
   - **Usage flag:** In the Material's **Details** panel, make sure **Usage → Used with Instanced Static Meshes** (`bUsedWithInstancedStaticMeshes`) is enabled ([UMaterial](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UMaterial/)). The editor normally turns this on automatically when you assign the material to an Instanced Static Mesh component by hand, but materials created or assigned by script must set it explicitly, or the instanced blocks fail to render with that material.
   - Assign `Engine/BasicShapes/Cube` and `M_TetrisBlock` to both `BlockInstances` and `FrameInstances` on your `ATetrisBoard` in the level.
2. **Fixed Camera ([ACameraActor](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/ACameraActor/)):** Place an `ACameraActor` in `L_Tetris` at `Location = (-2400, 450, 950)`, `Rotation = (0, 0, 0)` (looking straight down `+X` at the centered 10×20 well). Give it the Actor Tag `TetrisCamera` so our PlayerController snaps to it automatically with `SetViewTarget()`.
3. **Lighting (don't skip this on a Blank project!):** A **Blank** project's **Empty** level contains **no light actors**, and `M_TetrisBlock` uses the default **Lit** shading model, so without a light every block renders **black**. From **Place Actors → Lights**, drag one **Directional Light** into `L_Tetris`, name it `KeyLight`, and set **Rotation** to Pitch `-40°`, Yaw `15°` and **Intensity** to `5.0` ([UDirectionalLightComponent](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UDirectionalLightComponent/)). A slightly warm tint (for example RGB `255, 245, 230`) looks good against the dark frame.
   - One key directional light is enough. Adding a second directional light makes the editor warn that multiple directional lights are competing unless you configure **Forward Shading Priority** (`ForwardShadingPriority`).
   - *Alternative:* leave the level unlit and switch `M_TetrisBlock`'s **Shading Model** to **Unlit**, plugging the `(R, G, B)` color into **Emissive Color** instead of Base Color. Unlit blocks keep their flat, bright puzzle colors regardless of scene lighting.

## 4. Enhanced Input & Game Flow (`ATetrisPlayerController` & `ATetrisGameMode`)

In Unreal Engine 5.9, **Enhanced Input** replaces legacy Action/Axis bindings. Create six small [UInputAction](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UInputAction/) assets (all **Digital (bool)**):
- `IA_MoveLeft` (A / Left Arrow)
- `IA_MoveRight` (D / Right Arrow)
- `IA_Rotate` (W / Up Arrow / X)
- `IA_SoftDrop` (S / Down Arrow)
- `IA_HardDrop` (Space Bar)
- `IA_Pause` (Escape / P)

Group them inside one [UInputMappingContext](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UInputMappingContext/) named `IMC_Tetris`.

> **PIE note — `Escape` stops Play In Editor:** In the Unreal Editor, `Escape` is the default shortcut that **stops PIE** while the game viewport has keyboard focus, so pressing `Escape` to pause may simply end your play session. Test pausing with **`P`** during PIE. Packaged builds have no editor shortcut, so `Escape` pauses normally there.

### `ATetrisGameMode`

**`TetrisGameMode.h`**

```cpp
// Source/Tetris59/TetrisGameMode.h
#pragma once

#include "CoreMinimal.h"
#include "GameFramework/GameModeBase.h"
#include "TetrisGameMode.generated.h"

UCLASS()
class TETRIS59_API ATetrisGameMode : public AGameModeBase
{
    GENERATED_BODY()
public:
    ATetrisGameMode();
};
```

**`TetrisGameMode.cpp`**

```cpp
// Source/Tetris59/TetrisGameMode.cpp
#include "TetrisGameMode.h"
#include "TetrisPlayerController.h"

ATetrisGameMode::ATetrisGameMode()
{
    PlayerControllerClass = ATetrisPlayerController::StaticClass();
    DefaultPawnClass      = nullptr; // Board + fixed camera, no walking pawn needed
}
```

### `ATetrisPlayerController`

`ATetrisPlayerController` registers [UEnhancedInputLocalPlayerSubsystem](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UEnhancedInputLocalPlayerSubsystem/), binds every action through [UEnhancedInputComponent](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UEnhancedInputComponent/), spawns our two UMG widgets, and flips Input Modes cleanly whenever the match state transitions between **Title → Playing → Paused → Game Over**.

```cpp
// Source/Tetris59/TetrisPlayerController.h
#pragma once

#include "CoreMinimal.h"
#include "GameFramework/PlayerController.h"
#include "TetrisTypes.h"
#include "TetrisPlayerController.generated.h"

class UInputMappingContext;
class UInputAction;
class ATetrisBoard;
class UTetrisHUDWidget;
class UTetrisMenuWidget;

UCLASS()
class TETRIS59_API ATetrisPlayerController : public APlayerController
{
    GENERATED_BODY()

public:
    UPROPERTY(EditDefaultsOnly, Category = "Tetris|Input")
    TObjectPtr<UInputMappingContext> TetrisMappingContext;

    UPROPERTY(EditDefaultsOnly, Category = "Tetris|Input") TObjectPtr<UInputAction> IA_MoveLeft;
    UPROPERTY(EditDefaultsOnly, Category = "Tetris|Input") TObjectPtr<UInputAction> IA_MoveRight;
    UPROPERTY(EditDefaultsOnly, Category = "Tetris|Input") TObjectPtr<UInputAction> IA_Rotate;
    UPROPERTY(EditDefaultsOnly, Category = "Tetris|Input") TObjectPtr<UInputAction> IA_SoftDrop;
    UPROPERTY(EditDefaultsOnly, Category = "Tetris|Input") TObjectPtr<UInputAction> IA_HardDrop;
    UPROPERTY(EditDefaultsOnly, Category = "Tetris|Input") TObjectPtr<UInputAction> IA_Pause;

    UPROPERTY(EditDefaultsOnly, Category = "Tetris|UI")
    TSubclassOf<UTetrisHUDWidget> HUDWidgetClass;

    UPROPERTY(EditDefaultsOnly, Category = "Tetris|UI")
    TSubclassOf<UTetrisMenuWidget> MenuWidgetClass;

    UFUNCTION(BlueprintCallable, Category = "Tetris|Flow") void RequestStartOrRestart();
    UFUNCTION(BlueprintCallable, Category = "Tetris|Flow") void RequestResume();
    UFUNCTION(BlueprintCallable, Category = "Tetris|Flow") void RequestQuit();

protected:
    virtual void BeginPlay() override;
    virtual void SetupInputComponent() override;

private:
    UPROPERTY() TObjectPtr<ATetrisBoard> Board;
    UPROPERTY() TObjectPtr<UTetrisHUDWidget> HUDWidget;
    UPROPERTY() TObjectPtr<UTetrisMenuWidget> MenuWidget;

    void HandleMoveLeft();
    void HandleMoveRight();
    void HandleRotate();
    void HandleSoftDropStarted();
    void HandleSoftDropEnded();
    void HandleHardDrop();
    void HandleTogglePause();

    UFUNCTION()
    void HandleMatchStateChanged(ETetrisMatchState NewState);

    void ApplyGameInputMode();
    void ApplyMenuInputMode(bool bAllowGameKeysForUnpause);
};
```

```cpp
// Source/Tetris59/TetrisPlayerController.cpp
#include "TetrisPlayerController.h"
#include "EnhancedInputComponent.h"
#include "EnhancedInputSubsystems.h"
#include "Blueprint/WidgetBlueprintLibrary.h"
#include "Kismet/GameplayStatics.h"
#include "Kismet/KismetSystemLibrary.h"
#include "Camera/CameraActor.h"
#include "TetrisBoard.h"
#include "TetrisHUDWidget.h"
#include "TetrisMenuWidget.h"

void ATetrisPlayerController::BeginPlay()
{
    Super::BeginPlay();

    if (ULocalPlayer* LP = GetLocalPlayer())
    {
        if (auto* InputSub = LP->GetSubsystem<UEnhancedInputLocalPlayerSubsystem>())
        {
            if (TetrisMappingContext)
            {
                InputSub->AddMappingContext(TetrisMappingContext, 0);
            }
        }
    }

    TArray<AActor*> Cameras;
    UGameplayStatics::GetAllActorsWithTag(this, FName("TetrisCamera"), Cameras);
    if (Cameras.Num() > 0)
    {
        SetViewTarget(Cameras[0]);
    }

    Board = Cast<ATetrisBoard>(UGameplayStatics::GetActorOfClass(this, ATetrisBoard::StaticClass()));
    if (Board)
    {
        Board->OnStateChanged.AddDynamic(this, &ATetrisPlayerController::HandleMatchStateChanged);
    }

    if (HUDWidgetClass)
    {
        HUDWidget = CreateWidget<UTetrisHUDWidget>(this, HUDWidgetClass);
        if (HUDWidget)
        {
            HUDWidget->AddToViewport(0);
            HUDWidget->BindToBoard(Board);
        }
    }
    if (MenuWidgetClass)
    {
        MenuWidget = CreateWidget<UTetrisMenuWidget>(this, MenuWidgetClass);
        if (MenuWidget)
        {
            MenuWidget->AddToViewport(10);
            MenuWidget->InitializeMenu(this);
        }
    }

    HandleMatchStateChanged(ETetrisMatchState::Title);
}

void ATetrisPlayerController::SetupInputComponent()
{
    Super::SetupInputComponent();
    if (auto* EIC = Cast<UEnhancedInputComponent>(InputComponent))
    {
        if (IA_MoveLeft)  EIC->BindAction(IA_MoveLeft,  ETriggerEvent::Started,   this, &ATetrisPlayerController::HandleMoveLeft);
        if (IA_MoveRight) EIC->BindAction(IA_MoveRight, ETriggerEvent::Started,   this, &ATetrisPlayerController::HandleMoveRight);
        if (IA_Rotate)    EIC->BindAction(IA_Rotate,    ETriggerEvent::Started,   this, &ATetrisPlayerController::HandleRotate);
        // Soft drop: Started fires once on press, Completed/Canceled fire once on release.
        if (IA_SoftDrop)
        {
            EIC->BindAction(IA_SoftDrop, ETriggerEvent::Started,   this, &ATetrisPlayerController::HandleSoftDropStarted);
            EIC->BindAction(IA_SoftDrop, ETriggerEvent::Completed, this, &ATetrisPlayerController::HandleSoftDropEnded);
            EIC->BindAction(IA_SoftDrop, ETriggerEvent::Canceled,  this, &ATetrisPlayerController::HandleSoftDropEnded);
        }
        if (IA_HardDrop)  EIC->BindAction(IA_HardDrop,  ETriggerEvent::Started,   this, &ATetrisPlayerController::HandleHardDrop);
        if (IA_Pause)     EIC->BindAction(IA_Pause,     ETriggerEvent::Started,   this, &ATetrisPlayerController::HandleTogglePause);
    }
}

void ATetrisPlayerController::HandleMoveLeft()  { if (Board) Board->TryMoveHorizontal(-1); }
void ATetrisPlayerController::HandleMoveRight() { if (Board) Board->TryMoveHorizontal(1); }
void ATetrisPlayerController::HandleRotate()    { if (Board) Board->TryRotateClockwise(); }
void ATetrisPlayerController::HandleSoftDropStarted() { if (Board) Board->SetSoftDropping(true); }
void ATetrisPlayerController::HandleSoftDropEnded()   { if (Board) Board->SetSoftDropping(false); }
void ATetrisPlayerController::HandleHardDrop()  { if (Board) Board->HardDrop(); }

void ATetrisPlayerController::HandleTogglePause()
{
    if (!Board) return;
    if (Board->GetMatchState() == ETetrisMatchState::Playing)
    {
        Board->SetPausedState(true);
    }
    else if (Board->GetMatchState() == ETetrisMatchState::Paused)
    {
        Board->SetPausedState(false);
    }
}

void ATetrisPlayerController::RequestStartOrRestart() { if (Board) Board->StartNewGame(); }
void ATetrisPlayerController::RequestResume()         { if (Board) Board->SetPausedState(false); }
void ATetrisPlayerController::RequestQuit()           { UKismetSystemLibrary::QuitGame(this, this, EQuitPreference::Quit, false); }

void ATetrisPlayerController::HandleMatchStateChanged(ETetrisMatchState NewState)
{
    if (MenuWidget)
    {
        MenuWidget->RefreshForState(NewState, Board ? Board->GetScore() : 0);
    }

    if (NewState == ETetrisMatchState::Playing)
    {
        ApplyGameInputMode();
    }
    else
    {
        ApplyMenuInputMode(NewState == ETetrisMatchState::Paused);
    }
}

void ATetrisPlayerController::ApplyGameInputMode()
{
    UWidgetBlueprintLibrary::SetInputMode_GameOnly(this, true);
    UWidgetBlueprintLibrary::SetFocusToGameViewport();
    SetShowMouseCursor(false);
}

void ATetrisPlayerController::ApplyMenuInputMode(bool bAllowGameKeysForUnpause)
{
    if (bAllowGameKeysForUnpause)
    {
        UWidgetBlueprintLibrary::SetInputMode_GameAndUIEx(this, MenuWidget, EMouseLockMode::DoNotLock, false, true);
    }
    else
    {
        UWidgetBlueprintLibrary::SetInputMode_UIOnlyEx(this, MenuWidget, EMouseLockMode::DoNotLock, true);
    }
    SetShowMouseCursor(true);
}
```

> **Why not bind `IA_SoftDrop` to `ETriggerEvent::Triggered`?** Enhanced Input fires **Triggered once per frame** while a key is held. If each Triggered event called `SoftDropStep()`, the piece would fall at *FPS rows per second*: about 60 rows/s at 60 fps, about 240 rows/s at 240 Hz, and hundreds of rows in a fraction of a second with an uncapped frame rate. Binding **Started** (pressed) and **Completed / Canceled** (released) only flips `ATetrisBoard`'s `bSoftDropping` flag, and `ATetrisBoard::Tick()` then steps the piece down once every `SoftDropInterval` (0.04 s) of real time. The soft-drop speed is therefore identical at 30 fps, 60 fps, 240 Hz, or uncapped, and a quick tap still drops one row immediately.

## 5. Mastering Unreal's UMG GUI (Deep Dive)

If Unreal's UI system has felt confusing or fragile compared to HTML/CSS or Godot Control nodes, this section fixes the mental model for good. Once you understand **four core rules**, UMG becomes fast, predictable, and clean.

### 5.1 How UMG Actually Thinks (4 Rules That Unlock Everything)

1. **Three Widget Categories:**
   - **Leaf Widgets** draw actual content and have no children: [UTextBlock](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UTextBlock/), [UImage](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UImage/), [USpacer](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/USpacer/).
   - **Single-Child Wrappers** wrap exactly *one* child to add styling or size constraints: [UBorder](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UBorder/) (background card + inner padding), [USizeBox](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/USizeBox/) (fixed/min/max width & height), [UButton](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UButton/) (clickable wrapper, usually holding one `UTextBlock`).
   - **Multi-Child Panel Widgets** arrange *many* children: [UCanvasPanel](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UCanvasPanel/) (free 2D anchoring), [UVerticalBox](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UVerticalBox/) (top-to-bottom stack), [UHorizontalBox](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UHorizontalBox/) (left-to-right row), [UOverlay](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UOverlay/) (stacked layers), [UUniformGridPanel](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UUniformGridPanel/) (equal-sized grid cells).
2. **Slots Own Layout—Not the Widget:**
   In CSS, you put `margin` or `flex-grow` on the element itself. In UMG, **the parent panel creates a Slot** ([UCanvasPanelSlot](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UCanvasPanelSlot/), `UVerticalBoxSlot`, `UHorizontalBoxSlot`) when you drop a child inside it. That is why the **Slot** section at the top of the Details panel changes depending on what parent a widget sits inside!
3. **Anchors vs. Alignment vs. Position (Canvas Panel):**
   - **Anchors** = *which point on the screen* the widget pins to (e.g., `(1, 0)` = top-right corner, `(0.5, 0.5)` = dead center).
   - **Alignment** = *which pivot point on the widget itself* sits at that pin (`(0, 0)` = widget's top-left, `(0.5, 0.5)` = widget's center, `(1, 0)` = widget's top-right).
   - **Position** = pixel offset from the anchor.
   - **Golden Rule:** For a **Top-Right HUD card**, set Anchor `(1, 0)`, Alignment `(1, 0)`, Position `(-28, 28)`, and check **Size To Content**. For a **Centered Modal**, set Anchor `(0.5, 0.5)`, Alignment `(0.5, 0.5)`, Position `(0, 0)`, and check **Size To Content**.
4. **Auto vs. Fill & DPI Scaling:**
   - Inside a `UVerticalBox` or `UHorizontalBox`, **Auto** shrinks a child to its natural size, while **Fill** stretches it to share leftover space. Drop a [USpacer](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/USpacer/) set to **Fill** between a left label (`SCORE`) and a right number (`12,400`) to push them to opposite edges—exact equivalent of CSS `justify-content: space-between`!
   - UMG automatically scales your 1920×1080 Designer layout to 1440p, 4K, or 720p via **Project Settings → User Interface → DPI Scaling**—as long as you use proper **Anchors** instead of hard-coding top-left pixel coordinates.

### 5.2 Visual Widget Hierarchy: `WBP_TetrisHUD` & `WBP_TetrisMenu`

Build your two Widget Blueprints with this exact parent-child tree. Names in **cyan** are bound directly to C++ pointers via `UPROPERTY(meta = (BindWidget))`.

<figure class="figure">
<svg viewBox="0 0 880 410" width="100%" role="img" aria-label="UMG Widget Hierarchy Tree for WBP_TetrisHUD and WBP_TetrisMenu" style="display:block;border-radius:12px;background:#0f172a;border:1px solid #1e293b;">
  <rect x="18" y="18" width="424" height="374" rx="10" fill="#131c31" stroke="#2dd4bf" stroke-width="1.4"/>
  <text x="34" y="42" fill="#2dd4bf" font-family="JetBrains Mono, monospace" font-size="13.5" font-weight="700">WBP_TetrisHUD (Parent: UTetrisHUDWidget)</text>
  <text x="34" y="60" fill="#94a3b8" font-family="Inter, sans-serif" font-size="11.5">Always visible during play · ZOrder = 0 · HitTestInvisible</text>

  <g font-family="JetBrains Mono, monospace" font-size="12">
    <text x="34" y="88"  fill="#e2e8f0">▼ UCanvasPanel  (Root)</text>
    <text x="52" y="112" fill="#cbd5e1">└─ UBorder  <tspan fill="#94a3b8" font-family="Inter, sans-serif" font-size="11">(Anchor 1,0 · Align 1,0 · Pos -28, 28 · Pad 20,18)</tspan></text>
    <text x="72" y="136" fill="#cbd5e1">└─ USizeBox  <tspan fill="#94a3b8" font-family="Inter, sans-serif" font-size="11">(MinDesiredWidth = 230)</tspan></text>
    <text x="92" y="160" fill="#cbd5e1">└─ UVerticalBox</text>
    <text x="112" y="184" fill="#cbd5e1">├─ UHorizontalBox  <tspan fill="#94a3b8" font-family="Inter, sans-serif" font-size="11">(Score Row)</tspan></text>
    <text x="132" y="206" fill="#94a3b8">├─ UTextBlock "SCORE"  ·  USpacer (Fill)</text>
    <text x="132" y="226" fill="#38bdf8" font-weight="700">└─ UTextBlock  ScoreText  [BindWidget]</text>
    <text x="112" y="250" fill="#cbd5e1">├─ UHorizontalBox  →  <tspan fill="#38bdf8" font-weight="700">LevelText  [BindWidget]</tspan></text>
    <text x="112" y="274" fill="#cbd5e1">├─ UHorizontalBox  →  <tspan fill="#38bdf8" font-weight="700">LinesText  [BindWidget]</tspan></text>
    <text x="112" y="298" fill="#94a3b8">├─ USpacer  (Size 0 × 18)</text>
    <text x="112" y="320" fill="#94a3b8">├─ UTextBlock  "NEXT PIECE"</text>
    <text x="112" y="344" fill="#cbd5e1">├─ USizeBox (136×136) → <tspan fill="#38bdf8" font-weight="700">NextPieceGrid [BindWidget]</tspan></text>
    <text x="112" y="368" fill="#94a3b8">└─ UTextBlock  "←/→ Move · ↑ Rotate · Space Drop · Esc Pause"</text>
  </g>

  <rect x="458" y="18" width="404" height="374" rx="10" fill="#131c31" stroke="#f472b6" stroke-width="1.4"/>
  <text x="474" y="42" fill="#f472b6" font-family="JetBrains Mono, monospace" font-size="13.5" font-weight="700">WBP_TetrisMenu (Parent: UTetrisMenuWidget)</text>
  <text x="474" y="60" fill="#94a3b8" font-family="Inter, sans-serif" font-size="11.5">Collapsed while playing · ZOrder = 10 · Modal overlay</text>

  <g font-family="JetBrains Mono, monospace" font-size="12">
    <text x="474" y="88"  fill="#e2e8f0">▼ UCanvasPanel  (Root)</text>
    <text x="492" y="112" fill="#cbd5e1">├─ UBorder  <tspan fill="#94a3b8" font-family="Inter, sans-serif" font-size="11">(Full-screen stretch 0,0→1,1 · RGBA 0,0,0,0.65)</tspan></text>
    <text x="492" y="138" fill="#cbd5e1">└─ UBorder  <tspan fill="#94a3b8" font-family="Inter, sans-serif" font-size="11">(Anchor 0.5,0.5 · Align 0.5,0.5 · AutoSize)</tspan></text>
    <text x="512" y="162" fill="#cbd5e1">└─ USizeBox  <tspan fill="#94a3b8" font-family="Inter, sans-serif" font-size="11">(WidthOverride = 340)</tspan></text>
    <text x="532" y="186" fill="#cbd5e1">└─ UVerticalBox  <tspan fill="#94a3b8" font-family="Inter, sans-serif" font-size="11">(Pad 28,24)</tspan></text>
    <text x="552" y="212" fill="#38bdf8" font-weight="700">├─ UTextBlock  MenuTitleText  [BindWidget]</text>
    <text x="552" y="236" fill="#38bdf8" font-weight="700">├─ UTextBlock  FinalScoreText [BindWidget]</text>
    <text x="552" y="260" fill="#94a3b8">├─ USpacer  (Size 0 × 18)</text>
    <text x="552" y="286" fill="#38bdf8" font-weight="700">├─ UButton  PlayButton    [BindWidget]</text>
    <text x="552" y="312" fill="#38bdf8" font-weight="700">├─ UButton  ResumeButton  [BindWidget]</text>
    <text x="552" y="338" fill="#38bdf8" font-weight="700">├─ UButton  RestartButton [BindWidget]</text>
    <text x="552" y="364" fill="#38bdf8" font-weight="700">└─ UButton  QuitButton    [BindWidget]</text>
  </g>
</svg>
<figcaption>Exact UMG Designer widget hierarchy for both Widget Blueprints. Cyan widget names must match your C++ BindWidget property names character-for-character.</figcaption>
</figure>

### 5.3 Step-by-Step UMG Designer Walkthrough in Unreal Editor

Follow this exact sequence in the Unreal Engine 5.9 Editor—this is the **C++ Base + Blueprint Visuals** workflow used by almost every professional Unreal team:

1. **Compile your C++ widget classes first** (`UTetrisHUDWidget` and `UTetrisMenuWidget` from Section 5.4 below) so Unreal's reflection system knows about them.
2. In the Content Browser (`Content/Tetris/UI/`), right-click → **User Interface → Widget Blueprint**. When prompted for a Root/Parent class, click **All Classes**, search **`TetrisHUDWidget`**, and name the asset `WBP_TetrisHUD`. *(If you already created a plain Widget Blueprint, switch to **Graph** view in the top-right, click **Class Settings**, and change **Parent Class** to `TetrisHUDWidget`.)*
3. Switch to **Designer** view and assemble the tree from the diagram above:
   - Drag a **Canvas Panel** onto the root.
   - Drag a **Border** inside the Canvas Panel. In **Details → Slot (Canvas Panel Slot)**:
     - Click **Anchors** → pick the **Top-Right** preset (`Min 1,0 / Max 1,0`).
     - Set **Alignment** = `(1.0, 0.0)`, **Position X** = `-28`, **Position Y** = `28`, and check **Size To Content**.
     - Under **Appearance → Brush Color**, set a dark slate tint `(0.05, 0.07, 0.12, 0.88)` and **Content → Padding** = `(20, 18)`.
   - Drop a **Size Box** (`Min Desired Width = 230`) → **Vertical Box** inside the Border.
   - Add three **Horizontal Box** rows for Score, Level, and Lines. Inside each row: a static label `TextBlock`, a **Spacer** with Slot Size = **Fill**, and a value `TextBlock` named **exactly** `ScoreText`, `LevelText`, and `LinesText`.
   - Add a **Spacer** (`0 × 18`), a `"NEXT PIECE"` label, and a **Size Box** (`Width Override = 136`, `Height Override = 136`) containing a **Uniform Grid Panel** named **`NextPieceGrid`** with **Slot Padding = 2**.
4. **Verify the widget names:** Select each `BindWidget` widget (`ScoreText`, `LevelText`, `LinesText`, `NextPieceGrid`) and confirm its name at the top of the Details panel matches the C++ property exactly. `BindWidget` matches by **Widget Name** in the WidgetTree, so checking **Is Variable** is not required for the C++ binding. A widget bound to a C++ `BindWidget` property can be referenced in Blueprint graphs only when that C++ property is exposed to Blueprints, as `ScoreText` is in Section 6.3. Click **Compile**—if a name is misspelled, UMG immediately tells you which `BindWidget` property is missing!
5. Repeat for `WBP_TetrisMenu` (parent class `TetrisMenuWidget`): add the full-screen stretch `UBorder` backdrop (Anchors preset = **Full Screen**, all Offsets = `0`), then a centered modal `UBorder` (Anchors = **Center**, Alignment = `0.5, 0.5`, **Size To Content** = true), and name the texts and buttons `MenuTitleText`, `FinalScoreText`, `PlayButton`, `ResumeButton`, `RestartButton`, and `QuitButton`. Give each button a child `UTextBlock` with clear labels (*Play*, *Resume*, *Restart*, *Quit*).
6. **Give the menu buttons high-contrast colors.** A new `UButton` uses Unreal's default light-grey style, and a new `UTextBlock` uses white text, so the white labels are hard to read on the grey buttons. Restyle each of the four buttons:
   - Select `PlayButton` in the Hierarchy. In **Details → Appearance**, expand **Style**, then expand **Normal** and click its **Tint** color swatch. Set the color to a dark blue, for example `(R=0.10, G=0.22, B=0.46)`, and click **OK**.
   - In the same **Style** section, expand **Hovered** and set its **Tint** to a lighter blue, for example `(R=0.16, G=0.34, B=0.66)`, so the button visibly lights up under the mouse.
   - Expand **Pressed** and set its **Tint** to a darker blue, for example `(R=0.06, G=0.14, B=0.32)`.
   - Expand `PlayButton` in the Hierarchy, select its child `UTextBlock`, and check **Details → Appearance → Color and Opacity**. Leave it white `(1.0, 1.0, 1.0, 1.0)` so the label stands out clearly against the dark button.
   - Repeat these four color settings for `ResumeButton`, `RestartButton`, and `QuitButton`. To save time, you can select `PlayButton`, copy the **Style** values, and paste them onto the other buttons.
   - Click **Compile** and **Save**.

### 5.4 Complete C++ Widget Code (`UTetrisHUDWidget` & `UTetrisMenuWidget`)

#### `UTetrisHUDWidget` — Live Score + 4×4 Next Piece Preview Grid

Notice how `UPROPERTY(meta = (BindWidget))` automatically hooks up your Designer widgets—no fragile `GetWidgetFromName()` string lookups required!

```cpp
// Source/Tetris59/TetrisHUDWidget.h
#pragma once

#include "CoreMinimal.h"
#include "Blueprint/UserWidget.h"
#include "TetrisTypes.h"
#include "TetrisHUDWidget.generated.h"

class UTextBlock;
class UUniformGridPanel;
class UImage;
class ATetrisBoard;

UCLASS()
class TETRIS59_API UTetrisHUDWidget : public UUserWidget
{
    GENERATED_BODY()

public:
    UFUNCTION(BlueprintCallable, Category = "Tetris|UI")
    void BindToBoard(ATetrisBoard* InBoard);

protected:
    virtual void NativeConstruct() override;

    // These names MUST match the widget names in WBP_TetrisHUD!
    UPROPERTY(BlueprintReadOnly, meta = (BindWidget)) TObjectPtr<UTextBlock> ScoreText;
    UPROPERTY(meta = (BindWidget)) TObjectPtr<UTextBlock> LevelText;
    UPROPERTY(meta = (BindWidget)) TObjectPtr<UTextBlock> LinesText;
    UPROPERTY(meta = (BindWidget)) TObjectPtr<UUniformGridPanel> NextPieceGrid;

private:
    UPROPERTY() TArray<TObjectPtr<UImage>> PreviewCells; // 16 cells (4×4)

    void BuildPreviewGrid();

    UFUNCTION() void HandleScoreChanged(int32 NewScore, int32 NewLevel, int32 NewLines);
    UFUNCTION() void HandleNextPieceChanged(ETetrominoType NextPiece);
};
```

```cpp
// Source/Tetris59/TetrisHUDWidget.cpp
#include "TetrisHUDWidget.h"
#include "Blueprint/WidgetTree.h"
#include "Components/TextBlock.h"
#include "Components/UniformGridPanel.h"
#include "Components/UniformGridSlot.h"
#include "Components/Image.h"
#include "TetrisBoard.h"

void UTetrisHUDWidget::NativeConstruct()
{
    Super::NativeConstruct();
    BuildPreviewGrid();
    HandleScoreChanged(0, 1, 0);
    HandleNextPieceChanged(ETetrominoType::None);
}

void UTetrisHUDWidget::BindToBoard(ATetrisBoard* InBoard)
{
    if (!InBoard) return;

    InBoard->OnScoreChanged.AddDynamic(this, &UTetrisHUDWidget::HandleScoreChanged);
    InBoard->OnNextPieceChanged.AddDynamic(this, &UTetrisHUDWidget::HandleNextPieceChanged);

    HandleScoreChanged(InBoard->GetScore(), InBoard->GetTetrisLevel(), InBoard->GetLinesCleared());
    HandleNextPieceChanged(InBoard->GetNextPiece());
}

void UTetrisHUDWidget::BuildPreviewGrid()
{
    if (!NextPieceGrid || !WidgetTree) return;

    NextPieceGrid->ClearChildren();
    NextPieceGrid->SetSlotPadding(FMargin(2.f));
    PreviewCells.Reset();

    for (int32 Row = 0; Row < 4; ++Row)
    {
        for (int32 Col = 0; Col < 4; ++Col)
        {
            UImage* Cell = WidgetTree->ConstructWidget<UImage>(UImage::StaticClass());
            if (UUniformGridSlot* GridSlot = NextPieceGrid->AddChildToUniformGrid(Cell, Row, Col))
            {
                GridSlot->SetHorizontalAlignment(HAlign_Fill);
                GridSlot->SetVerticalAlignment(VAlign_Fill);
            }
            PreviewCells.Add(Cell);
        }
    }
}

void UTetrisHUDWidget::HandleScoreChanged(int32 NewScore, int32 NewLevel, int32 NewLines)
{
    if (ScoreText) ScoreText->SetText(FText::AsNumber(NewScore));
    if (LevelText) LevelText->SetText(FText::AsNumber(NewLevel));
    if (LinesText) LinesText->SetText(FText::AsNumber(NewLines));
}

void UTetrisHUDWidget::HandleNextPieceChanged(ETetrominoType NextPiece)
{
    if (PreviewCells.Num() != 16) return;

    const FLinearColor EmptyColor(0.08f, 0.11f, 0.18f, 0.75f);
    for (UImage* Cell : PreviewCells)
    {
        if (Cell) Cell->SetColorAndOpacity(EmptyColor);
    }

    if (NextPiece == ETetrominoType::None) return;

    FIntPoint Cells[4];
    TetrisShapes::GetCells(NextPiece, 0, Cells);
    const FLinearColor PieceColor = TetrisShapes::GetColor(NextPiece);

    for (int32 i = 0; i < 4; ++i)
    {
        const int32 Index = Cells[i].Y * 4 + Cells[i].X;
        if (PreviewCells.IsValidIndex(Index) && PreviewCells[Index])
        {
            PreviewCells[Index]->SetColorAndOpacity(PieceColor);
        }
    }
}
```

#### `UTetrisMenuWidget` — Title, Pause & Game Over Modal

```cpp
// Source/Tetris59/TetrisMenuWidget.h
#pragma once

#include "CoreMinimal.h"
#include "Blueprint/UserWidget.h"
#include "TetrisTypes.h"
#include "TetrisMenuWidget.generated.h"

class UTextBlock;
class UButton;
class ATetrisPlayerController;

UCLASS()
class TETRIS59_API UTetrisMenuWidget : public UUserWidget
{
    GENERATED_BODY()

public:
    void InitializeMenu(ATetrisPlayerController* InController);
    void RefreshForState(ETetrisMatchState State, int32 FinalScore);

protected:
    virtual void NativeConstruct() override;

    UPROPERTY(meta = (BindWidget)) TObjectPtr<UTextBlock> MenuTitleText;
    UPROPERTY(meta = (BindWidget)) TObjectPtr<UTextBlock> FinalScoreText;
    UPROPERTY(meta = (BindWidget)) TObjectPtr<UButton> PlayButton;
    UPROPERTY(meta = (BindWidget)) TObjectPtr<UButton> ResumeButton;
    UPROPERTY(meta = (BindWidget)) TObjectPtr<UButton> RestartButton;
    UPROPERTY(meta = (BindWidget)) TObjectPtr<UButton> QuitButton;

private:
    UPROPERTY() TObjectPtr<ATetrisPlayerController> Controller;

    UFUNCTION() void OnPlayClicked();
    UFUNCTION() void OnResumeClicked();
    UFUNCTION() void OnRestartClicked();
    UFUNCTION() void OnQuitClicked();
};
```

```cpp
// Source/Tetris59/TetrisMenuWidget.cpp
#include "TetrisMenuWidget.h"
#include "Components/TextBlock.h"
#include "Components/Button.h"
#include "TetrisPlayerController.h"

void UTetrisMenuWidget::NativeConstruct()
{
    Super::NativeConstruct();
    SetIsFocusable(true);

    if (PlayButton)    PlayButton->OnClicked.AddDynamic(this, &UTetrisMenuWidget::OnPlayClicked);
    if (ResumeButton)  ResumeButton->OnClicked.AddDynamic(this, &UTetrisMenuWidget::OnResumeClicked);
    if (RestartButton) RestartButton->OnClicked.AddDynamic(this, &UTetrisMenuWidget::OnRestartClicked);
    if (QuitButton)    QuitButton->OnClicked.AddDynamic(this, &UTetrisMenuWidget::OnQuitClicked);
}

void UTetrisMenuWidget::InitializeMenu(ATetrisPlayerController* InController)
{
    Controller = InController;
}

void UTetrisMenuWidget::RefreshForState(ETetrisMatchState State, int32 FinalScore)
{
    if (State == ETetrisMatchState::Playing)
    {
        SetVisibility(ESlateVisibility::Collapsed);
        return;
    }

    SetVisibility(ESlateVisibility::Visible);

    const bool bTitle    = (State == ETetrisMatchState::Title);
    const bool bPaused   = (State == ETetrisMatchState::Paused);
    const bool bGameOver = (State == ETetrisMatchState::GameOver);

    if (MenuTitleText)
    {
        MenuTitleText->SetText(
            bTitle  ? FText::FromString(TEXT("TETRIS 5.9")) :
            bPaused ? FText::FromString(TEXT("PAUSED")) :
                      FText::FromString(TEXT("GAME OVER")));
    }

    if (FinalScoreText)
    {
        FinalScoreText->SetVisibility(bGameOver ? ESlateVisibility::Visible : ESlateVisibility::Collapsed);
        FinalScoreText->SetText(FText::Format(
            NSLOCTEXT("Tetris", "FinalScoreFmt", "Final Score: {0}"),
            FText::AsNumber(FinalScore)));
    }

    if (PlayButton)    PlayButton->SetVisibility(bTitle ? ESlateVisibility::Visible : ESlateVisibility::Collapsed);
    if (ResumeButton)  ResumeButton->SetVisibility(bPaused ? ESlateVisibility::Visible : ESlateVisibility::Collapsed);
    if (RestartButton) RestartButton->SetVisibility((bPaused || bGameOver) ? ESlateVisibility::Visible : ESlateVisibility::Collapsed);
    if (QuitButton)    QuitButton->SetVisibility(ESlateVisibility::Visible);
}

void UTetrisMenuWidget::OnPlayClicked()    { if (Controller) Controller->RequestStartOrRestart(); }
void UTetrisMenuWidget::OnResumeClicked()  { if (Controller) Controller->RequestResume(); }
void UTetrisMenuWidget::OnRestartClicked() { if (Controller) Controller->RequestStartOrRestart(); }
void UTetrisMenuWidget::OnQuitClicked()    { if (Controller) Controller->RequestQuit(); }
```

### 5.5 UMG Input Mode & Focus Cheat Sheet

Most "my keys stopped working after clicking a button!" bugs in Unreal come from mixing up Input Modes and Focus. Bookmark this table:

| Game State | Input Mode Call ([UWidgetBlueprintLibrary](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UWidgetBlueprintLibrary/)) | Mouse Cursor | Why |
| --- | --- | --- | --- |
| **Title / Game Over** | `SetInputMode_UIOnlyEx(PC, MenuWidget, DoNotLock, true)` | `true` | Only menu buttons respond; accidental arrow/space presses cannot move pieces. |
| **Active Gameplay** | `SetInputMode_GameOnly(PC, true)` + `SetFocusToGameViewport()` | `false` | Clears focus off the clicked Play/Resume button so Arrow/WASD keys work on the very first frame! |
| **Pause Overlay** | `SetInputMode_GameAndUIEx(PC, MenuWidget, DoNotLock, false, true)` | `true` | Lets the player **either** click Resume with the mouse **or** press `Esc`/`P` via Enhanced Input to unpause. |

> **Pro Tip on `ESlateVisibility`:** Set `WBP_TetrisHUD`'s root Canvas Panel to **`SelfHitTestInvisible`** (or `HitTestInvisible` when it has no buttons) so it never intercepts mouse clicks, and use **`Collapsed`** (not `Hidden`) when hiding menus or unused buttons so Slate skips their layout pass completely.

## 6. Blueprint Equivalents & Visual Node Graphs

Because we marked `ATetrisBoard`'s gameplay functions as `BlueprintCallable` and its events as `BlueprintAssignable`, you can also wire up input or HUD updates directly in **Blueprints** (or use a hybrid workflow where C++ runs the grid logic and Blueprints handle polish like animations and sounds).

The graphs below are an alternative way to handle input and the HUD. `BP_TetrisPlayerController` inherits from `ATetrisPlayerController`, and that C++ class already binds the six input actions in `SetupInputComponent()` and creates its own HUD in `BeginPlay()`. If you add these graphs to the same Blueprint while its Class Defaults still assign the input actions and `WBP_TetrisHUD`, every key press is handled twice (a Left press moves the piece two columns) and two HUDs appear on screen. To follow this section, open `BP_TetrisPlayerController`, go to **Class Defaults**, and make these changes:

- Under **Tetris | Input**, clear **IA Move Left**, **IA Move Right**, **IA Rotate**, **IA Soft Drop**, **IA Hard Drop**, and **IA Pause**. Leave **Tetris Mapping Context** set to `IMC_Tetris`, so the keys still reach the Blueprint input events.
- Under **Tetris | UI**, clear **HUD Widget Class**. Leave **Menu Widget Class** set to `WBP_TetrisMenu`, so the title, pause, and game over menus keep working.

The C++ `Board` and `HUDWidget` members of `ATetrisPlayerController` are private, so Blueprint graphs cannot read them. The graphs use two new Blueprint variables instead:

1. In `BP_TetrisPlayerController`, open the **Event Graph** and, in the **My Blueprint** panel, click **+** next to **Variables**. Name the variable `BoardRef`, and in **Details** set its type to **Tetris Board** (Object Reference).
2. Add a second variable named `HUDWidgetRef` of type **WBP_TetrisHUD** (Object Reference). Do not name it `HUDWidget`: that name belongs to the private C++ member, and the Blueprint compiler reports *"Found a member variable with a conflicting name (HUDWidget)"* and uses the C++ member instead.

### 6.1 Creating & Binding `WBP_TetrisHUD` in Blueprints

The simplest way to give the Blueprint HUD the same behavior as the C++ HUD is to let the widget's own C++ code do the updating. `UTetrisHUDWidget::BindToBoard()` subscribes the HUD to the board's `OnScoreChanged` and `OnNextPieceChanged` events, so the score, level, lines, and Next Piece grid all update, including when a new game starts after a restart. It is marked `BlueprintCallable`, so the Player Controller graph can call it.

In the **Event Graph** of `BP_TetrisPlayerController`, find **Event BeginPlay**. A new child Blueprint already contains it, drawn faded until it is used. Build the chain from its output pin. The C++ `BeginPlay()` of `ATetrisPlayerController` still runs before this event, so the camera, the `IMC_Tetris` mapping context, and the menu are set up as before.

```blueprint
{
  "id": "tetris-bp-umg-hud",
  "graph": "Event Graph (BP_TetrisPlayerController)",
  "gapX": 58,
  "rowGap": 42,
  "title": "Event BeginPlay finds the TetrisBoard and stores it in BoardRef, creates WBP_TetrisHUD, stores it in HUDWidgetRef, adds it to the viewport, and calls Bind To Board with BoardRef",
  "caption": "Player Controller graph: Event BeginPlay -> Get Actor Of Class (TetrisBoard) -> Set BoardRef -> Create Widget (WBP_TetrisHUD) -> Set HUDWidgetRef -> Add to Viewport -> Bind To Board, with HUDWidgetRef as the Target and BoardRef as the In Board input.",
  "nodes": [
    {"id":"bp","type":"event","title":"Event BeginPlay","col":0,"row":0,"outputs":["exec"]},
    {"id":"gac","type":"function","title":"Get Actor Of Class","col":2,"row":0,"inputs":["exec","class:Actor Class=TetrisBoard"],"outputs":["exec","actor:Return Value"]},
    {"id":"setb","type":"set","title":"BoardRef","col":3,"row":0,"inputs":["exec","actor:BoardRef"],"outputs":["exec"]},
    {"id":"cw","type":"function","title":"Create WBP_TetrisHUD Widget","col":4,"row":0,"inputs":["exec","class:Class=WBP_TetrisHUD","object:Owning Player"],"outputs":["exec","object:Return Value"]},
    {"id":"getpc","type":"pure","title":"Get Player Controller","col":4,"row":1,"inputs":["int:Player Index=0"],"outputs":["object:Return Value"]},
    {"id":"sethud","type":"set","title":"HUDWidgetRef","col":5,"row":0,"inputs":["exec","object:HUDWidgetRef"],"outputs":["exec","object:Output_Get"]},
    {"id":"atv","type":"function","title":"Add to Viewport","col":6,"row":0,"inputs":["exec","object:Target","int:ZOrder=0"],"outputs":["exec"]},
    {"id":"bind","type":"function","title":"Bind To Board","subtitle":"Target is Tetris HUD Widget","col":7,"row":0,"inputs":["exec","object:Target","actor:In Board"],"outputs":["exec"]},
    {"id":"gethud","type":"get","title":"HUDWidgetRef","col":6,"row":2,"outputs":["object:HUDWidgetRef"]},
    {"id":"getb","type":"get","title":"BoardRef","col":7,"row":2,"outputs":["actor:BoardRef"]}
  ],
  "links": [
    "bp.then -> gac.exec",
    "gac.then -> setb.exec",
    "gac.returnvalue -> setb.boardref",
    "setb.then -> cw.exec",
    "getpc.returnvalue -> cw.owningplayer",
    "cw.then -> sethud.exec",
    "cw.returnvalue -> sethud.hudwidgetref",
    "sethud.then -> atv.exec",
    "sethud.outputget -> atv.target",
    "atv.then -> bind.exec",
    "gethud.hudwidgetref -> bind.target",
    "getb.boardref -> bind.inboard"
  ]
}
```

1. **Get Actor Of Class**: right-click an empty spot, search for `Get Actor Of Class`, and set **Actor Class** to `TetrisBoard`. Because the class pin says `TetrisBoard`, the **Return Value** pin is already a `TetrisBoard` reference, so connect it straight to **Set BoardRef**. No Cast node is needed.
2. **Create Widget**: drag from **Set BoardRef**'s output pin and choose **Create Widget**. Set **Class** to `WBP_TetrisHUD`. Connect **Get Player Controller** (Player Index `0`) to **Owning Player**.
3. Drag from the widget's **Return Value** and choose **Set HUDWidgetRef**. Drag from the setter's output pin and choose **Add to Viewport**, leaving **ZOrder** at `0`.
4. Drag from **Add to Viewport**'s output pin and choose **Bind To Board**. Connect a **Get HUDWidgetRef** node to its **Target** pin and a **Get BoardRef** node to its **In Board** pin.
5. Click **Compile** and **Save**.

### 6.2 Enhanced Input → Tetris Actions in Blueprints

Still in the **Event Graph** of `BP_TetrisPlayerController`, right-click and add the **EnhancedInputAction** events for all six actions. For each function call, connect a **Get BoardRef** node to the **Target** pin. `BoardRef` is filled in by the **Event BeginPlay** graph in Section 6.1, which runs before any key can be pressed, because `ATetrisBoard` is placed in `L_Tetris`.

```blueprint
{
  "id": "tetris-bp-input",
  "graph": "Event Graph (BP_TetrisPlayerController)",
  "gapX": 62,
  "rowGap": 34,
  "title": "Enhanced Input actions IA_MoveLeft, IA_MoveRight, IA_Rotate, and IA_HardDrop calling BlueprintCallable C++ methods on ATetrisBoard",
  "caption": "Move, rotate, and hard drop: each Started pin calls the matching BlueprintCallable function on BoardRef. IA_MoveLeft passes Delta Col -1 and IA_MoveRight passes Delta Col 1.",
  "nodes": [
    {"id":"ml","type":"event","title":"EnhancedInputAction IA_MoveLeft","col":0,"row":0,"outputs":["exec:Started"]},
    {"id":"getb1","type":"get","title":"BoardRef","col":0,"row":1,"outputs":["actor:BoardRef"]},
    {"id":"mr","type":"event","title":"EnhancedInputAction IA_MoveRight","col":0,"row":2,"outputs":["exec:Started"]},
    {"id":"getb4","type":"get","title":"BoardRef","col":0,"row":3,"outputs":["actor:BoardRef"]},
    {"id":"rot","type":"event","title":"EnhancedInputAction IA_Rotate","col":0,"row":4,"outputs":["exec:Started"]},
    {"id":"getb2","type":"get","title":"BoardRef","col":0,"row":5,"outputs":["actor:BoardRef"]},
    {"id":"hd","type":"event","title":"EnhancedInputAction IA_HardDrop","col":0,"row":6,"outputs":["exec:Started"]},
    {"id":"getb3","type":"get","title":"BoardRef","col":0,"row":7,"outputs":["actor:BoardRef"]},
    {"id":"callml","type":"function","title":"Try Move Horizontal","subtitle":"Target is Tetris Board","col":1,"row":0,"inputs":["exec","actor:Target","int:Delta Col=-1"],"outputs":["exec","bool:Return Value"]},
    {"id":"callmr","type":"function","title":"Try Move Horizontal","subtitle":"Target is Tetris Board","col":1,"row":2,"inputs":["exec","actor:Target","int:Delta Col=1"],"outputs":["exec","bool:Return Value"]},
    {"id":"callrot","type":"function","title":"Try Rotate Clockwise","subtitle":"Target is Tetris Board","col":1,"row":4,"inputs":["exec","actor:Target"],"outputs":["exec","bool:Return Value"]},
    {"id":"callhd","type":"function","title":"Hard Drop","subtitle":"Target is Tetris Board","col":1,"row":6,"inputs":["exec","actor:Target"],"outputs":["exec"]}
  ],
  "links": [
    "ml.started -> callml.exec",
    "getb1.boardref -> callml.target",
    "mr.started -> callmr.exec",
    "getb4.boardref -> callmr.target",
    "rot.started -> callrot.exec",
    "getb2.boardref -> callrot.target",
    "hd.started -> callhd.exec",
    "getb3.boardref -> callhd.target"
  ]
}
```

| Action | Event pin | Call on `BoardRef` | Setting |
| --- | --- | --- | --- |
| `IA_MoveLeft` | **Started** | **Try Move Horizontal** | **Delta Col** = `-1` |
| `IA_MoveRight` | **Started** | **Try Move Horizontal** | **Delta Col** = `1` |
| `IA_Rotate` | **Started** | **Try Rotate Clockwise** | none |
| `IA_HardDrop` | **Started** | **Hard Drop** | none |

**Soft drop.** `IA_SoftDrop` turns soft drop on while the key is held and off when it is released. Connect **Started** to **Set Soft Dropping** with **b Enabled** checked, and connect both **Completed** and **Canceled** to a second **Set Soft Dropping** with **b Enabled** unchecked. Do not use **Triggered**, which fires every frame (see the note at the end of Section 4).

```blueprint
{
  "id": "tetris-bp-input-softdrop",
  "graph": "Event Graph (BP_TetrisPlayerController)",
  "gapX": 62,
  "rowGap": 34,
  "title": "EnhancedInputAction IA_SoftDrop turns soft drop on from Started and off from Completed and Canceled",
  "caption": "Soft drop: Started calls Set Soft Dropping with b Enabled checked. Completed and Canceled both call a second Set Soft Dropping with b Enabled unchecked.",
  "nodes": [
    {"id":"sd","type":"event","title":"EnhancedInputAction IA_SoftDrop","col":0,"row":0,"outputs":["exec:Started","exec:Completed","exec:Canceled"]},
    {"id":"on","type":"function","title":"Set Soft Dropping","subtitle":"Target is Tetris Board","col":1,"row":0,"inputs":["exec","actor:Target","bool:b Enabled=true"],"outputs":["exec"]},
    {"id":"getb1","type":"get","title":"BoardRef","col":1,"row":1,"outputs":["actor:BoardRef"]},
    {"id":"off","type":"function","title":"Set Soft Dropping","subtitle":"Target is Tetris Board","col":1,"row":2,"inputs":["exec","actor:Target","bool:b Enabled=false"],"outputs":["exec"]},
    {"id":"getb2","type":"get","title":"BoardRef","col":1,"row":3,"outputs":["actor:BoardRef"]}
  ],
  "links": [
    "sd.started -> on.exec",
    "getb1.boardref -> on.target",
    "sd.completed -> off.exec",
    "sd.canceled -> off.exec",
    "getb2.boardref -> off.target"
  ]
}
```

**Pause.** `IA_Pause` toggles between playing and paused, just like `HandleTogglePause()` in C++. From **Started**, call **Get Match State** on `BoardRef` and connect its result to a **Switch on ETetrisMatchState** node. From the **Playing** pin, call **Set Paused State** with **b New Paused** checked. From the **Paused** pin, call **Set Paused State** with **b New Paused** unchecked. Leave the **Title** and **GameOver** pins unconnected, so the pause key does nothing on those screens.

```blueprint
{
  "id": "tetris-bp-input-pause",
  "graph": "Event Graph (BP_TetrisPlayerController)",
  "gapX": 62,
  "rowGap": 34,
  "title": "EnhancedInputAction IA_Pause switches on the board match state, pausing while Playing and resuming while Paused",
  "caption": "Pause toggle: Started runs Switch on ETetrisMatchState with Get Match State from BoardRef. Playing calls Set Paused State (true), Paused calls Set Paused State (false), and Title and GameOver do nothing.",
  "nodes": [
    {"id":"pz","type":"event","title":"EnhancedInputAction IA_Pause","col":0,"row":0,"outputs":["exec:Started"]},
    {"id":"sw","type":"flow","title":"Switch on ETetrisMatchState","col":1,"row":0,"inputs":["exec","enum:Selection"],"outputs":["exec:Title","exec:Playing","exec:Paused","exec:GameOver"]},
    {"id":"gms","type":"pure","title":"Get Match State","subtitle":"Target is Tetris Board","col":1,"row":2,"inputs":["actor:Target"],"outputs":["enum:Return Value"]},
    {"id":"getb0","type":"get","title":"BoardRef","col":0,"row":2,"outputs":["actor:BoardRef"]},
    {"id":"pause","type":"function","title":"Set Paused State","subtitle":"Target is Tetris Board","col":2,"row":1,"inputs":["exec","actor:Target","bool:b New Paused=true"],"outputs":["exec"]},
    {"id":"resume","type":"function","title":"Set Paused State","subtitle":"Target is Tetris Board","col":2,"row":3,"inputs":["exec","actor:Target","bool:b New Paused=false"],"outputs":["exec"]},
    {"id":"getb1","type":"get","title":"BoardRef","col":2,"row":2,"outputs":["actor:BoardRef"]},
    {"id":"getb2","type":"get","title":"BoardRef","col":2,"row":4,"outputs":["actor:BoardRef"]}
  ],
  "links": [
    "pz.started -> sw.exec",
    "getb0.boardref -> gms.target",
    "gms.returnvalue -> sw.selection",
    "sw.playing -> pause.exec",
    "sw.paused -> resume.exec",
    "getb1.boardref -> pause.target",
    "getb2.boardref -> resume.target"
  ]
}
```

Click **Compile** and **Save**, then press **Play** and click **Play** on the title screen. Left and Right move the piece one column, Up rotates, Space hard drops, holding Down soft drops at a steady speed, and **P** pauses and resumes. The HUD's score, level, lines, and Next Piece grid follow the board.

### 6.3 Example: Updating `ScoreText` from a Blueprint Event

The HUD in Section 6.1 already updates every value. This short example shows the other common pattern: listening to a board event in the Player Controller and forwarding it to a custom event inside the widget. It only changes `ScoreText`, and it writes the same value that `BindToBoard()` writes, so you can add it without changing how the game plays.

**The widget event.** Open `WBP_TetrisHUD`, switch to the **Graph** view, and add a custom event named `UpdateScoreText`. In **Details → Inputs**, add one Integer input named `New Score`, then build this graph:

```blueprint
{
  "id": "tetris-bp-umg-hud-widget",
  "graph": "Event Graph (WBP_TetrisHUD)",
  "gapX": 58,
  "rowGap": 42,
  "title": "WBP_TetrisHUD custom event Update Score Text converts New Score to text and sets ScoreText",
  "caption": "Widget graph inside WBP_TetrisHUD: the Update Score Text custom event converts New Score with To Text (Integer) and calls Set Text (Text), with the ScoreText variable wired into Set Text's Target.",
  "nodes": [
    {"id":"ev","type":"event","title":"Update Score Text","subtitle":"Custom Event","col":0,"row":0,"outputs":["exec","int:New Score"]},
    {"id":"totext","type":"pure","title":"To Text (Integer)","col":1,"row":1,"inputs":["int:Value"],"outputs":["text:Return Value"]},
    {"id":"getscore","type":"get","title":"ScoreText","col":2,"row":2,"outputs":["object:ScoreText"]},
    {"id":"settxt","type":"function","title":"Set Text (Text)","subtitle":"Target is Text","col":2,"row":0,"inputs":["exec","object:Target","text:In Text"],"outputs":["exec"]}
  ],
  "links": [
    "ev.then -> settxt.exec",
    "ev.newscore -> totext.value",
    "totext.returnvalue -> settxt.intext",
    "getscore.scoretext -> settxt.target"
  ]
}
```

Drag `ScoreText` from the **My Blueprint** panel into the graph to create its Get node. `ScoreText` appears there because its C++ declaration in `TetrisHUDWidget.h` includes `BlueprintReadOnly`:

```cpp
UPROPERTY(BlueprintReadOnly, meta = (BindWidget)) TObjectPtr<UTextBlock> ScoreText;
```

`BindWidget` by itself only connects the Designer widget to the C++ pointer; it does not expose that pointer to Blueprint graphs. `BlueprintReadOnly` makes `ScoreText` readable inside `WBP_TetrisHUD` and its child Widget Blueprints. Checking **Is Variable** on `ScoreText` in the Designer does not change this, because a widget bound to a C++ `BindWidget` property does not get a separate Blueprint variable. Click **Compile** and **Save**.

**The Player Controller event.** Back in `BP_TetrisPlayerController`, continue the chain from the **Bind To Board** node in Section 6.1: drag from its output pin, add **Bind Event to On Score Changed**, and connect a **Get BoardRef** node to its **Target**. Drag off the red **Event** pin and choose **Add Custom Event**, then name the new event `OnScoreUpdated`. Because `OnScoreChanged` has three parameters, the custom event gets three output pins: **New Score**, **New Level**, and **New Lines**. Connect **OnScoreUpdated** to **Update Score Text**, with a **Get HUDWidgetRef** node as its **Target** and **New Score** wired to the matching input.

```blueprint
{
  "id": "tetris-bp-score-event",
  "graph": "Event Graph (BP_TetrisPlayerController)",
  "gapX": 58,
  "rowGap": 42,
  "title": "Bind Event to OnScoreChanged after Bind To Board, with the OnScoreUpdated custom event calling Update Score Text on HUDWidgetRef",
  "caption": "Score event example: Bind To Board continues to Bind Event to OnScoreChanged, whose Target is BoardRef. The OnScoreUpdated custom event passes New Score to Update Score Text on HUDWidgetRef.",
  "nodes": [
    {"id":"prev","type":"function","title":"Bind To Board","subtitle":"Target is Tetris HUD Widget","col":0,"row":0,"inputs":["exec","object:Target","actor:In Board"],"outputs":["exec"]},
    {"id":"bind","type":"function","title":"Bind Event to OnScoreChanged","subtitle":"Target is Tetris Board","col":1,"row":0,"inputs":["exec","actor:Target","delegate:Event"],"outputs":["exec"]},
    {"id":"getb","type":"get","title":"BoardRef","col":0,"row":1,"outputs":["actor:BoardRef"]},
    {"id":"ev","type":"event","title":"OnScoreUpdated","subtitle":"Custom Event","col":2,"row":2,"outputs":["exec","delegate:Output Delegate","int:New Score","int:New Level","int:New Lines"]},
    {"id":"call","type":"function","title":"Update Score Text","subtitle":"Target is WBP Tetris HUD","col":3,"row":2,"inputs":["exec","object:Target","int:New Score"],"outputs":["exec"]},
    {"id":"gethud","type":"get","title":"HUDWidgetRef","col":3,"row":3,"outputs":["object:HUDWidgetRef"]}
  ],
  "links": [
    "prev.then -> bind.exec",
    "getb.boardref -> bind.target",
    "ev.outputdelegate -> bind.event",
    "ev.then -> call.exec",
    "ev.newscore -> call.newscore",
    "gethud.hudwidgetref -> call.target"
  ]
}
```

Place the `OnScoreUpdated` event below and to the right of the Bind node so the red delegate wire runs upward without crossing other nodes. Click **Compile** and **Save**.

## 7. PIE Testing, Common UMG Pitfalls & Next Steps

### Quick Play-In-Editor (PIE) Checklist

1. Create a Blueprint subclass `BP_TetrisPlayerController` (parent `ATetrisPlayerController`) and assign `IMC_Tetris`, all 6 `IA_*` assets, `WBP_TetrisHUD`, and `WBP_TetrisMenu` in **Class Defaults**.
2. Create `BP_TetrisGameMode` (parent `ATetrisGameMode`), set **Player Controller Class = `BP_TetrisPlayerController`**, and assign it under **World Settings → GameMode Override** in `L_Tetris`.
3. Place one `ATetrisBoard` at `(0, 0, 0)` and one tagged `ACameraActor` (`TetrisCamera`) at `(-2400, 450, 950)`.
4. Place one **Directional Light** (`KeyLight`) with Rotation Pitch `-40°`, Yaw `15°` and Intensity `5.0`—a Blank project's Empty level has no lighting, so without it the Lit blocks render black. (Alternatively, set `M_TetrisBlock`'s Shading Model to **Unlit**.) One directional light is enough.
5. Hit **Play (Alt+P)**: you should see the centered **TETRIS 5.9** Title overlay over the framed well. Click **Play** → cursor hides → arrows/WASD move and rotate pieces → clearing lines updates Score, Level, Lines, and the 4×4 Next Piece grid live! Hold **S / Down** to soft drop at a steady speed, and pause with **`P`**—in the editor, `Escape` stops PIE by default, though packaged builds handle `Escape` normally.

### Common UMG Pitfalls & Instant Fixes

| Symptom | Root Cause | Fix |
| --- | --- | --- |
| **Widget Blueprint fails to compile with `BindWidget` error** | A widget in the Designer is missing or its name has a typo. `BindWidget` matches by **Widget Name**; **Is Variable** is not required. | Match the exact C++ property name (`ScoreText`, `NextPieceGrid`, etc.). Tick **Is Variable** only if you also reference the widget in Blueprint graphs. |
| **Blocks render completely black in PIE** | A Blank project's Empty level has no lights, and `M_TetrisBlock` is Lit. | Add one **Directional Light** (`KeyLight`, Pitch `-40°`, Yaw `15°`, Intensity `5.0`), or set the material's Shading Model to **Unlit** and use **Emissive Color**. |
| **Holding S / Down drops far too fast (or faster at higher FPS)** | `IA_SoftDrop` is bound to `ETriggerEvent::Triggered`, which fires once per frame. | Bind `Started` to `SetSoftDropping(true)` and `Completed`/`Canceled` to `SetSoftDropping(false)`, and let `ATetrisBoard::Tick()` step every `SoftDropInterval`. |
| **Linker error `LNK2019` (MSVC) or `undefined reference` (Linux clang) on `UTextBlock` / `UButton`** | `"UMG"`, `"Slate"`, or `"SlateCore"` missing from `.Build.cs`. | Add all three to `PublicDependencyModuleNames` in `Tetris59.Build.cs` and regenerate project files. |
| **Arrow keys don't work after clicking Play/Resume** | Slate kept keyboard focus on the `UButton` you just clicked. | Call `UWidgetBlueprintLibrary::SetInputMode_GameOnly(this, true)` **and** `SetFocusToGameViewport()` right after closing the menu. |
| **HUD drifts off-screen on 1440p / 4K or narrow windows** | HUD Border is still pinned to the default Top-Left anchor `(0,0)`. | Set the Border's [UCanvasPanelSlot](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UCanvasPanelSlot/) **Anchors** to Top-Right `(1,0)` and **Alignment** to `(1,0)`. |
| **Next Piece preview tiles look stretched** | `UUniformGridPanel` is inside a Fill slot without a square container. | Wrap `NextPieceGrid` in a [USizeBox](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/USizeBox/) with equal `WidthOverride` and `HeightOverride` (e.g., `136 × 136`). |

### Ideas to Extend Your Tetris Game

- **Ghost Piece:** In `RebuildBlockInstances()`, compute the Hard Drop landing row and add 4 translucent instances (or a second `UInstancedStaticMeshComponent` with a wireframe/translucent material) so players can aim drops accurately.
- **Hold Piece (`C` / `Shift`):** Add a `HeldPiece` field on `ATetrisBoard`, broadcast `OnHoldPieceChanged`, and drop a second 4×4 [UUniformGridPanel](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UUniformGridPanel/) into `WBP_TetrisHUD`.
- **Line-Clear Audio:** Trigger a [UMetaSoundSource](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UMetaSoundSource/) via [UGameplayStatics](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UGameplayStatics/)::`PlaySound2D()` on line clears, pitching up slightly for 4-line Tetris clears.
- **Persistent High Scores:** Subclass [USaveGame](https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/USaveGame/) with an `int32 BestScore` property and save/load it using `UGameplayStatics::SaveGameToSlot()` when `OnStateChanged` fires `GameOver`.

### Related Guides

- [Guided Learning Paths & Progress Tracker](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/start/learning-paths/) — track your progress on the Tetris Tutorial
- [UMG & Slate UI Foundations](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/audio-ui/umg-slate/) — deeper dive into Slate brushes, DPI curves, and performance
- [Enhanced Input System](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/gameplay/enhanced-input/) — triggers, modifiers, chorded actions, and remapping
- [Packaging & Shipping Your Game](https://toddriggins.github.io/unreal-5-9-docs/dist/docs/build/packaging/) — export a standalone executable of your Tetris build
