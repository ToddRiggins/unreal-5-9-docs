# UEditorValidatorSubsystem — Unreal Engine 5.9 Class Reference

> Editor subsystem that registers all UEditorValidatorBase rules and runs batch asset validation across assets, changelists, or folders.

- **Module:** `DataValidation` (`PublicDependencyModuleNames.Add("DataValidation");`)
- **Include:** `#include "EditorValidatorSubsystem.h"`
- **Category:** Editor Subsystems, Asset Registry & Validation
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UEditorValidatorSubsystem/

## Overview

UEditorValidatorSubsystem orchestrates Unreal's Data Validation pipeline. It automatically discovers all enabled UEditorValidatorBase subclasses (both C++ and Blueprint), hooks into asset save events, and lets custom editor tools or CI scripts validate arbitrary lists of FAssetData programmatically.

**When to use:** Use UEditorValidatorSubsystem to trigger automated validation from custom editor toolbars, pre-submit hooks, or batch validation scripts.

## Key Lifecycle Events

- `ValidateAssetsWithSettings(const TArray<FAssetData>&, ...)`: Runs all registered validators across a batch of assets and reports counts.

## Core Functions

### ValidateAssetsWithSettings

```cpp
int32 ValidateAssetsWithSettings(const TArray<FAssetData>& AssetDataList, const FValidateAssetsSettings& InSettings, FValidateAssetsResults& OutResults) const
```

Runs every registered validator over a list of assets and populates pass, fail, and warning totals.

- `AssetDataList`: Assets to validate.
- `InSettings`: Settings controlling message-log display and validation use case.
- `OutResults`: Receives NumChecked, NumValid, NumInvalid, and NumWarnings.

**Blueprint node:** Validate Assets with Settings

**Gotcha:** Set InSettings.bShowIfNoFailures = false in automated tools so designers only see the Message Log pop up when something actually fails.

```cpp
if (UEditorValidatorSubsystem* ValSub = GEditor->GetEditorSubsystem<UEditorValidatorSubsystem>())
{
    FValidateAssetsSettings Settings;
    Settings.bShowIfNoFailures = false;
    FValidateAssetsResults Results;
    ValSub->ValidateAssetsWithSettings(WeaponAssetList, Settings, Results);
    UE_LOG(LogTemp, Log, TEXT("Validated %d assets (%d failed)"), Results.NumChecked, Results.NumInvalid);
}
```

### IsObjectValidWithContext

```cpp
virtual EDataValidationResult IsObjectValidWithContext(UObject* InObject, FDataValidationContext& InContext) const
```

Validates a single already-loaded UObject against all applicable validators and collects messages in InContext.

- `InObject`: Loaded UObject to validate.
- `InContext`: Context object collecting issues.

**Blueprint node:** Is Object Valid

**Gotcha:** Check InContext.GetNumErrors() after calling IsObjectValidWithContext to inspect detailed error messages in custom UI.

```cpp
FDataValidationContext Context;
const EDataValidationResult Res = ValSub->IsObjectValidWithContext(MyAsset, Context);
if (Res == EDataValidationResult::Invalid)
{
    UE_LOG(LogTemp, Error, TEXT("Asset failed with %d errors"), Context.GetNumErrors());
}
```

### AddValidator

```cpp
void AddValidator(UEditorValidatorBase* InValidator)
```

Programmatically registers a runtime-created validator instance with the subsystem.

- `InValidator`: Validator instance to register.

**Blueprint node:** Add Validator

**Gotcha:** Standard C++ and Blueprint subclasses of UEditorValidatorBase are discovered automatically—use AddValidator only for dynamically configured validators.

```cpp
if (UEditorValidatorSubsystem* ValSub = GEditor->GetEditorSubsystem<UEditorValidatorSubsystem>())
{
    ValSub->AddValidator(NewObject<UMyCustomValidator>(ValSub));
}
```

### ValidateChangelist

```cpp
virtual EDataValidationResult ValidateChangelist(UDataValidationChangelist* InChangelist, const FValidateAssetsSettings& InSettings, FValidateAssetsResults& OutResults) const
```

Validates all modified and added assets inside a source-control changelist before submission.

- `InChangelist`: Source-control changelist wrapper.
- `InSettings`: Validation settings.
- `OutResults`: Summary counts of checked and failing assets.

**Blueprint node:** Validate Changelist

**Gotcha:** Ideal for pre-submit Perforce or Git validation gates so broken assets never reach main.

```cpp
FValidateAssetsSettings Settings;
FValidateAssetsResults Results;
ValSub->ValidateChangelist(PendingChangelist, Settings, Results);
```
