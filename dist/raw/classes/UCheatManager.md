# UCheatManager — Unreal Engine 5.9 Class Reference

> Developer console command hub owned by APlayerController for god mode, noclip, spawning items, skipping levels, and QA testing shortcuts.

- **Module:** `Engine` (`PublicDependencyModuleNames.Add("Engine");`)
- **Include:** `#include "GameFramework/CheatManager.h"`
- **Category:** Player Settings, Input & Haptics
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UCheatManager/

## Overview

UCheatManager exposes Exec-flagged UFUNCTIONs directly to the in-game tilde console (~) without polluting your PlayerController or Character with debug code. Unreal automatically strips CheatManager from Shipping builds unless explicitly enabled, keeping production builds safe while supercharging QA and solo development.

**When to use:** Subclass UCheatManager and assign CheatClass on your APlayerController to add custom console cheats like GiveItem, SetHealth, UnlockAll, or SpawnBoss.

## Key Properties

- `DebugCameraControllerRef` (`TObjectPtr<ADebugCameraController>`): Active debug camera controller when ToggleDebugCamera is enabled.

## Key Lifecycle Events

- `InitCheatManager()`: Called when the CheatManager is created on the PlayerController.

## Core Functions

### God

```cpp
virtual void God()
```

Toggles invulnerability (bCanBeDamaged = false) on the controlled pawn for rapid combat and level testing.

**Blueprint node:** Console command: God

**Gotcha:** Built-in God() toggles AActor::bCanBeDamaged; if you use GAS, also check or grant a Cheat.GodMode tag in your damage execution.

```cpp
UCLASS()
class UMyCheatManager : public UCheatManager
{
    GENERATED_BODY()
public:
    UFUNCTION(Exec)
    void GiveGold(int32 Amount);

    UFUNCTION(Exec)
    void TeleportToBoss();
};
```

### Ghost

```cpp
virtual void Ghost()
```

Disables pawn collision and switches to flying mode (noclip) so you can inspect geometry and out-of-bounds triggers.

**Blueprint node:** Console command: Ghost (restore with Walk)

**Gotcha:** Call Walk to restore normal collision and gravity when finished.

```cpp
AMyPlayerController::AMyPlayerController()
{
    CheatClass = UMyCheatManager::StaticClass();
}
```

### Slomo

```cpp
virtual void Slomo(float NewTimeDilation)
```

Changes global world time dilation (e.g. Slomo 0.25 for quarter-speed animation inspection, Slomo 1 to reset).

- `NewTimeDilation`: Global time scale multiplier (e.g. 0.1 to 4.0).

**Blueprint node:** Console command: Slomo 0.25

**Gotcha:** Extreme values below 0.01 or above 10.0 are clamped by AWorldSettings.

```cpp
void UMyCheatManager::GiveGold(int32 Amount)
{
    if (AMyPlayerController* PC = Cast<AMyPlayerController>(GetOuterAPlayerController()))
    {
        PC->ServerDebugGiveGold(Amount);
    }
}
```

### GetOuterAPlayerController

```cpp
APlayerController* GetOuterAPlayerController() const
```

Returns the owning APlayerController from inside any custom Exec cheat method.

**Blueprint node:** Get Player Controller

**Gotcha:** In multiplayer PIE, CheatManager runs on the client that typed the command—route state-changing cheats through a Server RPC guarded by #if !UE_BUILD_SHIPPING.

```cpp
void UMyCheatManager::RefillHealth()
{
    if (APawn* Pawn = GetOuterAPlayerController()->GetPawn())
    {
        UE_LOG(LogTemp, Log, TEXT("Refilling health on %s"), *Pawn->GetName());
    }
}
```
