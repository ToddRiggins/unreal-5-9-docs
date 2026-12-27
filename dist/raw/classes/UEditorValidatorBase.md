# UEditorValidatorBase — Unreal Engine 5.9 Class Reference

> Base class for custom automated asset-validation rules that run on asset save, right-click Validate Assets, and CI commandlets.

- **Module:** `DataValidation` (`PublicDependencyModuleNames.Add("DataValidation");`)
- **Include:** `#include "EditorValidatorBase.h"`
- **Category:** Editor Subsystems, Asset Registry & Validation
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UEditorValidatorBase/

## Overview

UEditorValidatorBase (from the DataValidation plugin) lets studios enforce project quality rules automatically—such as verifying naming conventions, blocking unlit or oversized textures, checking that every Weapon DataAsset has an icon and valid GameplayTag, and catching broken references before artists commit assets.

**When to use:** Subclass UEditorValidatorBase (in C++ or Blueprint) whenever you want automated sanity checks on asset save or in nightly CI validation builds.

## Key Lifecycle Events

- `CanValidateAsset_Implementation(const FAssetData&, UObject*, FDataValidationContext&)`: Returns true if this validator should inspect the given asset.
- `ValidateLoadedAsset_Implementation(const FAssetData&, UObject*, FDataValidationContext&)`: Runs checks and calls AssetPasses / AssetFails / AssetWarning.

## Core Functions

### CanValidateAsset_Implementation

```cpp
virtual bool CanValidateAsset_Implementation(const FAssetData& InAssetData, UObject* InObject, FDataValidationContext& InContext) const
```

Filters which assets this validator inspects—return true only for the asset classes or folders you care about.

- `InAssetData`: Asset Registry metadata for the candidate asset.
- `InObject`: Loaded UObject being validated.
- `InContext`: Validation context collecting errors and warnings.

**Blueprint node:** Can Validate Asset

**Gotcha:** Keep CanValidateAsset fast and narrow (e.g., InObject && InObject->IsA<UWeaponDataAsset>()) so saving unrelated assets stays instant.

```cpp
bool UWeaponDataValidator::CanValidateAsset_Implementation(const FAssetData& InAssetData, UObject* InObject, FDataValidationContext& InContext) const
{
    return InObject && InObject->IsA<UWeaponDataAsset>();
}
```

### ValidateLoadedAsset_Implementation

```cpp
virtual EDataValidationResult ValidateLoadedAsset_Implementation(const FAssetData& InAssetData, UObject* InObject, FDataValidationContext& InContext)
```

Runs your project's validation checks on the asset and returns Valid, Invalid, or NotValidated.

- `InAssetData`: Asset metadata.
- `InObject`: Loaded asset to inspect.
- `InContext`: Context receiving error/warning messages.

**Blueprint node:** Validate Loaded Asset

**Gotcha:** Always return EDataValidationResult::Invalid when calling AssetFails(), and EDataValidationResult::Valid when calling AssetPasses().

```cpp
EDataValidationResult UWeaponDataValidator::ValidateLoadedAsset_Implementation(const FAssetData& InAssetData, UObject* InObject, FDataValidationContext& InContext)
{
    const UWeaponDataAsset* Weapon = CastChecked<UWeaponDataAsset>(InObject);
    if (!Weapon->WeaponTag.IsValid())
    {
        AssetFails(InObject, LOCTEXT("MissingTag", "WeaponDataAsset is missing a valid WeaponTag."));
        return EDataValidationResult::Invalid;
    }
    AssetPasses(InObject);
    return EDataValidationResult::Valid;
}
```

### AssetFails

```cpp
void AssetFails(const UObject* InAsset, const FText& InMessage)
```

Logs an actionable validation error for the asset into the Message Log and marks validation as failed.

- `InAsset`: Failing asset.
- `InMessage`: Clear human-readable message telling the artist how to fix the issue.

**Blueprint node:** Asset Fails

**Gotcha:** Write specific fix instructions in InMessage (what field is wrong and what value is expected) so artists can fix issues in seconds.

```cpp
AssetFails(InObject, LOCTEXT("TexTooLarge", "UI icon texture exceeds 512x512 max budget."));
```

### AssetWarning

```cpp
void AssetWarning(const UObject* InAsset, const FText& InMessage)
```

Logs a non-blocking warning in the Message Log without failing validation.

- `InAsset`: Asset emitting the warning.
- `InMessage`: Advisory warning message.

**Blueprint node:** Asset Warning

**Gotcha:** Use AssetWarning for performance advisories (like high LOD triangle counts) and AssetFails for true shipping blockers.

```cpp
AssetWarning(InObject, LOCTEXT("NoLODs", "StaticMesh has only 1 LOD; consider generating LODs for distance culling."));
```
