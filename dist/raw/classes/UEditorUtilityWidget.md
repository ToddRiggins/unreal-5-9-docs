# UEditorUtilityWidget — Unreal Engine 5.9 Class Reference

> Lets you build dockable Unreal Editor tool panels using familiar UMG Designer widgets, Blueprints, or C++ — no hand-coded Slate boilerplate required.

- **Module:** `Blutility` (`PublicDependencyModuleNames.Add("Blutility");`)
- **Include:** `#include "EditorUtilityWidget.h"`
- **Category:** Assets, Curves & Editor Utilities
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UEditorUtilityWidget/

## Overview

UEditorUtilityWidget brings UMG directly into the Unreal Editor UI. Build custom level-design palettes, batch asset renamers, PCG/Lighting validators, or screenshot capture panels by subclassing UEditorUtilityWidget in an Editor-only module (adding "Blutility" and "UMG" to your Editor module Build.cs).

**When to use:** Use UEditorUtilityWidget whenever your team needs an internal Unreal Editor tool panel with buttons, lists, and inputs that can be built in minutes instead of writing raw Slate.

## Key Properties

- `bAlwaysReregisterWithWindowsMenu` (`bool`): Keeps the tool accessible from the Editor Window menu.
- `bAutoRunDefaultAction` (`bool`): Automatically runs the widget's Run() event when opened.

## Key Lifecycle Events

- `Run()`: BlueprintImplementableEvent invoked when the Editor Utility Widget is launched.

## Core Functions

### Run

```cpp
void Run()
```

Entry-point event invoked when a user right-clicks the Editor Utility Widget asset and selects "Run Editor Utility Widget".

**Blueprint node:** Event Run

**Gotcha:** Keep UEditorUtilityWidget C++ subclasses inside an Editor-only module (Type: "Editor" in .uproject) so they never break packaged game builds!

```cpp
UCLASS()
class UMyLevelAuditWidget : public UEditorUtilityWidget
{
    GENERATED_BODY()
public:
    UFUNCTION(BlueprintCallable, Category="Audit")
    int32 FixUnassignedMaterials();
};
```

### GetTabDisplayName

```cpp
FText GetTabDisplayName() const
```

Returns the custom display title shown on the dockable Unreal Editor tab.

**Blueprint node:** Get Tab Display Name

**Gotcha:** Set TabDisplayName in Class Defaults so artists see a friendly title like "Mesh LOD Auditor" instead of "EUW_MeshAudit_C".

```cpp
UE_LOG(LogTemp, Log, TEXT("Opened tool tab: %s"), *GetTabDisplayName().ToString());
```

### SetTabDisplayName

```cpp
void SetTabDisplayName(const FText& InTabDisplayName)
```

Updates the Editor Utility Widget tab title dynamically.

- `InTabDisplayName`: Localized FText title for the editor tab.

**Blueprint node:** Set Tab Display Name

**Gotcha:** Changes apply cleanly when the tab is spawned or refreshed by UEditorUtilitySubsystem.

```cpp
if (UEditorUtilitySubsystem* EUSub = GEditor->GetEditorSubsystem<UEditorUtilitySubsystem>())
{
    EUSub->SpawnAndRegisterTab(MyUtilityWidgetBlueprint);
}
```

### NativeConstruct

```cpp
virtual void NativeConstruct() override
```

Standard UMG construct lifecycle hook where you bind editor buttons and populate tool lists.

**Blueprint node:** Event Construct

**Gotcha:** Because Editor Utility Widgets run inside the Editor (not PIE), use GEditor->GetEditorSubsystem<...>() instead of GetWorld()->GetSubsystem<...>() for asset/actor tools.

```cpp
if (UEditorAssetSubsystem* AssetSub = GEditor->GetEditorSubsystem<UEditorAssetSubsystem>())
{
    TArray<FString> Assets = AssetSub->ListAssets(TEXT("/Game/Characters"), /*bRecursive=*/true);
}
```
