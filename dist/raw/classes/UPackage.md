# UPackage — Unreal Engine 5.9 Class Reference

> The top-level container representing a .uasset/.umap file on disk, or a compiled C++ module package such as /Script/MyGame.

- **Module:** `CoreUObject` (`PublicDependencyModuleNames.Add("CoreUObject");`)
- **Include:** `#include "UObject/Package.h"`
- **Category:** Reflection, Compilation & Blueprint Interop
- **Canonical URL:** https://toddriggins.github.io/unreal-5-9-docs/dist/api/classes/UPackage/

## Overview

Every UObject in Unreal lives inside a UPackage. Content assets live in packages like /Game/Blueprints/BP_Hero (backed by a .uasset file on disk, or a cooked entry inside a .pak/.ucas container). Compiled C++ classes live in memory-only script packages named /Script/<ModuleName> (for example, /Script/Engine or /Script/MyGame). Understanding UPackage clarifies how Unreal resolves asset paths, Core Redirects, and cooked content.

**When to use:** Use UPackage when inspecting where an asset or class lives, creating transient runtime objects (GetTransientPackage()), or writing editor scripts that mark and save modified assets.

## Core Functions

### GetPathName

```cpp
FString GetPathName(const UObject* StopOuter = nullptr) const
```

Returns the canonical package path, such as /Game/Characters/BP_Hero or /Script/MyGame.

- `StopOuter (const UObject*)`: Optional outer to stop traversal at (default nullptr).

**Blueprint node:** N/A (C++ reflection)

**Gotcha:** C++ classes live in /Script/<ModuleName>, whereas Blueprint classes live in /Game/... (or /PluginName/...).

```cpp
const FString PkgPath = Actor->GetClass()->GetPackage()->GetPathName();
const bool bIsNativeModule = PkgPath.StartsWith(TEXT("/Script/"));
UE_LOG(LogTemp, Log, TEXT("%s lives in %s"), *Actor->GetClass()->GetName(), *PkgPath);
```

### IsDirty

```cpp
bool IsDirty() const
```

Returns true if the package has unsaved modifications in the editor.

**Blueprint node:** N/A (Editor C++)

**Gotcha:** Only meaningful in editor workflows; cooked runtime packages are immutable.

```cpp
if (UPackage* Pkg = Asset->GetOutermost(); Pkg && Pkg->IsDirty())
{
    UE_LOG(LogTemp, Log, TEXT("Unsaved changes in %s"), *Pkg->GetPathName());
}
```

### MarkPackageDirty

```cpp
bool MarkPackageDirty() const
```

Flags the package as modified so Unreal Editor prompts to save it (showing the asterisk badge on the asset).

**Blueprint node:** N/A (Editor C++)

**Gotcha:** Always call Modify() on the asset before changing properties and MarkPackageDirty() afterward in editor utilities.

```cpp
WeaponData->Modify();
WeaponData->BaseDamage = 45.f;
WeaponData->MarkPackageDirty();
```

### ContainsMap

```cpp
bool ContainsMap() const
```

Returns true if this package holds a UWorld level (.umap) rather than a regular .uasset.

**Blueprint node:** N/A (C++ reflection)

**Gotcha:** World Partition levels also store external actor packages under __ExternalActors__.

```cpp
if (UPackage* Pkg = LoadedObj->GetOutermost())
{
    UE_LOG(LogTemp, Log, TEXT("%s is map: %d"), *Pkg->GetPathName(), Pkg->ContainsMap());
}
```
