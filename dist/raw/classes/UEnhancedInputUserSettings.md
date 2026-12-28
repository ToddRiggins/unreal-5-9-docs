# UEnhancedInputUserSettings — Unreal Engine 5.9 Class Reference

> Stores a player's remappable Enhanced Input key profiles and saves them between sessions.

- **Module:** `EnhancedInput` (`PublicDependencyModuleNames.Add("EnhancedInput");`)
- **Include:** `#include "UserSettings/EnhancedInputUserSettings.h"`
- **Category:** Learning Path Essentials
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UEnhancedInputUserSettings/

## Overview

UEnhancedInputUserSettings holds player key profiles for mappings marked as player-mappable. Games register mapping contexts with it, let the player change keys, and save the result. It derives from USaveGame, so the remaps persist.

**When to use:** Use it for a controls menu that rebinds keys, switches key profiles, or restores default bindings.

## Core Functions

### RegisterInputMappingContext

```cpp
bool RegisterInputMappingContext(const UInputMappingContext* IMC)
```

Registers a mapping context so its player-mappable keys appear in user settings.

- `IMC`: Mapping context to register.

**Blueprint node:** Register Input Mapping Context

**Gotcha:** Only mappings configured as player-mappable can be rebound.

```cpp
if (UEnhancedInputUserSettings* Settings = InputSubsystem->GetUserSettings())
{
    Settings->RegisterInputMappingContext(GameplayMappingContext);
}
```

### GetActiveKeyProfile

```cpp
UEnhancedPlayerMappableKeyProfile* GetActiveKeyProfile()
```

Returns the key profile the player currently has active.

**Blueprint node:** Get Active Key Profile

**Gotcha:** Check for null before reading mappings from the profile.

```cpp
if (UEnhancedPlayerMappableKeyProfile* Profile = Settings->GetActiveKeyProfile())
{
    UE_LOG(LogTemp, Log, TEXT("Active key profile loaded"));
}
```

### MapPlayerKey

```cpp
void MapPlayerKey(const FMapPlayerKeyArgs& InArgs, FGameplayTagContainer& FailureReason)
```

Changes the key assigned to a player mapping in the current profile.

- `InArgs`: Mapping name, slot, and new key.
- `FailureReason`: Receives failure tags if the remap is rejected.

**Blueprint node:** Map Player Key

**Gotcha:** Inspect FailureReason. A remap can fail because of a conflict or an invalid mapping name.

```cpp
FMapPlayerKeyArgs Args;
Args.MappingName = TEXT("Jump");
Args.NewKey = EKeys::SpaceBar;
FGameplayTagContainer Failure;
Settings->MapPlayerKey(Args, Failure);
```

### AsyncSaveSettings

```cpp
void AsyncSaveSettings()
```

Saves the user input settings asynchronously.

**Blueprint node:** Async Save Settings

**Gotcha:** Call this after the player confirms changes, not on every key hover.

```cpp
Settings->AsyncSaveSettings();
```
