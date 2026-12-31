# UPlayerMappableKeySettings — Unreal Engine 5.9 Class Reference

> Metadata that identifies a control the player is allowed to remap, including the name and category shown in a controls menu.

- **Module:** `EnhancedInput` (`PublicDependencyModuleNames.Add("EnhancedInput");`)
- **Include:** `#include "PlayerMappableKeySettings.h"`
- **Category:** Enhanced Input Values, Components & Remapping
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UPlayerMappableKeySettings/

## Overview

UPlayerMappableKeySettings describes a remappable control. It can be attached to an Input Action or to an individual action key mapping. Its unique Name identifies the mapping when player choices are saved, while DisplayName and DisplayCategory provide localized text for the settings screen. UEnhancedInputUserSettings uses these settings when managing custom key bindings.

**When to use:** Use this class to define which controls appear in a key-rebinding menu. Use UEnhancedInputUserSettings to apply and save the player's chosen keys.

## Key Properties

- `Name` (`FName`): Unique name under which this player mapping is saved.
- `DisplayName` (`FText`): Localized name shown to the player, such as "Jump".
- `DisplayCategory` (`FText`): Localized category used to group controls, such as "Movement" or "Combat".
- `Metadata` (`TObjectPtr<UObject>`): Optional related data, such as an icon or an ability asset.
- `SupportedKeyProfileIds` (`TArray<FString>`): Key profiles in which this mapping is added. If empty, the mapping is not filtered by profile.

## Core Functions

### GetMappingName

```cpp
virtual FName GetMappingName() const
```

Returns the stable Name of this player mapping.

**Blueprint node:** C++ only

**Gotcha:** Keep Name stable after release: it is the identifier saved with the player's controls. Changing localized DisplayName does not change this identifier.

```cpp
#include "InputAction.h"
#include "PlayerMappableKeySettings.h"

if (const UPlayerMappableKeySettings* Settings = JumpAction->GetPlayerMappableKeySettings())
{
    const FName SavedMappingName = Settings->GetMappingName();
    UE_LOG(LogTemp, Log, TEXT("Jump mapping: %s"), *SavedMappingName.ToString());
}
```

### MakeMappingName

```cpp
virtual FName MakeMappingName(const FEnhancedActionKeyMapping* OwningActionKeyMapping) const
```

Virtual function that produces a mapping name for an owning action key mapping. Custom subclasses can override it.

- `OwningActionKeyMapping`: The key mapping that owns these settings.

**Blueprint node:** C++ only

```cpp
// HeroKeySettings.h: custom settings for a project-specific controls menu.
UCLASS(EditInlineNew)
class UHeroKeySettings : public UPlayerMappableKeySettings
{
    GENERATED_BODY()

public:
    virtual FName MakeMappingName(const FEnhancedActionKeyMapping* OwningActionKeyMapping) const override
    {
        return Super::MakeMappingName(OwningActionKeyMapping);
    }
};
```

### GetKnownMappingNames

```cpp
static const TArray<FName>& GetKnownMappingNames()
```

Editor-only list of mapping names currently in use. It is mainly intended for the GetOptions metadata that gives an FName property a dropdown in the Details panel.

**Blueprint node:** C++ only (editor)

**Gotcha:** This function is compiled only WITH_EDITOR. Do not call it unconditionally from runtime game code.

```cpp
#if WITH_EDITOR
const TArray<FName>& KnownMappings = UPlayerMappableKeySettings::GetKnownMappingNames();
UE_LOG(LogTemp, Log, TEXT("%d remappable controls"), KnownMappings.Num());
#endif
```
