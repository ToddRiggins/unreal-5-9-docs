# UEnhancedInputLibrary — Unreal Engine 5.9 Class Reference

> Static helper functions for converting input values, inspecting remappable mappings, rebuilding controls, and flushing player input.

- **Module:** `EnhancedInput` (`PublicDependencyModuleNames.Add("EnhancedInput");`)
- **Include:** `#include "EnhancedInputLibrary.h"`
- **Category:** Enhanced Input Values, Components & Remapping
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UEnhancedInputLibrary/

## Overview

UEnhancedInputLibrary groups Enhanced Input utilities that do not belong to one player or component. Several of its functions power Blueprint nodes, including breaking and making input action values. C++ uses the same functions to list remappable controls and to request a mapping rebuild after changing a mapping context at runtime.

**When to use:** Use this library for standalone helper operations. Use UEnhancedInputLocalPlayerSubsystem to change one local player's active mapping contexts, and UEnhancedPlayerInput to read that player's current input.

## Core Functions

### GetPlayerMappableKeySettings

```cpp
static UPlayerMappableKeySettings* GetPlayerMappableKeySettings(const FEnhancedActionKeyMapping& ActionKeyMapping)
```

Returns the remapping settings owned by the key mapping or by its referenced Input Action, according to the mapping's setting behavior.

- `ActionKeyMapping (const FEnhancedActionKeyMapping&)`: Mapping to inspect.

**Blueprint node:** Get Player Mappable Key Settings

**Gotcha:** The result can be null for controls that the player cannot remap.

```cpp
#include "EnhancedInputLibrary.h"
#include "InputMappingContext.h"
#include "PlayerMappableKeySettings.h"

for (const FEnhancedActionKeyMapping& Mapping : DefaultMappingContext->GetMappings())
{
    if (UPlayerMappableKeySettings* Settings = UEnhancedInputLibrary::GetPlayerMappableKeySettings(Mapping))
    {
        AddControlsMenuRow(Settings->Name, Settings->DisplayName, Settings->DisplayCategory);
    }
}
```

### GetMappingName

```cpp
static FName GetMappingName(const FEnhancedActionKeyMapping& ActionKeyMapping)
```

Returns the player-mappable name of a key mapping.

**Blueprint node:** Get Mapping Name

```cpp
const FName MappingName = UEnhancedInputLibrary::GetMappingName(Mapping);
if (!MappingName.IsNone())
{
    UE_LOG(LogTemp, Log, TEXT("Remappable control: %s"), *MappingName.ToString());
}
```

### IsActionKeyMappingPlayerMappable

```cpp
static bool IsActionKeyMappingPlayerMappable(const FEnhancedActionKeyMapping& ActionKeyMapping)
```

Returns true if the mapping has player-mappable key settings or is marked as player mappable.

**Blueprint node:** Is Player Mappable

```cpp
const bool bCanRebind = UEnhancedInputLibrary::IsActionKeyMappingPlayerMappable(Mapping);
SetRebindButtonEnabled(bCanRebind);
```

### RequestRebuildControlMappingsUsingContext

```cpp
static void RequestRebuildControlMappingsUsingContext(const UInputMappingContext* Context, bool bForceImmediately = false)
```

Flags every Enhanced Input subsystem using the given context to reapply its control mappings.

- `Context (const UInputMappingContext*)`: Context whose users need rebuilding.
- `bForceImmediately (bool)`: If true, rebuild now instead of at the end of the frame.

**Blueprint node:** Request Rebuild Control Mappings Using Context

**Gotcha:** By default the rebuild happens at the end of the frame. Pass true for bForceImmediately to rebuild synchronously so the changes are available in the same frame.

```cpp
// DefaultMappingContext was edited at runtime.
UEnhancedInputLibrary::RequestRebuildControlMappingsUsingContext(DefaultMappingContext);
```

### BreakInputActionValue

```cpp
static void BreakInputActionValue(FInputActionValue InActionValue, double& X, double& Y, double& Z, EInputActionValueType& Type)
```

Splits an input value into X, Y, and Z components and its type. Axes unused by that type are zero.

**Blueprint node:** Break Input Action Value

```cpp
double X = 0.0, Y = 0.0, Z = 0.0;
EInputActionValueType Type;
UEnhancedInputLibrary::BreakInputActionValue(Value, X, Y, Z, Type);
UE_LOG(LogTemp, Log, TEXT("Drone input: %.2f %.2f %.2f"), X, Y, Z);
```

### MakeInputActionValueOfType

```cpp
static FInputActionValue MakeInputActionValueOfType(double X, double Y, double Z, const EInputActionValueType ValueType)
```

Builds an input action value of a specified type, ignoring unused axes.

**Blueprint node:** Make Input Action Value

**Gotcha:** Epic notes that this function is intended for input modifiers that transform an existing value.

```cpp
const FInputActionValue AutoRun =
    UEnhancedInputLibrary::MakeInputActionValueOfType(1.0, 0.0, 0.0, EInputActionValueType::Axis1D);
```

### FlushPlayerInput

```cpp
static void FlushPlayerInput(APlayerController* PlayerController)
```

Flushes the pressed keys of a player controller.

- `PlayerController (APlayerController*)`: Controller whose pressed keys should be cleared.

**Blueprint node:** Flush Player Input

```cpp
// After a cutscene is skipped with a held button:
UEnhancedInputLibrary::FlushPlayerInput(PC);
```
