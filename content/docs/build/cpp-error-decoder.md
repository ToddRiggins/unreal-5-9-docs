---
title: "UE 5.9 Unreal C++, UHT, Linker & Crash Error Decoder"
navTitle: "C++ Error Decoder"
description: "Interactive UE 5.9 decoder for the most common Unreal Header Tool (UHT), UBT/Linker (LNK2019/LNK2001), C++ compiler, runtime crash, and UMG/Blueprint errors with root causes and copyable fixes."
section: build
order: 10
level: Intermediate
tags: [cpp, uht, ubt, linker, lnk2019, errors, crashes, debugging, umg, build, reference]
updated: "2026-12-29"
badge: "Interactive"
official:
  - title: "Unreal Header Tool (UHT) in Unreal Engine 5.9"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-header-tool-for-unreal-engine?application_version=5.9"
  - title: "Unreal Build Tool (UBT) in Unreal Engine 5.9"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-build-tool-in-unreal-engine?application_version=5.9"
  - title: "Logging in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/logging-in-unreal-engine?application_version=5.9"
---

Paste an MSVC or Linux clang error code (`LNK2019`, `undefined reference`, `C2027`, `C4458`, `-Wshadow`, `file not found`), a compiler phrase (`Unrecognized type`, `IsInGameThread`, `BindWidget`, `REINST_`), or a symptom (`60 seconds`, `0x00000000`, `not clickable`) to decode **36 of the most common Unreal Engine 5.9 C++, UHT, Linker, Runtime, and UMG errors** across Windows (MSVC) and Linux (Epic clang v26)—complete with root cause and copyable C++ / `Build.cs` fixes.

<div class="interactive-tool err-decoder" data-err-decoder>
  <div class="tool-toolbar">
    <div class="tool-search-wrap">
      <input type="search" class="tool-search" data-err-search placeholder="Paste error code or symptom (e.g. LNK2019, generated.h, C2027, IsInGameThread, BindWidget, 60s)…" aria-label="Search Unreal C++ errors and crashes" autocomplete="off">
    </div>
    <div class="tool-count" data-err-count aria-live="polite">Showing <strong>36</strong> of 36 errors</div>
  </div>
  <div class="cvar-pills" role="group" aria-label="Filter by build or runtime stage">
      <button type="button" class="cvar-pill active" data-err-stage="All" aria-pressed="true">All <span class="cvar-pill-count">36</span></button>
      <button type="button" class="cvar-pill" data-err-stage="UHT (Header Tool)" aria-pressed="false">UHT (Header Tool) <span class="cvar-pill-count">8</span></button>
      <button type="button" class="cvar-pill" data-err-stage="UBT &amp; Linker" aria-pressed="false">UBT &amp; Linker <span class="cvar-pill-count">7</span></button>
      <button type="button" class="cvar-pill" data-err-stage="C++ Compile" aria-pressed="false">C++ Compile <span class="cvar-pill-count">7</span></button>
      <button type="button" class="cvar-pill" data-err-stage="Runtime &amp; Crashes" aria-pressed="false">Runtime &amp; Crashes <span class="cvar-pill-count">8</span></button>
      <button type="button" class="cvar-pill" data-err-stage="UMG &amp; Blueprints" aria-pressed="false">UMG &amp; Blueprints <span class="cvar-pill-count">6</span></button>
  </div>
  <div class="err-list" data-err-list>
<article class="err-card" data-stage="UHT (Header Tool)" data-search="uht · unrecognized type uht (header tool) unrecognized type 'u...' — type must be a uclass, ustruct, uenum, or global delegate error : unrecognized type 'uwidgetcomponent' - type must be a uclass, ustruct, uenum, or global delegate unreal header tool parsed a uproperty or ufunction signature that references a type it cannot resolve, either because the type is not forward-declared/included, has a typo, or lacks the u/a/f/e prefix expected by uht. forward-declare pointer types (class uwidgetcomponent;) above your uclass, or #include the defining header for value types (ustruct/uenum) and ensure the owning module is listed in build.cs. // in myactor.h (before uclass): class uwidgetcomponent; // forward declaration for pointer uproperty uclass() class mygame_api amyactor : public aactor { generated_body() protected: uproperty(visibleanywhere) tobjectptr&lt;uwidgetcomponent&gt; healthbarwidget; };">
<div class="err-card-head">
<span class="ts-num">#01</span>
<code class="err-code">UHT · Unrecognized type</code>
<span class="err-stage-badge err-stage-uht">UHT (Header Tool)</span>
<button type="button" class="cvar-copy-btn" data-copy-text="// In MyActor.h (before UCLASS):&#10;class UWidgetComponent; // forward declaration for pointer UPROPERTY&#10;&#10;UCLASS()&#10;class MYGAME_API AMyActor : public AActor&#10;{&#10;    GENERATED_BODY()&#10;protected:&#10;    UPROPERTY(VisibleAnywhere)&#10;    TObjectPtr&lt;UWidgetComponent&gt; HealthBarWidget;&#10;};" aria-label="Copy fix for Unrecognized type 'U...' — type must be a UCLASS, USTRUCT, UENUM, or global delegate">Copy fix</button>
</div>
<div class="err-title">Unrecognized type 'U...' — type must be a UCLASS, USTRUCT, UENUM, or global delegate</div>
<div class="err-msg"><code>error : Unrecognized type 'UWidgetComponent' - type must be a UCLASS, USTRUCT, UENUM, or global delegate</code></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Why it happens</dt><dd>Unreal Header Tool parsed a UPROPERTY or UFUNCTION signature that references a type it cannot resolve, either because the type is not forward-declared/included, has a typo, or lacks the U/A/F/E prefix expected by UHT.</dd></div>
<div class="ts-row ts-fix"><dt>Exact fix</dt><dd>Forward-declare pointer types (class UWidgetComponent;) above your UCLASS, or #include the defining header for value types (USTRUCT/UENUM) and ensure the owning module is listed in Build.cs.</dd></div>
</dl>
<pre class="err-fix-code"><code>// In MyActor.h (before UCLASS):&#10;class UWidgetComponent; // forward declaration for pointer UPROPERTY&#10;&#10;UCLASS()&#10;class MYGAME_API AMyActor : public AActor&#10;{&#10;    GENERATED_BODY()&#10;protected:&#10;    UPROPERTY(VisibleAnywhere)&#10;    TObjectPtr&lt;UWidgetComponent&gt; HealthBarWidget;&#10;};</code></pre>
<div class="err-card-foot"><a class="ts-guide-link" href="../../cpp/reflection-and-macros/index.html">Reflection, Macros &amp; UHT →</a></div>
</article>
<article class="err-card" data-stage="UHT (Header Tool)" data-search="uht · generated.h uht (header tool) missing '#include &quot;*.generated.h&quot;' or .generated.h is not the last include error : expected myactor.generated.h to be the last header included uht requires every header containing a uclass, ustruct, uenum, or uinterface to include its matching filename.generated.h as the very last #include directive at the top of the file. move #include &quot;myactor.generated.h&quot; below all other #include lines in the header, and verify the filename matches the header name with exact casing. #pragma once #include &quot;coreminimal.h&quot; #include &quot;gameframework/actor.h&quot; #include &quot;myactor.generated.h&quot; // must be the final #include">
<div class="err-card-head">
<span class="ts-num">#02</span>
<code class="err-code">UHT · generated.h</code>
<span class="err-stage-badge err-stage-uht">UHT (Header Tool)</span>
<button type="button" class="cvar-copy-btn" data-copy-text="#pragma once&#10;&#10;#include &quot;CoreMinimal.h&quot;&#10;#include &quot;GameFramework/Actor.h&quot;&#10;#include &quot;MyActor.generated.h&quot; // MUST be the final #include" aria-label="Copy fix for Missing '#include &quot;*.generated.h&quot;' or .generated.h is not the last include">Copy fix</button>
</div>
<div class="err-title">Missing '#include &quot;*.generated.h&quot;' or .generated.h is not the last include</div>
<div class="err-msg"><code>error : Expected MyActor.generated.h to be the last header included</code></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Why it happens</dt><dd>UHT requires every header containing a UCLASS, USTRUCT, UENUM, or UINTERFACE to include its matching FileName.generated.h as the very last #include directive at the top of the file.</dd></div>
<div class="ts-row ts-fix"><dt>Exact fix</dt><dd>Move #include &quot;MyActor.generated.h&quot; below all other #include lines in the header, and verify the filename matches the header name with exact casing.</dd></div>
</dl>
<pre class="err-fix-code"><code>#pragma once&#10;&#10;#include "CoreMinimal.h"&#10;#include "GameFramework/Actor.h"&#10;#include "MyActor.generated.h" // MUST be the final #include</code></pre>
<div class="err-card-foot"><a class="ts-guide-link" href="../../build/how-cpp-and-blueprints-compile/index.html">How C++ &amp; Blueprints Compile →</a></div>
</article>
<article class="err-card" data-stage="UHT (Header Tool)" data-search="uht · uproperty pointer uht (header tool) cannot declare a uproperty pointer to a non-uobject or unsupported type error : inappropriate '*' on variable of type 'fvector', cannot have an exposed pointer to this type uproperty pointers are only supported for uobject-derived classes (via tobjectptr&lt;t&gt; or t*). raw pointers to ustructs, primitives, or non-uobject c++ classes cannot be reflected by uht. store ustructs and primitives by value (fvector, fmystruct), use tobjectptr&lt;umyobject&gt; for uobjects, or remove uproperty() and use tsharedptr&lt;fmycpptype&gt; for pure c++ heap types. // good: ustruct by value, uobject via tobjectptr uproperty(editanywhere, blueprintreadwrite) fvector targetlocation = fvector::zerovector; uproperty(visibleanywhere) tobjectptr&lt;ustaticmeshcomponent&gt; meshcomp; // pure c++ heap type (no uproperty): tsharedptr&lt;fmynativedata&gt; nativecache;">
<div class="err-card-head">
<span class="ts-num">#03</span>
<code class="err-code">UHT · UPROPERTY pointer</code>
<span class="err-stage-badge err-stage-uht">UHT (Header Tool)</span>
<button type="button" class="cvar-copy-btn" data-copy-text="// Good: USTRUCT by value, UObject via TObjectPtr&#10;UPROPERTY(EditAnywhere, BlueprintReadWrite)&#10;FVector TargetLocation = FVector::ZeroVector;&#10;&#10;UPROPERTY(VisibleAnywhere)&#10;TObjectPtr&lt;UStaticMeshComponent&gt; MeshComp;&#10;&#10;// Pure C++ heap type (no UPROPERTY):&#10;TSharedPtr&lt;FMyNativeData&gt; NativeCache;" aria-label="Copy fix for Cannot declare a UPROPERTY pointer to a non-UObject or unsupported type">Copy fix</button>
</div>
<div class="err-title">Cannot declare a UPROPERTY pointer to a non-UObject or unsupported type</div>
<div class="err-msg"><code>error : Inappropriate '*' on variable of type 'FVector', cannot have an exposed pointer to this type</code></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Why it happens</dt><dd>UPROPERTY pointers are only supported for UObject-derived classes (via TObjectPtr&lt;T&gt; or T*). Raw pointers to USTRUCTs, primitives, or non-UObject C++ classes cannot be reflected by UHT.</dd></div>
<div class="ts-row ts-fix"><dt>Exact fix</dt><dd>Store USTRUCTs and primitives by value (FVector, FMyStruct), use TObjectPtr&lt;UMyObject&gt; for UObjects, or remove UPROPERTY() and use TSharedPtr&lt;FMyCppType&gt; for pure C++ heap types.</dd></div>
</dl>
<pre class="err-fix-code"><code>// Good: USTRUCT by value, UObject via TObjectPtr&#10;UPROPERTY(EditAnywhere, BlueprintReadWrite)&#10;FVector TargetLocation = FVector::ZeroVector;&#10;&#10;UPROPERTY(VisibleAnywhere)&#10;TObjectPtr&lt;UStaticMeshComponent&gt; MeshComp;&#10;&#10;// Pure C++ heap type (no UPROPERTY):&#10;TSharedPtr&lt;FMyNativeData&gt; NativeCache;</code></pre>
<div class="err-card-foot"><a class="ts-guide-link" href="../../cpp/garbage-collection-crash-prevention/index.html">Garbage Collection &amp; Smart Pointers →</a></div>
</article>
<article class="err-card" data-stage="UHT (Header Tool)" data-search="uht · base collision uht (header tool) function already exists in base class (e.g. aactor::getlevel() or uobject::getname()) error : 'getlevel': function already exists in base class 'aactor' uht forbids declaring a ufunction with the same name as an existing ufunction in any ancestor class—even if the c++ parameter list differs—because blueprint reflection does not support function overloading. rename your ufunction to a domain-specific name (e.g., getplayerlevel() or getcharacterlevel()) or override the base virtual function properly if that was intended. // avoid colliding with aactor::getlevel(): ufunction(blueprintpure, category = &quot;progression&quot;) int32 getcharacterlevel() const { return characterlevel; }">
<div class="err-card-head">
<span class="ts-num">#04</span>
<code class="err-code">UHT · Base collision</code>
<span class="err-stage-badge err-stage-uht">UHT (Header Tool)</span>
<button type="button" class="cvar-copy-btn" data-copy-text="// Avoid colliding with AActor::GetLevel():&#10;UFUNCTION(BlueprintPure, Category = &quot;Progression&quot;)&#10;int32 GetCharacterLevel() const { return CharacterLevel; }" aria-label="Copy fix for Function already exists in base class (e.g. AActor::GetLevel() or UObject::GetName())">Copy fix</button>
</div>
<div class="err-title">Function already exists in base class (e.g. AActor::GetLevel() or UObject::GetName())</div>
<div class="err-msg"><code>error : 'GetLevel': Function already exists in base class 'AActor'</code></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Why it happens</dt><dd>UHT forbids declaring a UFUNCTION with the same name as an existing UFUNCTION in any ancestor class—even if the C++ parameter list differs—because Blueprint reflection does not support function overloading.</dd></div>
<div class="ts-row ts-fix"><dt>Exact fix</dt><dd>Rename your UFUNCTION to a domain-specific name (e.g., GetPlayerLevel() or GetCharacterLevel()) or override the base virtual function properly if that was intended.</dd></div>
</dl>
<pre class="err-fix-code"><code>// Avoid colliding with AActor::GetLevel():&#10;UFUNCTION(BlueprintPure, Category = "Progression")&#10;int32 GetCharacterLevel() const { return CharacterLevel; }</code></pre>
<div class="err-card-foot"><a class="ts-guide-link" href="../../cpp/reflection-and-macros/index.html">Reflection, Macros &amp; UHT →</a></div>
</article>
<article class="err-card" data-stage="UHT (Header Tool)" data-search="uht · _implementation uht (header tool) blueprintnativeevent or server/client rpc missing '_implementation' definition error lnk2001 / uht: unresolved external symbol oninteract_implementation uht auto-generates the thunk body for blueprintnativeevent and server/client/netmulticast rpcs, which calls functionname_implementation(...) in your .cpp file. writing functionname(...) directly causes a duplicate-definition or unresolved-symbol error. keep the ufunction declaration clean in the header, and define classname::functionname_implementation(...) (plus _validate if using withvalidation) in the .cpp file. // in .h: ufunction(blueprintnativeevent, blueprintcallable, category = &quot;interaction&quot;) void oninteract(aactor* instigatoractor); // in .cpp: void amydoor::oninteract_implementation(aactor* instigatoractor) { opendoor(); }">
<div class="err-card-head">
<span class="ts-num">#05</span>
<code class="err-code">UHT · _Implementation</code>
<span class="err-stage-badge err-stage-uht">UHT (Header Tool)</span>
<button type="button" class="cvar-copy-btn" data-copy-text="// In .h:&#10;UFUNCTION(BlueprintNativeEvent, BlueprintCallable, Category = &quot;Interaction&quot;)&#10;void OnInteract(AActor* InstigatorActor);&#10;&#10;// In .cpp:&#10;void AMyDoor::OnInteract_Implementation(AActor* InstigatorActor)&#10;{&#10;    OpenDoor();&#10;}" aria-label="Copy fix for BlueprintNativeEvent or Server/Client RPC missing '_Implementation' definition">Copy fix</button>
</div>
<div class="err-title">BlueprintNativeEvent or Server/Client RPC missing '_Implementation' definition</div>
<div class="err-msg"><code>error LNK2001 / UHT: unresolved external symbol OnInteract_Implementation</code></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Why it happens</dt><dd>UHT auto-generates the thunk body for BlueprintNativeEvent and Server/Client/NetMulticast RPCs, which calls FunctionName_Implementation(...) in your .cpp file. Writing FunctionName(...) directly causes a duplicate-definition or unresolved-symbol error.</dd></div>
<div class="ts-row ts-fix"><dt>Exact fix</dt><dd>Keep the UFUNCTION declaration clean in the header, and define ClassName::FunctionName_Implementation(...) (plus _Validate if using WithValidation) in the .cpp file.</dd></div>
</dl>
<pre class="err-fix-code"><code>// In .h:&#10;UFUNCTION(BlueprintNativeEvent, BlueprintCallable, Category = "Interaction")&#10;void OnInteract(AActor* InstigatorActor);&#10;&#10;// In .cpp:&#10;void AMyDoor::OnInteract_Implementation(AActor* InstigatorActor)&#10;{&#10;    OpenDoor();&#10;}</code></pre>
<div class="err-card-foot"><a class="ts-guide-link" href="../../reference/specifier-finder/index.html">Specifier Finder →</a></div>
</article>
<article class="err-card" data-stage="UHT (Header Tool)" data-search="uht · uinterface pair uht (header tool) uinterface missing matching 'u...' reflection class and 'i...' c++ interface pair error : uinterface 'umyinteractable' must have a matching 'imyinteractable' class unreal interfaces require two classes with matching names: an empty uclass-like reflection wrapper prefixed with 'u' (uinterface + generated_body) and the actual c++ interface prefixed with 'i' (generated_body). declare both umyinterface (inheriting from uinterface) and imyinterface in the same header, and call blueprintnativeevent methods through imyinterface::execute_myfunc(obj, ...). uinterface(minimalapi, blueprintable) class uinteractable : public uinterface { generated_body() }; class mygame_api iinteractable { generated_body() public: ufunction(blueprintnativeevent, blueprintcallable, category = &quot;interaction&quot;) void interact(aactor* instigatoractor); };">
<div class="err-card-head">
<span class="ts-num">#06</span>
<code class="err-code">UHT · UINTERFACE pair</code>
<span class="err-stage-badge err-stage-uht">UHT (Header Tool)</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UINTERFACE(MinimalAPI, Blueprintable)&#10;class UInteractable : public UInterface&#10;{&#10;    GENERATED_BODY()&#10;};&#10;&#10;class MYGAME_API IInteractable&#10;{&#10;    GENERATED_BODY()&#10;public:&#10;    UFUNCTION(BlueprintNativeEvent, BlueprintCallable, Category = &quot;Interaction&quot;)&#10;    void Interact(AActor* InstigatorActor);&#10;};" aria-label="Copy fix for UINTERFACE missing matching 'U...' reflection class and 'I...' C++ interface pair">Copy fix</button>
</div>
<div class="err-title">UINTERFACE missing matching 'U...' reflection class and 'I...' C++ interface pair</div>
<div class="err-msg"><code>error : UInterface 'UMyInteractable' must have a matching 'IMyInteractable' class</code></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Why it happens</dt><dd>Unreal interfaces require TWO classes with matching names: an empty UCLASS-like reflection wrapper prefixed with 'U' (UINTERFACE + GENERATED_BODY) and the actual C++ interface prefixed with 'I' (GENERATED_BODY).</dd></div>
<div class="ts-row ts-fix"><dt>Exact fix</dt><dd>Declare both UMyInterface (inheriting from UInterface) and IMyInterface in the same header, and call BlueprintNativeEvent methods through IMyInterface::Execute_MyFunc(Obj, ...).</dd></div>
</dl>
<pre class="err-fix-code"><code>UINTERFACE(MinimalAPI, Blueprintable)&#10;class UInteractable : public UInterface&#10;{&#10;    GENERATED_BODY()&#10;};&#10;&#10;class MYGAME_API IInteractable&#10;{&#10;    GENERATED_BODY()&#10;public:&#10;    UFUNCTION(BlueprintNativeEvent, BlueprintCallable, Category = "Interaction")&#10;    void Interact(AActor* InstigatorActor);&#10;};</code></pre>
<div class="err-card-foot"><a class="ts-guide-link" href="../../cpp/delegates-interfaces/index.html">Delegates &amp; Interfaces →</a></div>
</article>
<article class="err-card" data-stage="UHT (Header Tool)" data-search="uht · missing generated_body uht (header tool) missing generated_body() or uclass / ustruct / uenum macro error : expected a generated_body() at the start of class 'amyactor' every uclass, ustruct, and uinterface must place generated_body() as the first line inside its class/struct body so uht can inject reflection metadata, constructors, and super typedefs. add generated_body() right after the opening brace of your uclass/ustruct, and make sure there is no trailing semicolon on uclass() or uproperty() macros. uclass() // no semicolon here! class mygame_api amyactor : public aactor { generated_body() public: amyactor(); };">
<div class="err-card-head">
<span class="ts-num">#07</span>
<code class="err-code">UHT · Missing GENERATED_BODY</code>
<span class="err-stage-badge err-stage-uht">UHT (Header Tool)</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UCLASS() // NO semicolon here!&#10;class MYGAME_API AMyActor : public AActor&#10;{&#10;    GENERATED_BODY()&#10;public:&#10;    AMyActor();&#10;};" aria-label="Copy fix for Missing GENERATED_BODY() or UCLASS / USTRUCT / UENUM macro">Copy fix</button>
</div>
<div class="err-title">Missing GENERATED_BODY() or UCLASS / USTRUCT / UENUM macro</div>
<div class="err-msg"><code>error : Expected a GENERATED_BODY() at the start of class 'AMyActor'</code></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Why it happens</dt><dd>Every UCLASS, USTRUCT, and UINTERFACE must place GENERATED_BODY() as the first line inside its class/struct body so UHT can inject reflection metadata, constructors, and Super typedefs.</dd></div>
<div class="ts-row ts-fix"><dt>Exact fix</dt><dd>Add GENERATED_BODY() right after the opening brace of your UCLASS/USTRUCT, and make sure there is no trailing semicolon on UCLASS() or UPROPERTY() macros.</dd></div>
</dl>
<pre class="err-fix-code"><code>UCLASS() // NO semicolon here!&#10;class MYGAME_API AMyActor : public AActor&#10;{&#10;    GENERATED_BODY()&#10;public:&#10;    AMyActor();&#10;};</code></pre>
<div class="err-card-foot"><a class="ts-guide-link" href="../../cpp/reflection-and-macros/index.html">Reflection, Macros &amp; UHT →</a></div>
</article>
<article class="err-card" data-stage="UHT (Header Tool)" data-search="uht · unsupported bp type uht (header tool) cannot expose nested tarray&lt;tarray&lt;...&gt;&gt; or unsupported integer type (uint32/int8) to blueprint error : nested containers are not supported / type 'uint32' is not supported by blueprint unreal's blueprint reflection vm supports bool, uint8, int32, int64, float, double, fstring, fname, ftext, ustruct, uenum(uint8), and single-level tarray/tset/tmap—not nested containers or uint32/int16. wrap the inner tarray inside a ustruct(blueprinttype) for 2d arrays, and use int32 or uint8 instead of uint32/int16 for blueprint-exposed properties. ustruct(blueprinttype) struct fgridrow { generated_body() uproperty(editanywhere, blueprintreadwrite) tarray&lt;int32&gt; cells; }; uproperty(editanywhere, blueprintreadwrite) tarray&lt;fgridrow&gt; gridrows; // 2d array via wrapper struct">
<div class="err-card-head">
<span class="ts-num">#08</span>
<code class="err-code">UHT · Unsupported BP type</code>
<span class="err-stage-badge err-stage-uht">UHT (Header Tool)</span>
<button type="button" class="cvar-copy-btn" data-copy-text="USTRUCT(BlueprintType)&#10;struct FGridRow&#10;{&#10;    GENERATED_BODY()&#10;    UPROPERTY(EditAnywhere, BlueprintReadWrite)&#10;    TArray&lt;int32&gt; Cells;&#10;};&#10;&#10;UPROPERTY(EditAnywhere, BlueprintReadWrite)&#10;TArray&lt;FGridRow&gt; GridRows; // 2D array via wrapper struct" aria-label="Copy fix for Cannot expose nested TArray&lt;TArray&lt;...&gt;&gt; or unsupported integer type (uint32/int8) to Blueprint">Copy fix</button>
</div>
<div class="err-title">Cannot expose nested TArray&lt;TArray&lt;...&gt;&gt; or unsupported integer type (uint32/int8) to Blueprint</div>
<div class="err-msg"><code>error : Nested containers are not supported / Type 'uint32' is not supported by blueprint</code></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Why it happens</dt><dd>Unreal's Blueprint reflection VM supports bool, uint8, int32, int64, float, double, FString, FName, FText, USTRUCT, UENUM(uint8), and single-level TArray/TSet/TMap—NOT nested containers or uint32/int16.</dd></div>
<div class="ts-row ts-fix"><dt>Exact fix</dt><dd>Wrap the inner TArray inside a USTRUCT(BlueprintType) for 2D arrays, and use int32 or uint8 instead of uint32/int16 for Blueprint-exposed properties.</dd></div>
</dl>
<pre class="err-fix-code"><code>USTRUCT(BlueprintType)&#10;struct FGridRow&#10;{&#10;    GENERATED_BODY()&#10;    UPROPERTY(EditAnywhere, BlueprintReadWrite)&#10;    TArray&lt;int32&gt; Cells;&#10;};&#10;&#10;UPROPERTY(EditAnywhere, BlueprintReadWrite)&#10;TArray&lt;FGridRow&gt; GridRows; // 2D array via wrapper struct</code></pre>
<div class="err-card-foot"><a class="ts-guide-link" href="../../cpp/strings-containers-memory/index.html">Strings, Containers &amp; Memory →</a></div>
</article>
<article class="err-card" data-stage="UBT &amp; Linker" data-search="lnk2019 undefined reference undefined symbol linux clang · missing module ubt &amp; linker lnk2019: unresolved external symbol — missing module in build.cs error lnk2019: unresolved external symbol &quot;__declspec(dllimport) public: static class uclass * __cdecl uuserwidget::staticclass(void)&quot; you included a header from another unreal module (such as umg, enhancedinput, niagara, aimodule, gameplaytags, slate, or proceduralmeshcomponent), so c++ compiled, but the linker cannot find its compiled symbols because the module is missing from yourproject.build.cs. add the owning module name to publicdependencymodulenames or privatedependencymodulenames in source/yourproject/yourproject.build.cs, then regenerate project files and rebuild. // in source/mygame/mygame.build.cs: publicdependencymodulenames.addrange(new string[] { &quot;core&quot;, &quot;coreuobject&quot;, &quot;engine&quot;, &quot;inputcore&quot;, &quot;enhancedinput&quot;, &quot;umg&quot;, &quot;slate&quot;, &quot;slatecore&quot;, &quot;aimodule&quot;, &quot;niagara&quot;, &quot;gameplaytags&quot; });">
<div class="err-card-head">
<span class="ts-num">#09</span>
<code class="err-code">LNK2019 · Missing module</code>
<span class="err-stage-badge err-stage-ubt">UBT &amp; Linker</span>
<button type="button" class="cvar-copy-btn" data-copy-text="// In Source/MyGame/MyGame.Build.cs:&#10;PublicDependencyModuleNames.AddRange(new string[] {&#10;    &quot;Core&quot;, &quot;CoreUObject&quot;, &quot;Engine&quot;, &quot;InputCore&quot;,&#10;    &quot;EnhancedInput&quot;, &quot;UMG&quot;, &quot;Slate&quot;, &quot;SlateCore&quot;,&#10;    &quot;AIModule&quot;, &quot;Niagara&quot;, &quot;GameplayTags&quot;&#10;});" aria-label="Copy fix for LNK2019: unresolved external symbol — missing module in Build.cs">Copy fix</button>
</div>
<div class="err-title">LNK2019 / undefined reference to (Linux clang) — missing module in Build.cs</div>
<div class="err-msg"><code>error LNK2019: unresolved external symbol &quot;__declspec(dllimport) public: static class UClass * __cdecl UUserWidget::StaticClass(void)&quot;</code></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Why it happens</dt><dd>You included a header from another Unreal module (such as UMG, EnhancedInput, Niagara, AIModule, GameplayTags, Slate, or ProceduralMeshComponent), so C++ compiled, but the linker cannot find its compiled symbols because the module is missing from YourProject.Build.cs.</dd></div>
<div class="ts-row ts-fix"><dt>Exact fix</dt><dd>Add the owning module name to PublicDependencyModuleNames or PrivateDependencyModuleNames in Source/YourProject/YourProject.Build.cs, then regenerate project files and rebuild.</dd></div>
</dl>
<pre class="err-fix-code"><code>// In Source/MyGame/MyGame.Build.cs:&#10;PublicDependencyModuleNames.AddRange(new string[] {&#10;    "Core", "CoreUObject", "Engine", "InputCore",&#10;    "EnhancedInput", "UMG", "Slate", "SlateCore",&#10;    "AIModule", "Niagara", "GameplayTags"&#10;});</code></pre>
<div class="err-card-foot"><a class="ts-guide-link" href="../../cpp/plugins-modules-architecture/index.html">Plugins, Modules &amp; Build.cs →</a></div>
</article>
<article class="err-card" data-stage="UBT &amp; Linker" data-search="lnk2019 undefined reference undefined symbol linux clang .so · missing *_api ubt &amp; linker lnk2019: unresolved external symbol — missing mymodule_api dll export macro error lnk2019: unresolved external symbol &quot;public: void __cdecl umypluginhelper::dowork(void)&quot; referenced in function ... in modular/editor builds, each unreal module compiles into its own dll. classes and functions without the module's mymodule_api macro are hidden inside that dll and cannot be linked from another module. add yourmodule_api (matching the uppercase module folder name) before the class name or specific public methods that other modules call. // inside module &quot;mycoreplugin&quot;: uclass() class mycoreplugin_api umypluginhelper : public uobject { generated_body() public: void dowork(); // now exported across dll boundaries };">
<div class="err-card-head">
<span class="ts-num">#10</span>
<code class="err-code">LNK2019 · Missing *_API</code>
<span class="err-stage-badge err-stage-ubt">UBT &amp; Linker</span>
<button type="button" class="cvar-copy-btn" data-copy-text="// Inside module &quot;MyCorePlugin&quot;:&#10;UCLASS()&#10;class MYCOREPLUGIN_API UMyPluginHelper : public UObject&#10;{&#10;    GENERATED_BODY()&#10;public:&#10;    void DoWork(); // now exported across DLL boundaries&#10;};" aria-label="Copy fix for LNK2019: unresolved external symbol — missing MYMODULE_API DLL export macro">Copy fix</button>
</div>
<div class="err-title">LNK2019 / undefined symbol (Linux clang) — missing MYMODULE_API DLL/.so export macro</div>
<div class="err-msg"><code>error LNK2019: unresolved external symbol &quot;public: void __cdecl UMyPluginHelper::DoWork(void)&quot; referenced in function ...</code></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Why it happens</dt><dd>In modular/editor builds, each Unreal module compiles into its own DLL. Classes and functions without the module's MYMODULE_API macro are hidden inside that DLL and cannot be linked from another module.</dd></div>
<div class="ts-row ts-fix"><dt>Exact fix</dt><dd>Add YOURMODULE_API (matching the uppercase module folder name) before the class name or specific public methods that other modules call.</dd></div>
</dl>
<pre class="err-fix-code"><code>// Inside module "MyCorePlugin":&#10;UCLASS()&#10;class MYCOREPLUGIN_API UMyPluginHelper : public UObject&#10;{&#10;    GENERATED_BODY()&#10;public:&#10;    void DoWork(); // now exported across DLL boundaries&#10;};</code></pre>
<div class="err-card-foot"><a class="ts-guide-link" href="../../cpp/plugins-modules-architecture/index.html">Plugins, Modules &amp; Build.cs →</a></div>
</article>
<article class="err-card" data-stage="UBT &amp; Linker" data-search="lnk2001 undefined reference to vtable linux clang · missing vtable ubt &amp; linker lnk2001: unresolved external symbol on virtual method or stale intermediate files error lnk2001: unresolved external symbol &quot;public: virtual void __cdecl amyactor::tick(float)&quot; a virtual function (or constructor/destructor) was declared in the .h header without a body in the .cpp file, or a file was renamed/moved leaving stale .obj / .generated.cpp files in intermediate/. verify every declared method has a matching classname::methodname definition in the .cpp file. if you renamed or deleted headers, close the editor, delete binaries/ and intermediate/, regenerate project files, and rebuild. // in .h: virtual void tick(float deltatime) override; // in .cpp (must match exact signature &amp; constness): void amyactor::tick(float deltatime) { super::tick(deltatime); }">
<div class="err-card-head">
<span class="ts-num">#11</span>
<code class="err-code">LNK2001 · Missing vtable</code>
<span class="err-stage-badge err-stage-ubt">UBT &amp; Linker</span>
<button type="button" class="cvar-copy-btn" data-copy-text="// In .h:&#10;virtual void Tick(float DeltaTime) override;&#10;&#10;// In .cpp (must match exact signature &amp; constness):&#10;void AMyActor::Tick(float DeltaTime)&#10;{&#10;    Super::Tick(DeltaTime);&#10;}" aria-label="Copy fix for LNK2001: unresolved external symbol on virtual method or stale Intermediate files">Copy fix</button>
</div>
<div class="err-title">LNK2001 / undefined reference to vtable (Linux clang) — virtual method or stale Intermediate files</div>
<div class="err-msg"><code>error LNK2001: unresolved external symbol &quot;public: virtual void __cdecl AMyActor::Tick(float)&quot;</code></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Why it happens</dt><dd>A virtual function (or constructor/destructor) was declared in the .h header without a body in the .cpp file, or a file was renamed/moved leaving stale .obj / .generated.cpp files in Intermediate/.</dd></div>
<div class="ts-row ts-fix"><dt>Exact fix</dt><dd>Verify every declared method has a matching ClassName::MethodName definition in the .cpp file. If you renamed or deleted headers, close the Editor, delete Binaries/ and Intermediate/, regenerate project files, and rebuild.</dd></div>
</dl>
<pre class="err-fix-code"><code>// In .h:&#10;virtual void Tick(float DeltaTime) override;&#10;&#10;// In .cpp (must match exact signature &amp; constness):&#10;void AMyActor::Tick(float DeltaTime)&#10;{&#10;    Super::Tick(DeltaTime);&#10;}</code></pre>
<div class="err-card-foot"><a class="ts-guide-link" href="../../cpp/build-debugging/index.html">C++ Build Rules &amp; Debugging →</a></div>
</article>
<article class="err-card" data-stage="UBT &amp; Linker" data-search="lnk2005 multiple definition of duplicate symbol linux clang lld · duplicate symbol ubt &amp; linker lnk2005: symbol already defined in *.obj (non-inline definition in header) error lnk2005: &quot;float computefalloff(float)&quot; already defined in myactor.cpp.obj a free function or non-const global variable was defined directly inside a .h file without inline (or static/constexpr), causing every .cpp that includes that header to emit a duplicate symbol. mark header-defined helper functions inline (or constexpr), use inline variables (c++17+), or move the definition into a single .cpp file. // in mymathhelpers.h: inline float computefalloff(float distance, float maxrange) { return fmath::clamp(1.0f - (distance / fmath::max(maxrange, 1.0f)), 0.0f, 1.0f); }">
<div class="err-card-head">
<span class="ts-num">#12</span>
<code class="err-code">LNK2005 · Duplicate symbol</code>
<span class="err-stage-badge err-stage-ubt">UBT &amp; Linker</span>
<button type="button" class="cvar-copy-btn" data-copy-text="// In MyMathHelpers.h:&#10;inline float ComputeFalloff(float Distance, float MaxRange)&#10;{&#10;    return FMath::Clamp(1.0f - (Distance / FMath::Max(MaxRange, 1.0f)), 0.0f, 1.0f);&#10;}" aria-label="Copy fix for LNK2005: symbol already defined in *.obj (non-inline definition in header)">Copy fix</button>
</div>
<div class="err-title">LNK2005 / multiple definition of (Linux clang) — non-inline definition in header</div>
<div class="err-msg"><code>error LNK2005: &quot;float ComputeFalloff(float)&quot; already defined in MyActor.cpp.obj</code></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Why it happens</dt><dd>A free function or non-const global variable was defined directly inside a .h file without inline (or static/constexpr), causing every .cpp that includes that header to emit a duplicate symbol.</dd></div>
<div class="ts-row ts-fix"><dt>Exact fix</dt><dd>Mark header-defined helper functions inline (or constexpr), use inline variables (C++17+), or move the definition into a single .cpp file.</dd></div>
</dl>
<pre class="err-fix-code"><code>// In MyMathHelpers.h:&#10;inline float ComputeFalloff(float Distance, float MaxRange)&#10;{&#10;    return FMath::Clamp(1.0f - (Distance / FMath::Max(MaxRange, 1.0f)), 0.0f, 1.0f);&#10;}</code></pre>
<div class="err-card-foot"><a class="ts-guide-link" href="../../cpp/build-debugging/index.html">C++ Build Rules &amp; Debugging →</a></div>
</article>
<article class="err-card" data-stage="UBT &amp; Linker" data-search="ubt · missing plugin ubt &amp; linker unable to find plugin or module referenced by build.cs error : could not find definition for module 'geometryscriptingcore', (referenced via target -&gt; mygame.build.cs) the module lives inside a plugin that is not enabled in yourproject.uproject (or not listed under plugins in your plugin's .uplugin descriptor). enable the plugin in edit → plugins (or add it to the &quot;plugins&quot; array in yourproject.uproject / yourplugin.uplugin), then regenerate project files. // in yourproject.uproject (inside &quot;plugins&quot; array): { &quot;name&quot;: &quot;geometryscripting&quot;, &quot;enabled&quot;: true }">
<div class="err-card-head">
<span class="ts-num">#13</span>
<code class="err-code">UBT · Missing plugin</code>
<span class="err-stage-badge err-stage-ubt">UBT &amp; Linker</span>
<button type="button" class="cvar-copy-btn" data-copy-text="// In YourProject.uproject (inside &quot;Plugins&quot; array):&#10;{&#10;  &quot;Name&quot;: &quot;GeometryScripting&quot;,&#10;  &quot;Enabled&quot;: true&#10;}" aria-label="Copy fix for Unable to find plugin or module referenced by Build.cs">Copy fix</button>
</div>
<div class="err-title">Unable to find plugin or module referenced by Build.cs</div>
<div class="err-msg"><code>error : Could not find definition for module 'GeometryScriptingCore', (referenced via Target -&gt; MyGame.Build.cs)</code></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Why it happens</dt><dd>The module lives inside a plugin that is not enabled in YourProject.uproject (or not listed under Plugins in your plugin's .uplugin descriptor).</dd></div>
<div class="ts-row ts-fix"><dt>Exact fix</dt><dd>Enable the plugin in Edit → Plugins (or add it to the &quot;Plugins&quot; array in YourProject.uproject / YourPlugin.uplugin), then regenerate project files.</dd></div>
</dl>
<pre class="err-fix-code"><code>// In YourProject.uproject (inside "Plugins" array):&#10;{&#10;  "Name": "GeometryScripting",&#10;  "Enabled": true&#10;}</code></pre>
<div class="err-card-foot"><a class="ts-guide-link" href="../../cpp/plugins-modules-architecture/index.html">Plugins, Modules &amp; Build.cs →</a></div>
</article>
<article class="err-card" data-stage="UBT &amp; Linker" data-search="ubt · ue 5.9 buildsettings ubt &amp; linker buildsettingsversion / includeorderversion warnings or errors in ue 5.9 warning : project uses older buildsettingsversion / engineincludeorderversion; update to v8 and unreal5_9 projects upgraded from ue 5.4–5.8 keep older target.cs settings that trigger deprecation warnings or header-order mismatches under unreal engine 5.9. update both yourproject.target.cs and yourprojecteditor.target.cs to use buildsettingsversion.v8 and engineincludeorderversion.unreal5_9. // in source/mygameeditor.target.cs: public class mygameeditortarget : targetrules { public mygameeditortarget(targetinfo target) : base(target) { type = targettype.editor; defaultbuildsettings = buildsettingsversion.v8; includeorderversion = engineincludeorderversion.unreal5_9; extramodulenames.add(&quot;mygame&quot;); } }">
<div class="err-card-head">
<span class="ts-num">#14</span>
<code class="err-code">UBT · UE 5.9 BuildSettings</code>
<span class="err-stage-badge err-stage-ubt">UBT &amp; Linker</span>
<button type="button" class="cvar-copy-btn" data-copy-text="// In Source/MyGameEditor.Target.cs:&#10;public class MyGameEditorTarget : TargetRules&#10;{&#10;    public MyGameEditorTarget(TargetInfo Target) : base(Target)&#10;    {&#10;        Type = TargetType.Editor;&#10;        DefaultBuildSettings = BuildSettingsVersion.V8;&#10;        IncludeOrderVersion = EngineIncludeOrderVersion.Unreal5_9;&#10;        ExtraModuleNames.Add(&quot;MyGame&quot;);&#10;    }&#10;}" aria-label="Copy fix for BuildSettingsVersion / IncludeOrderVersion warnings or errors in UE 5.9">Copy fix</button>
</div>
<div class="err-title">BuildSettingsVersion / IncludeOrderVersion warnings or errors in UE 5.9</div>
<div class="err-msg"><code>warning : Project uses older BuildSettingsVersion / EngineIncludeOrderVersion; update to V8 and Unreal5_9</code></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Why it happens</dt><dd>Projects upgraded from UE 5.4–5.8 keep older Target.cs settings that trigger deprecation warnings or header-order mismatches under Unreal Engine 5.9.</dd></div>
<div class="ts-row ts-fix"><dt>Exact fix</dt><dd>Update both YourProject.Target.cs and YourProjectEditor.Target.cs to use BuildSettingsVersion.V8 and EngineIncludeOrderVersion.Unreal5_9.</dd></div>
</dl>
<pre class="err-fix-code"><code>// In Source/MyGameEditor.Target.cs:&#10;public class MyGameEditorTarget : TargetRules&#10;{&#10;    public MyGameEditorTarget(TargetInfo Target) : base(Target)&#10;    {&#10;        Type = TargetType.Editor;&#10;        DefaultBuildSettings = BuildSettingsVersion.V8;&#10;        IncludeOrderVersion = EngineIncludeOrderVersion.Unreal5_9;&#10;        ExtraModuleNames.Add("MyGame");&#10;    }&#10;}</code></pre>
<div class="err-card-foot"><a class="ts-guide-link" href="../../release/migration-5-8-to-5-9/index.html">Migrating from UE 5.8 to 5.9 →</a></div>
</article>
<article class="err-card" data-stage="UBT &amp; Linker" data-search="live coding · header change ubt &amp; linker live coding fails or corrupts blueprints after changing uproperty / ufunction / class layout live coding: unable to patch object layout / blueprint properties reset after live coding live coding (ctrl+alt+f11) can only safely patch c++ function bodies (.cpp). adding, removing, or reordering uproperty/ufunction declarations, changing base classes, or editing build.cs changes memory layout and uht reflection tables. close unreal editor completely whenever you edit .h reflection macros or build.cs, compile from visual studio / rider (development editor), and relaunch the editor. // safe for live coding (ctrl+alt+f11): // - editing logic inside .cpp function bodies // - tweaking local variables or ue_log statements // must close editor &amp; rebuild from ide: // - adding/removing uproperty, ufunction, uclass, ustruct // - changing constructor createdefaultsubobject calls or build.cs">
<div class="err-card-head">
<span class="ts-num">#15</span>
<code class="err-code">Live Coding · Header change</code>
<span class="err-stage-badge err-stage-ubt">UBT &amp; Linker</span>
<button type="button" class="cvar-copy-btn" data-copy-text="// Safe for Live Coding (Ctrl+Alt+F11):&#10;//   - Editing logic inside .cpp function bodies&#10;//   - Tweaking local variables or UE_LOG statements&#10;&#10;// MUST close Editor &amp; rebuild from IDE:&#10;//   - Adding/removing UPROPERTY, UFUNCTION, UCLASS, USTRUCT&#10;//   - Changing constructor CreateDefaultSubobject calls or Build.cs" aria-label="Copy fix for Live Coding fails or corrupts Blueprints after changing UPROPERTY / UFUNCTION / class layout">Copy fix</button>
</div>
<div class="err-title">Live Coding fails or corrupts Blueprints after changing UPROPERTY / UFUNCTION / class layout</div>
<div class="err-msg"><code>Live Coding: Unable to patch object layout / Blueprint properties reset after Live Coding</code></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Why it happens</dt><dd>Live Coding (Ctrl+Alt+F11) can only safely patch C++ function bodies (.cpp). Adding, removing, or reordering UPROPERTY/UFUNCTION declarations, changing base classes, or editing Build.cs changes memory layout and UHT reflection tables.</dd></div>
<div class="ts-row ts-fix"><dt>Exact fix</dt><dd>Close Unreal Editor completely whenever you edit .h reflection macros or Build.cs, compile from Visual Studio / Rider (Development Editor), and relaunch the Editor.</dd></div>
</dl>
<pre class="err-fix-code"><code>// Safe for Live Coding (Ctrl+Alt+F11):&#10;//   - Editing logic inside .cpp function bodies&#10;//   - Tweaking local variables or UE_LOG statements&#10;&#10;// MUST close Editor &amp; rebuild from IDE:&#10;//   - Adding/removing UPROPERTY, UFUNCTION, UCLASS, USTRUCT&#10;//   - Changing constructor CreateDefaultSubobject calls or Build.cs</code></pre>
<div class="err-card-foot"><a class="ts-guide-link" href="../../build/how-cpp-and-blueprints-compile/index.html">How C++ &amp; Blueprints Compile →</a></div>
</article>
<article class="err-card" data-stage="C++ Compile" data-search="c2027 · incomplete type c++ compile c2027 / c2079: use of undefined type (incomplete type from forward declaration) error c2027: use of undefined type 'ustaticmeshcomponent' the class was forward-declared in your header (class ustaticmeshcomponent;), which is valid for storing a pointer, but your .cpp file called a method on it or used createdefaultsubobject without #including its full header. keep the lightweight forward declaration in the .h file, and #include the concrete header (e.g., #include &quot;components/staticmeshcomponent.h&quot;) at the top of your .cpp file. // in myactor.cpp: #include &quot;myactor.h&quot; #include &quot;components/staticmeshcomponent.h&quot; // full type needed to call methods amyactor::amyactor() { meshcomp = createdefaultsubobject&lt;ustaticmeshcomponent&gt;(text(&quot;meshcomp&quot;)); }">
<div class="err-card-head">
<span class="ts-num">#16</span>
<code class="err-code">C2027 · Incomplete type</code>
<span class="err-stage-badge err-stage-cpp">C++ Compile</span>
<button type="button" class="cvar-copy-btn" data-copy-text="// In MyActor.cpp:&#10;#include &quot;MyActor.h&quot;&#10;#include &quot;Components/StaticMeshComponent.h&quot; // full type needed to call methods&#10;&#10;AMyActor::AMyActor()&#10;{&#10;    MeshComp = CreateDefaultSubobject&lt;UStaticMeshComponent&gt;(TEXT(&quot;MeshComp&quot;));&#10;}" aria-label="Copy fix for C2027 / C2079: Use of undefined type (Incomplete type from forward declaration)">Copy fix</button>
</div>
<div class="err-title">C2027 / C2079: Use of undefined type (Incomplete type from forward declaration)</div>
<div class="err-msg"><code>error C2027: use of undefined type 'UStaticMeshComponent'</code></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Why it happens</dt><dd>The class was forward-declared in your header (class UStaticMeshComponent;), which is valid for storing a pointer, but your .cpp file called a method on it or used CreateDefaultSubobject without #including its full header.</dd></div>
<div class="ts-row ts-fix"><dt>Exact fix</dt><dd>Keep the lightweight forward declaration in the .h file, and #include the concrete header (e.g., #include &quot;Components/StaticMeshComponent.h&quot;) at the top of your .cpp file.</dd></div>
</dl>
<pre class="err-fix-code"><code>// In MyActor.cpp:&#10;#include "MyActor.h"&#10;#include "Components/StaticMeshComponent.h" // full type needed to call methods&#10;&#10;AMyActor::AMyActor()&#10;{&#10;    MeshComp = CreateDefaultSubobject&lt;UStaticMeshComponent&gt;(TEXT("MeshComp"));&#10;}</code></pre>
<div class="err-card-foot"><a class="ts-guide-link" href="../../cpp/build-debugging/index.html">C++ Build Rules &amp; Debugging →</a></div>
</article>
<article class="err-card" data-stage="C++ Compile" data-search="c++ · tobjectptr mismatch c++ compile tobjectptr&lt;t&gt; conversion, const, or container mismatch error c2664: cannot convert argument 1 from 'tarray&lt;tobjectptr&lt;aactor&gt;&gt;' to 'const tarray&lt;aactor*&gt;&amp;' in ue 5.9 headers, member uobject pointers use tobjectptr&lt;t&gt;. single tobjectptr&lt;t&gt; converts implicitly to t*, but tarray&lt;tobjectptr&lt;t&gt;&gt; does not implicitly convert to tarray&lt;t*&gt;, and ternary expressions (? :) can fail type deduction. use .get() when passing a single tobjectptr&lt;t&gt; to a ternary or template, and use objectptrdecay(myarray) when passing tarray&lt;tobjectptr&lt;t&gt;&gt; to an engine api expecting const tarray&lt;t*&gt;&amp;. // single pointer in ternary or template: aactor* chosen = buseprimary ? primarytarget.get() : secondarytarget.get(); // tarray&lt;tobjectptr&lt;aactor&gt;&gt; -&gt; const tarray&lt;aactor*&gt;&amp;: fcollisionqueryparams params; params.addignoredactors(objectptrdecay(ignoredactors));">
<div class="err-card-head">
<span class="ts-num">#17</span>
<code class="err-code">C++ · TObjectPtr mismatch</code>
<span class="err-stage-badge err-stage-cpp">C++ Compile</span>
<button type="button" class="cvar-copy-btn" data-copy-text="// Single pointer in ternary or template:&#10;AActor* Chosen = bUsePrimary ? PrimaryTarget.Get() : SecondaryTarget.Get();&#10;&#10;// TArray&lt;TObjectPtr&lt;AActor&gt;&gt; -&gt; const TArray&lt;AActor*&gt;&amp;:&#10;FCollisionQueryParams Params;&#10;Params.AddIgnoredActors(ObjectPtrDecay(IgnoredActors));" aria-label="Copy fix for TObjectPtr&lt;T&gt; conversion, const, or container mismatch">Copy fix</button>
</div>
<div class="err-title">TObjectPtr&lt;T&gt; conversion, const, or container mismatch</div>
<div class="err-msg"><code>error C2664: cannot convert argument 1 from 'TArray&lt;TObjectPtr&lt;AActor&gt;&gt;' to 'const TArray&lt;AActor*&gt;&amp;'</code></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Why it happens</dt><dd>In UE 5.9 headers, member UObject pointers use TObjectPtr&lt;T&gt;. Single TObjectPtr&lt;T&gt; converts implicitly to T*, but TArray&lt;TObjectPtr&lt;T&gt;&gt; does NOT implicitly convert to TArray&lt;T*&gt;, and ternary expressions (? :) can fail type deduction.</dd></div>
<div class="ts-row ts-fix"><dt>Exact fix</dt><dd>Use .Get() when passing a single TObjectPtr&lt;T&gt; to a ternary or template, and use ObjectPtrDecay(MyArray) when passing TArray&lt;TObjectPtr&lt;T&gt;&gt; to an engine API expecting const TArray&lt;T*&gt;&amp;.</dd></div>
</dl>
<pre class="err-fix-code"><code>// Single pointer in ternary or template:&#10;AActor* Chosen = bUsePrimary ? PrimaryTarget.Get() : SecondaryTarget.Get();&#10;&#10;// TArray&lt;TObjectPtr&lt;AActor&gt;&gt; -&gt; const TArray&lt;AActor*&gt;&amp;:&#10;FCollisionQueryParams Params;&#10;Params.AddIgnoredActors(ObjectPtrDecay(IgnoredActors));</code></pre>
<div class="err-card-foot"><a class="ts-guide-link" href="../../cpp/garbage-collection-crash-prevention/index.html">Garbage Collection &amp; Smart Pointers →</a></div>
</article>
<article class="err-card" data-stage="C++ Compile" data-search="c++ · string conversions c++ compile ftext vs fstring vs fname conversion errors error c2664: cannot convert argument 1 from 'fstring' to 'const ftext &amp;' unreal intentionally separates fname (case-insensitive hashed id), fstring (mutable general string), and ftext (localized ui text) so you don't accidentally mix unlocalized debug strings with player-facing ui. use the explicit conversion helpers: ftext::fromstring(str), fname(*str), name.tostring(), text.tostring(), and *str when passing fstring to ue_log &quot;%s&quot;. fstring str = text(&quot;score: 42&quot;); ftext uitext = ftext::fromstring(str); // fstring -&gt; ftext fname idname = fname(*str); // fstring -&gt; fname fstring back = uitext.tostring(); // ftext -&gt; fstring ue_log(logtemp, log, text(&quot;value: %s&quot;), *str); // note the * for %s!">
<div class="err-card-head">
<span class="ts-num">#18</span>
<code class="err-code">C++ · String conversions</code>
<span class="err-stage-badge err-stage-cpp">C++ Compile</span>
<button type="button" class="cvar-copy-btn" data-copy-text="FString Str = TEXT(&quot;Score: 42&quot;);&#10;FText   UiText = FText::FromString(Str);       // FString -&gt; FText&#10;FName   IdName = FName(*Str);                  // FString -&gt; FName&#10;FString Back   = UiText.ToString();            // FText   -&gt; FString&#10;UE_LOG(LogTemp, Log, TEXT(&quot;Value: %s&quot;), *Str); // Note the * for %s!" aria-label="Copy fix for FText vs FString vs FName conversion errors">Copy fix</button>
</div>
<div class="err-title">FText vs FString vs FName conversion errors</div>
<div class="err-msg"><code>error C2664: cannot convert argument 1 from 'FString' to 'const FText &amp;'</code></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Why it happens</dt><dd>Unreal intentionally separates FName (case-insensitive hashed ID), FString (mutable general string), and FText (localized UI text) so you don't accidentally mix unlocalized debug strings with player-facing UI.</dd></div>
<div class="ts-row ts-fix"><dt>Exact fix</dt><dd>Use the explicit conversion helpers: FText::FromString(Str), FName(*Str), Name.ToString(), Text.ToString(), and *Str when passing FString to UE_LOG &quot;%s&quot;.</dd></div>
</dl>
<pre class="err-fix-code"><code>FString Str = TEXT("Score: 42");&#10;FText   UiText = FText::FromString(Str);       // FString -&gt; FText&#10;FName   IdName = FName(*Str);                  // FString -&gt; FName&#10;FString Back   = UiText.ToString();            // FText   -&gt; FString&#10;UE_LOG(LogTemp, Log, TEXT("Value: %s"), *Str); // Note the * for %s!</code></pre>
<div class="err-card-foot"><a class="ts-guide-link" href="../../cpp/strings-containers-memory/index.html">Strings, Containers &amp; Memory →</a></div>
</article>
<article class="err-card" data-stage="C++ Compile" data-search="c++ · loctext / text() c++ compile text() / loctext macro errors (loctext_namespace undefined or narrow char literal) error c2065: 'loctext_namespace': undeclared identifier loctext(&quot;key&quot;, &quot;text&quot;) requires #define loctext_namespace &quot;...&quot; earlier in the .cpp file (and #undef loctext_namespace at the bottom). passing plain &quot;string&quot; instead of text(&quot;string&quot;) to unreal apis also fails under utf-16 tchar. use nsloctext(&quot;mynamespace&quot;, &quot;key&quot;, &quot;text&quot;) for one-off localized literals, or wrap the .cpp file with #define/#undef loctext_namespace. always wrap tchar literals in text(&quot;...&quot;). #define loctext_namespace &quot;mygamehud&quot; ftext title = loctext(&quot;pausetitle&quot;, &quot;game paused&quot;); // or without defining a namespace: ftext hint = nsloctext(&quot;mygamehud&quot;, &quot;resumehint&quot;, &quot;press esc to resume&quot;); #undef loctext_namespace">
<div class="err-card-head">
<span class="ts-num">#19</span>
<code class="err-code">C++ · LOCTEXT / TEXT()</code>
<span class="err-stage-badge err-stage-cpp">C++ Compile</span>
<button type="button" class="cvar-copy-btn" data-copy-text="#define LOCTEXT_NAMESPACE &quot;MyGameHUD&quot;&#10;&#10;FText Title = LOCTEXT(&quot;PauseTitle&quot;, &quot;Game Paused&quot;);&#10;// Or without defining a namespace:&#10;FText Hint  = NSLOCTEXT(&quot;MyGameHUD&quot;, &quot;ResumeHint&quot;, &quot;Press Esc to resume&quot;);&#10;&#10;#undef LOCTEXT_NAMESPACE" aria-label="Copy fix for TEXT() / LOCTEXT macro errors (LOCTEXT_NAMESPACE undefined or narrow char literal)">Copy fix</button>
</div>
<div class="err-title">TEXT() / LOCTEXT macro errors (LOCTEXT_NAMESPACE undefined or narrow char literal)</div>
<div class="err-msg"><code>error C2065: 'LOCTEXT_NAMESPACE': undeclared identifier</code></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Why it happens</dt><dd>LOCTEXT(&quot;Key&quot;, &quot;Text&quot;) requires #define LOCTEXT_NAMESPACE &quot;...&quot; earlier in the .cpp file (and #undef LOCTEXT_NAMESPACE at the bottom). Passing plain &quot;string&quot; instead of TEXT(&quot;string&quot;) to Unreal APIs also fails under UTF-16 TCHAR.</dd></div>
<div class="ts-row ts-fix"><dt>Exact fix</dt><dd>Use NSLOCTEXT(&quot;MyNamespace&quot;, &quot;Key&quot;, &quot;Text&quot;) for one-off localized literals, or wrap the .cpp file with #define/#undef LOCTEXT_NAMESPACE. Always wrap TCHAR literals in TEXT(&quot;...&quot;).</dd></div>
</dl>
<pre class="err-fix-code"><code>#define LOCTEXT_NAMESPACE "MyGameHUD"&#10;&#10;FText Title = LOCTEXT("PauseTitle", "Game Paused");&#10;// Or without defining a namespace:&#10;FText Hint  = NSLOCTEXT("MyGameHUD", "ResumeHint", "Press Esc to resume");&#10;&#10;#undef LOCTEXT_NAMESPACE</code></pre>
<div class="err-card-foot"><a class="ts-guide-link" href="../../build/localization/index.html">Localization &amp; Internationalization →</a></div>
</article>
<article class="err-card" data-stage="C++ Compile" data-search="c++ · createdefaultsubobject c++ compile createdefaultsubobject&lt;t&gt; template or argument errors error c2660: 'uobject::createdefaultsubobject': function does not take 0 arguments createdefaultsubobject&lt;t&gt;(text(&quot;uniquename&quot;)) requires a unique fname argument, the full class header of t included in the .cpp, and must only be called inside a uobject/aactor constructor. include t's header in the .cpp, pass a unique text(&quot;...&quot;) name per component on that actor, and attach scene components with setupattachment(rootcomponent). #include &quot;components/spherecomponent.h&quot; amypickup::amypickup() { collisionsphere = createdefaultsubobject&lt;uspherecomponent&gt;(text(&quot;collisionsphere&quot;)); rootcomponent = collisionsphere; meshcomp = createdefaultsubobject&lt;ustaticmeshcomponent&gt;(text(&quot;meshcomp&quot;)); meshcomp-&gt;setupattachment(rootcomponent); }">
<div class="err-card-head">
<span class="ts-num">#20</span>
<code class="err-code">C++ · CreateDefaultSubobject</code>
<span class="err-stage-badge err-stage-cpp">C++ Compile</span>
<button type="button" class="cvar-copy-btn" data-copy-text="#include &quot;Components/SphereComponent.h&quot;&#10;&#10;AMyPickup::AMyPickup()&#10;{&#10;    CollisionSphere = CreateDefaultSubobject&lt;USphereComponent&gt;(TEXT(&quot;CollisionSphere&quot;));&#10;    RootComponent = CollisionSphere;&#10;&#10;    MeshComp = CreateDefaultSubobject&lt;UStaticMeshComponent&gt;(TEXT(&quot;MeshComp&quot;));&#10;    MeshComp-&gt;SetupAttachment(RootComponent);&#10;}" aria-label="Copy fix for CreateDefaultSubobject&lt;T&gt; template or argument errors">Copy fix</button>
</div>
<div class="err-title">CreateDefaultSubobject&lt;T&gt; template or argument errors</div>
<div class="err-msg"><code>error C2660: 'UObject::CreateDefaultSubobject': function does not take 0 arguments</code></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Why it happens</dt><dd>CreateDefaultSubobject&lt;T&gt;(TEXT(&quot;UniqueName&quot;)) requires a unique FName argument, the full class header of T included in the .cpp, and must only be called inside a UObject/AActor constructor.</dd></div>
<div class="ts-row ts-fix"><dt>Exact fix</dt><dd>Include T's header in the .cpp, pass a unique TEXT(&quot;...&quot;) name per component on that Actor, and attach scene components with SetupAttachment(RootComponent).</dd></div>
</dl>
<pre class="err-fix-code"><code>#include "Components/SphereComponent.h"&#10;&#10;AMyPickup::AMyPickup()&#10;{&#10;    CollisionSphere = CreateDefaultSubobject&lt;USphereComponent&gt;(TEXT("CollisionSphere"));&#10;    RootComponent = CollisionSphere;&#10;&#10;    MeshComp = CreateDefaultSubobject&lt;UStaticMeshComponent&gt;(TEXT("MeshComp"));&#10;    MeshComp-&gt;SetupAttachment(RootComponent);&#10;}</code></pre>
<div class="err-card-foot"><a class="ts-guide-link" href="../../cpp/architecture-and-lifecycle/index.html">Actor &amp; Component Lifecycle →</a></div>
</article>
<article class="err-card" data-stage="C++ Compile" data-search="c4458 -wshadow declaration shadows a field linux clang · variable shadowing c++ compile c4458: declaration of '...' hides class member (treated as error by ubt) error c4458: declaration of 'health' hides class member unreal build tool enables strict shadowing warnings as errors by default. naming a function parameter or local variable the same as a member variable triggers c4458. prefix function parameters with 'in' or 'new' (e.g., inhealth, newspeed) following epic's c++ coding standard. // in .h / .cpp: void amycharacter::sethealth(float newhealth) // not 'float health' { health = fmath::clamp(newhealth, 0.0f, maxhealth); }">
<div class="err-card-head">
<span class="ts-num">#21</span>
<code class="err-code">C4458 · Variable shadowing</code>
<span class="err-stage-badge err-stage-cpp">C++ Compile</span>
<button type="button" class="cvar-copy-btn" data-copy-text="// In .h / .cpp:&#10;void AMyCharacter::SetHealth(float NewHealth) // NOT 'float Health'&#10;{&#10;    Health = FMath::Clamp(NewHealth, 0.0f, MaxHealth);&#10;}" aria-label="Copy fix for C4458: Declaration of '...' hides class member (treated as error by UBT)">Copy fix</button>
</div>
<div class="err-title">C4458 / -Wshadow (Linux clang): Declaration hides class member (treated as error by UBT)</div>
<div class="err-msg"><code>error C4458: declaration of 'Health' hides class member</code></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Why it happens</dt><dd>Unreal Build Tool enables strict shadowing warnings as errors by default. Naming a function parameter or local variable the same as a member variable triggers C4458.</dd></div>
<div class="ts-row ts-fix"><dt>Exact fix</dt><dd>Prefix function parameters with 'In' or 'New' (e.g., InHealth, NewSpeed) following Epic's C++ coding standard.</dd></div>
</dl>
<pre class="err-fix-code"><code>// In .h / .cpp:&#10;void AMyCharacter::SetHealth(float NewHealth) // NOT 'float Health'&#10;{&#10;    Health = FMath::Clamp(NewHealth, 0.0f, MaxHealth);&#10;}</code></pre>
<div class="err-card-foot"><a class="ts-guide-link" href="../../cpp/performance-style/index.html">C++ Performance &amp; Coding Style →</a></div>
</article>
<article class="err-card" data-stage="C++ Compile" data-search="iwyu c1083 fatal error file not found case sensitive linux clang · missing header c++ compile missing engine/coreminimal header under ue 5.9 iwyu strict include order error c2039: 'getworldtimermanager' is not a member of 'uworld' (or undeclared identifier 'ftimerhandle') with engineincludeorderversion.unreal5_9, unreal enforces include-what-you-use (iwyu) and no longer transitively pulls in engine/world.h, timermanager.h, or kismet/gameplaystatics.h. include the exact header that defines the symbol directly in your .cpp file (such as engine/world.h, timermanager.h, or kismet/gameplaystatics.h). // common ue 5.9 iwyu headers in .cpp files: #include &quot;engine/world.h&quot; #include &quot;timermanager.h&quot; #include &quot;kismet/gameplaystatics.h&quot; #include &quot;engine/engine.h&quot;">
<div class="err-card-head">
<span class="ts-num">#22</span>
<code class="err-code">IWYU · Missing header</code>
<span class="err-stage-badge err-stage-cpp">C++ Compile</span>
<button type="button" class="cvar-copy-btn" data-copy-text="// Common UE 5.9 IWYU headers in .cpp files:&#10;#include &quot;Engine/World.h&quot;&#10;#include &quot;TimerManager.h&quot;&#10;#include &quot;Kismet/GameplayStatics.h&quot;&#10;#include &quot;Engine/Engine.h&quot;" aria-label="Copy fix for Missing Engine/CoreMinimal header under UE 5.9 IWYU strict include order">Copy fix</button>
</div>
<div class="err-title">C1083 / fatal error: file not found (Linux clang) — missing IWYU header or case-sensitive include mismatch</div>
<div class="err-msg"><code>error C2039: 'GetWorldTimerManager' is not a member of 'UWorld' (or undeclared identifier 'FTimerHandle')</code></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Why it happens</dt><dd>With EngineIncludeOrderVersion.Unreal5_9, Unreal enforces Include-What-You-Use (IWYU) and no longer transitively pulls in Engine/World.h, TimerManager.h, or Kismet/GameplayStatics.h.</dd></div>
<div class="ts-row ts-fix"><dt>Exact fix</dt><dd>Include the exact header that defines the symbol directly in your .cpp file (such as Engine/World.h, TimerManager.h, or Kismet/GameplayStatics.h).</dd></div>
</dl>
<pre class="err-fix-code"><code>// Common UE 5.9 IWYU headers in .cpp files:&#10;#include "Engine/World.h"&#10;#include "TimerManager.h"&#10;#include "Kismet/GameplayStatics.h"&#10;#include "Engine/Engine.h"</code></pre>
<div class="err-card-foot"><a class="ts-guide-link" href="../../cpp/build-debugging/index.html">C++ Build Rules &amp; Debugging →</a></div>
</article>
<article class="err-card" data-stage="Runtime &amp; Crashes" data-search="crash · null getworld() in cdo runtime &amp; crashes access violation (0x00000000) — calling getworld() or gameplaystatics in constructor unhandled exception: exception_access_violation reading address 0x0000000000000000 (in amyactor::amyactor) unreal constructs the class default object (cdo) at engine startup before any uworld exists. calling getworld(), getgameinstance(), spawning actors, or binding world timers inside a constructor dereferences a null uworld*. keep constructors strictly for default values and createdefaultsubobject. move all getworld(), subsystem lookups, timers, and gameplay initialization into beginplay(). void amyactor::beginplay() { super::beginplay(); if (uworld* world = getworld()) { world-&gt;gettimermanager().settimer(ticktimer, this, &amp;amyactor::onpulse, 1.0f, true); } }">
<div class="err-card-head">
<span class="ts-num">#23</span>
<code class="err-code">CRASH · Null GetWorld() in CDO</code>
<span class="err-stage-badge err-stage-runtime">Runtime &amp; Crashes</span>
<button type="button" class="cvar-copy-btn" data-copy-text="void AMyActor::BeginPlay()&#10;{&#10;    Super::BeginPlay();&#10;&#10;    if (UWorld* World = GetWorld())&#10;    {&#10;        World-&gt;GetTimerManager().SetTimer(TickTimer, this, &amp;AMyActor::OnPulse, 1.0f, true);&#10;    }&#10;}" aria-label="Copy fix for Access violation (0x00000000) — calling GetWorld() or GameplayStatics in constructor">Copy fix</button>
</div>
<div class="err-title">Access violation (0x00000000) — calling GetWorld() or GameplayStatics in constructor</div>
<div class="err-msg"><code>Unhandled Exception: EXCEPTION_ACCESS_VIOLATION reading address 0x0000000000000000 (in AMyActor::AMyActor)</code></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Why it happens</dt><dd>Unreal constructs the Class Default Object (CDO) at engine startup before any UWorld exists. Calling GetWorld(), GetGameInstance(), spawning actors, or binding world timers inside a constructor dereferences a null UWorld*.</dd></div>
<div class="ts-row ts-fix"><dt>Exact fix</dt><dd>Keep constructors strictly for default values and CreateDefaultSubobject. Move all GetWorld(), subsystem lookups, timers, and gameplay initialization into BeginPlay().</dd></div>
</dl>
<pre class="err-fix-code"><code>void AMyActor::BeginPlay()&#10;{&#10;    Super::BeginPlay();&#10;&#10;    if (UWorld* World = GetWorld())&#10;    {&#10;        World-&gt;GetTimerManager().SetTimer(TickTimer, this, &amp;AMyActor::OnPulse, 1.0f, true);&#10;    }&#10;}</code></pre>
<div class="err-card-foot"><a class="ts-guide-link" href="../../cpp/architecture-and-lifecycle/index.html">Actor &amp; Component Lifecycle →</a></div>
</article>
<article class="err-card" data-stage="Runtime &amp; Crashes" data-search="assert · isingamethread() runtime &amp; crashes assertion failed: isingamethread() — touching uobjects or umg off the game thread assertion failed: isingamethread() [file:...\asyncloading.cpp] spawning actors, mutating uobject/component state, calling blueprint events, or updating umg widgets from a background ue::tasks worker or frunnable thread violates unreal's thread-affinity rules. do pure math/mesh/data work on the worker thread using plain c++ types, then marshal results back to the game thread via asynctask(enamedthreads::gamethread, ...). ue::tasks::launch(ue_source_location, [weakthis = tweakobjectptr&lt;amyactor&gt;(this)]() { // 1. heavy pure-c++ work off the game thread fmymeshdata builtdata = generatechunkdata(); // 2. apply to uobject / component back on the game thread asynctask(enamedthreads::gamethread, [weakthis, data = movetemp(builtdata)]() { if (amyactor* self = weakthis.get()) { self-&gt;applymeshdata(data); } }); });">
<div class="err-card-head">
<span class="ts-num">#24</span>
<code class="err-code">ASSERT · IsInGameThread()</code>
<span class="err-stage-badge err-stage-runtime">Runtime &amp; Crashes</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UE::Tasks::Launch(UE_SOURCE_LOCATION, [WeakThis = TWeakObjectPtr&lt;AMyActor&gt;(this)]()&#10;{&#10;    // 1. Heavy pure-C++ work off the Game Thread&#10;    FMyMeshData BuiltData = GenerateChunkData();&#10;&#10;    // 2. Apply to UObject / Component back on the Game Thread&#10;    AsyncTask(ENamedThreads::GameThread, [WeakThis, Data = MoveTemp(BuiltData)]()&#10;    {&#10;        if (AMyActor* Self = WeakThis.Get())&#10;        {&#10;            Self-&gt;ApplyMeshData(Data);&#10;        }&#10;    });&#10;});" aria-label="Copy fix for Assertion failed: IsInGameThread() — touching UObjects or UMG off the Game Thread">Copy fix</button>
</div>
<div class="err-title">Assertion failed: IsInGameThread() — touching UObjects or UMG off the Game Thread</div>
<div class="err-msg"><code>Assertion failed: IsInGameThread() [File:...\AsyncLoading.cpp]</code></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Why it happens</dt><dd>Spawning Actors, mutating UObject/Component state, calling Blueprint events, or updating UMG widgets from a background UE::Tasks worker or FRunnable thread violates Unreal's thread-affinity rules.</dd></div>
<div class="ts-row ts-fix"><dt>Exact fix</dt><dd>Do pure math/mesh/data work on the worker thread using plain C++ types, then marshal results back to the Game Thread via AsyncTask(ENamedThreads::GameThread, ...).</dd></div>
</dl>
<pre class="err-fix-code"><code>UE::Tasks::Launch(UE_SOURCE_LOCATION, [WeakThis = TWeakObjectPtr&lt;AMyActor&gt;(this)]()&#10;{&#10;    // 1. Heavy pure-C++ work off the Game Thread&#10;    FMyMeshData BuiltData = GenerateChunkData();&#10;&#10;    // 2. Apply to UObject / Component back on the Game Thread&#10;    AsyncTask(ENamedThreads::GameThread, [WeakThis, Data = MoveTemp(BuiltData)]()&#10;    {&#10;        if (AMyActor* Self = WeakThis.Get())&#10;        {&#10;            Self-&gt;ApplyMeshData(Data);&#10;        }&#10;    });&#10;});</code></pre>
<div class="err-card-foot"><a class="ts-guide-link" href="../../cpp/async-loading-multithreading/index.html">Async Loading &amp; Multithreading →</a></div>
</article>
<article class="err-card" data-stage="Runtime &amp; Crashes" data-search="crash · gc ~60s crash runtime &amp; crashes dangling uobject* crash ~60 seconds after spawn (missing uproperty()) exception_access_violation / invalid uobject pointer after garbage collection pass unreal runs mark-and-sweep garbage collection roughly every 60 seconds. any uobject created with newobject&lt;t&gt;() or createwidget&lt;t&gt;() stored in a raw pointer without uproperty() is invisible to gc and gets destroyed out from under you. annotate every uobject* / tobjectptr&lt;t&gt; member variable (and tarray&lt;tobjectptr&lt;t&gt;&gt;) with uproperty(), or inherit from fgcobject for non-uobject c++ classes. // gc now tracks this object for the lifetime of the owning actor/widget: uproperty() tobjectptr&lt;umyinventorydata&gt; inventorydata; // for non-owning observers, use tweakobjectptr: tweakobjectptr&lt;aactor&gt; observedtarget;">
<div class="err-card-head">
<span class="ts-num">#25</span>
<code class="err-code">CRASH · GC ~60s crash</code>
<span class="err-stage-badge err-stage-runtime">Runtime &amp; Crashes</span>
<button type="button" class="cvar-copy-btn" data-copy-text="// GC now tracks this object for the lifetime of the owning Actor/Widget:&#10;UPROPERTY()&#10;TObjectPtr&lt;UMyInventoryData&gt; InventoryData;&#10;&#10;// For non-owning observers, use TWeakObjectPtr:&#10;TWeakObjectPtr&lt;AActor&gt; ObservedTarget;" aria-label="Copy fix for Dangling UObject* crash ~60 seconds after spawn (missing UPROPERTY())">Copy fix</button>
</div>
<div class="err-title">Dangling UObject* crash ~60 seconds after spawn (missing UPROPERTY())</div>
<div class="err-msg"><code>EXCEPTION_ACCESS_VIOLATION / Invalid UObject pointer after Garbage Collection pass</code></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Why it happens</dt><dd>Unreal runs mark-and-sweep Garbage Collection roughly every 60 seconds. Any UObject created with NewObject&lt;T&gt;() or CreateWidget&lt;T&gt;() stored in a raw pointer without UPROPERTY() is invisible to GC and gets destroyed out from under you.</dd></div>
<div class="ts-row ts-fix"><dt>Exact fix</dt><dd>Annotate every UObject* / TObjectPtr&lt;T&gt; member variable (and TArray&lt;TObjectPtr&lt;T&gt;&gt;) with UPROPERTY(), or inherit from FGCObject for non-UObject C++ classes.</dd></div>
</dl>
<pre class="err-fix-code"><code>// GC now tracks this object for the lifetime of the owning Actor/Widget:&#10;UPROPERTY()&#10;TObjectPtr&lt;UMyInventoryData&gt; InventoryData;&#10;&#10;// For non-owning observers, use TWeakObjectPtr:&#10;TWeakObjectPtr&lt;AActor&gt; ObservedTarget;</code></pre>
<div class="err-card-foot"><a class="ts-guide-link" href="../../cpp/garbage-collection-crash-prevention/index.html">Garbage Collection &amp; Crash Prevention →</a></div>
</article>
<article class="err-card" data-stage="Runtime &amp; Crashes" data-search="fatal · subobject outside ctor runtime &amp; crashes fatal error: createdefaultsubobject called outside of constructor fatal error: newobject with empty name can't be used to create default subobjects / createdefaultsubobject only valid in constructor createdefaultsubobject&lt;t&gt;() is strictly for class construction (cdo/archetype setup). calling it in beginplay(), tick(), or a runtime function triggers an immediate fatal assertion. at runtime, create components with newobject&lt;t&gt;(this), attach them with attachtocomponent(), and call registercomponent() so unreal adds them to the world. ustaticmeshcomponent* newmesh = newobject&lt;ustaticmeshcomponent&gt;(this); newmesh-&gt;setstaticmesh(dynamicasset); newmesh-&gt;attachtocomponent(rootcomponent, fattachmenttransformrules::keeprelativetransform); newmesh-&gt;registercomponent(); // required for runtime-created components!">
<div class="err-card-head">
<span class="ts-num">#26</span>
<code class="err-code">FATAL · Subobject outside ctor</code>
<span class="err-stage-badge err-stage-runtime">Runtime &amp; Crashes</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UStaticMeshComponent* NewMesh = NewObject&lt;UStaticMeshComponent&gt;(this);&#10;NewMesh-&gt;SetStaticMesh(DynamicAsset);&#10;NewMesh-&gt;AttachToComponent(RootComponent, FAttachmentTransformRules::KeepRelativeTransform);&#10;NewMesh-&gt;RegisterComponent(); // REQUIRED for runtime-created components!" aria-label="Copy fix for Fatal error: CreateDefaultSubobject called outside of constructor">Copy fix</button>
</div>
<div class="err-title">Fatal error: CreateDefaultSubobject called outside of constructor</div>
<div class="err-msg"><code>Fatal error: NewObject with empty name can't be used to create default subobjects / CreateDefaultSubobject only valid in constructor</code></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Why it happens</dt><dd>CreateDefaultSubobject&lt;T&gt;() is strictly for class construction (CDO/Archetype setup). Calling it in BeginPlay(), Tick(), or a runtime function triggers an immediate fatal assertion.</dd></div>
<div class="ts-row ts-fix"><dt>Exact fix</dt><dd>At runtime, create components with NewObject&lt;T&gt;(this), attach them with AttachToComponent(), and call RegisterComponent() so Unreal adds them to the world.</dd></div>
</dl>
<pre class="err-fix-code"><code>UStaticMeshComponent* NewMesh = NewObject&lt;UStaticMeshComponent&gt;(this);&#10;NewMesh-&gt;SetStaticMesh(DynamicAsset);&#10;NewMesh-&gt;AttachToComponent(RootComponent, FAttachmentTransformRules::KeepRelativeTransform);&#10;NewMesh-&gt;RegisterComponent(); // REQUIRED for runtime-created components!</code></pre>
<div class="err-card-foot"><a class="ts-guide-link" href="../../cpp/architecture-and-lifecycle/index.html">Actor &amp; Component Lifecycle →</a></div>
</article>
<article class="err-card" data-stage="Runtime &amp; Crashes" data-search="crash · adddynamic delegate runtime &amp; crashes adddynamic delegate crash, signature mismatch, or duplicate binding assertion failed: !isalreadybound(...) / ufunction required for adddynamic dynamic delegates (oncomponentbeginoverlap, onclicked) require the callback to be marked ufunction() with the exact parameter list. binding in onconstruction or beginplay twice without unbinding triggers an already-bound check. mark the handler ufunction(), match the delegate's exact signature, bind in beginplay (or nativeconstruct for umg), and use adduniquedynamic (or removedynamic in endplay/nativedestruct). // in .h: ufunction() void handleoverlap(uprimitivecomponent* overlappedcomp, aactor* otheractor, uprimitivecomponent* othercomp, int32 otherbodyindex, bool bfromsweep, const fhitresult&amp; sweepresult); // in .cpp (beginplay): triggerbox-&gt;oncomponentbeginoverlap.adduniquedynamic(this, &amp;amyactor::handleoverlap);">
<div class="err-card-head">
<span class="ts-num">#27</span>
<code class="err-code">CRASH · AddDynamic delegate</code>
<span class="err-stage-badge err-stage-runtime">Runtime &amp; Crashes</span>
<button type="button" class="cvar-copy-btn" data-copy-text="// In .h:&#10;UFUNCTION()&#10;void HandleOverlap(UPrimitiveComponent* OverlappedComp, AActor* OtherActor,&#10;    UPrimitiveComponent* OtherComp, int32 OtherBodyIndex,&#10;    bool bFromSweep, const FHitResult&amp; SweepResult);&#10;&#10;// In .cpp (BeginPlay):&#10;TriggerBox-&gt;OnComponentBeginOverlap.AddUniqueDynamic(this, &amp;AMyActor::HandleOverlap);" aria-label="Copy fix for AddDynamic delegate crash, signature mismatch, or duplicate binding">Copy fix</button>
</div>
<div class="err-title">AddDynamic delegate crash, signature mismatch, or duplicate binding</div>
<div class="err-msg"><code>Assertion failed: !IsAlreadyBound(...) / UFUNCTION required for AddDynamic</code></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Why it happens</dt><dd>Dynamic delegates (OnComponentBeginOverlap, OnClicked) require the callback to be marked UFUNCTION() with the exact parameter list. Binding in OnConstruction or BeginPlay twice without unbinding triggers an already-bound check.</dd></div>
<div class="ts-row ts-fix"><dt>Exact fix</dt><dd>Mark the handler UFUNCTION(), match the delegate's exact signature, bind in BeginPlay (or NativeConstruct for UMG), and use AddUniqueDynamic (or RemoveDynamic in EndPlay/NativeDestruct).</dd></div>
</dl>
<pre class="err-fix-code"><code>// In .h:&#10;UFUNCTION()&#10;void HandleOverlap(UPrimitiveComponent* OverlappedComp, AActor* OtherActor,&#10;    UPrimitiveComponent* OtherComp, int32 OtherBodyIndex,&#10;    bool bFromSweep, const FHitResult&amp; SweepResult);&#10;&#10;// In .cpp (BeginPlay):&#10;TriggerBox-&gt;OnComponentBeginOverlap.AddUniqueDynamic(this, &amp;AMyActor::HandleOverlap);</code></pre>
<div class="err-card-foot"><a class="ts-guide-link" href="../../cpp/delegates-interfaces/index.html">Delegates &amp; Interfaces →</a></div>
</article>
<article class="err-card" data-stage="Runtime &amp; Crashes" data-search="assert · check() vs ensure() runtime &amp; crashes assertion / ensure condition failed — choosing check() vs ensure() vs ensuremsgf() ensure condition failed: weaponmesh != nullptr [file:...\myweapon.cpp] [line:42] check() hard-crashes the editor/game immediately on failure, whereas ensure() logs a callstack once and lets execution continue so you can handle the error gracefully. use if (!ensuremsgf(ptr != nullptr, text(&quot;...&quot;))) { return; } for recoverable designer/data mistakes, and reserve check() only for unrecoverable invariants. never put side effects inside check()/ensure() because they compile out in shipping! // safe in editor and shipping (no side effects inside ensure): if (!ensuremsgf(isvalid(weapondata), text(&quot;%s is missing weapondata asset&quot;), *getname())) { return; }">
<div class="err-card-head">
<span class="ts-num">#28</span>
<code class="err-code">ASSERT · check() vs ensure()</code>
<span class="err-stage-badge err-stage-runtime">Runtime &amp; Crashes</span>
<button type="button" class="cvar-copy-btn" data-copy-text="// Safe in Editor AND Shipping (no side effects inside ensure):&#10;if (!ensureMsgf(IsValid(WeaponData), TEXT(&quot;%s is missing WeaponData asset&quot;), *GetName()))&#10;{&#10;    return;&#10;}" aria-label="Copy fix for Assertion / Ensure condition failed — choosing check() vs ensure() vs ensureMsgf()">Copy fix</button>
</div>
<div class="err-title">Assertion / Ensure condition failed — choosing check() vs ensure() vs ensureMsgf()</div>
<div class="err-msg"><code>Ensure condition failed: WeaponMesh != nullptr [File:...\MyWeapon.cpp] [Line:42]</code></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Why it happens</dt><dd>check() hard-crashes the Editor/game immediately on failure, whereas ensure() logs a callstack once and lets execution continue so you can handle the error gracefully.</dd></div>
<div class="ts-row ts-fix"><dt>Exact fix</dt><dd>Use if (!ensureMsgf(Ptr != nullptr, TEXT(&quot;...&quot;))) { return; } for recoverable designer/data mistakes, and reserve check() only for unrecoverable invariants. Never put side effects inside check()/ensure() because they compile out in Shipping!</dd></div>
</dl>
<pre class="err-fix-code"><code>// Safe in Editor AND Shipping (no side effects inside ensure):&#10;if (!ensureMsgf(IsValid(WeaponData), TEXT("%s is missing WeaponData asset"), *GetName()))&#10;{&#10;    return;&#10;}</code></pre>
<div class="err-card-foot"><a class="ts-guide-link" href="../../build/debugging-troubleshooting/index.html">Debugging &amp; Common Errors →</a></div>
</article>
<article class="err-card" data-stage="Runtime &amp; Crashes" data-search="runtime · accessed none / isvalid runtime &amp; crashes accessed none or pending-kill actor crash (ptr != nullptr vs isvalid(ptr)) blueprint runtime error: &quot;accessed none trying to read property targetactor&quot; after destroy() is called on an aactor, its c++ pointer remains non-null until the next gc sweep. checking if (targetactor != nullptr) still passes on a destroyed/pending-kill actor! always use isvalid(targetactor) in c++ (which checks both non-null and not pendingkill/garbage) instead of a bare nullptr check. // always prefer isvalid() for uobjects and aactors: if (isvalid(targetactor)) { const fvector targetloc = targetactor-&gt;getactorlocation(); aimat(targetloc); }">
<div class="err-card-head">
<span class="ts-num">#29</span>
<code class="err-code">RUNTIME · Accessed None / IsValid</code>
<span class="err-stage-badge err-stage-runtime">Runtime &amp; Crashes</span>
<button type="button" class="cvar-copy-btn" data-copy-text="// Always prefer IsValid() for UObjects and AActors:&#10;if (IsValid(TargetActor))&#10;{&#10;    const FVector TargetLoc = TargetActor-&gt;GetActorLocation();&#10;    AimAt(TargetLoc);&#10;}" aria-label="Copy fix for Accessed None or pending-kill Actor crash (Ptr != nullptr vs IsValid(Ptr))">Copy fix</button>
</div>
<div class="err-title">Accessed None or pending-kill Actor crash (Ptr != nullptr vs IsValid(Ptr))</div>
<div class="err-msg"><code>Blueprint Runtime Error: &quot;Accessed None trying to read property TargetActor&quot;</code></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Why it happens</dt><dd>After Destroy() is called on an AActor, its C++ pointer remains non-null until the next GC sweep. Checking if (TargetActor != nullptr) still passes on a destroyed/pending-kill Actor!</dd></div>
<div class="ts-row ts-fix"><dt>Exact fix</dt><dd>Always use IsValid(TargetActor) in C++ (which checks both non-null and not PendingKill/Garbage) instead of a bare nullptr check.</dd></div>
</dl>
<pre class="err-fix-code"><code>// Always prefer IsValid() for UObjects and AActors:&#10;if (IsValid(TargetActor))&#10;{&#10;    const FVector TargetLoc = TargetActor-&gt;GetActorLocation();&#10;    AimAt(TargetLoc);&#10;}</code></pre>
<div class="err-card-foot"><a class="ts-guide-link" href="../../cpp/garbage-collection-crash-prevention/index.html">Garbage Collection &amp; Crash Prevention →</a></div>
</article>
<article class="err-card" data-stage="Runtime &amp; Crashes" data-search="crash · tarray bounds runtime &amp; crashes array index out of bounds or mutating tarray during range-for iteration assertion failed: (index &gt;= 0) &amp; (index &lt; arraynum) [array index out of bounds: 5 from an array of size 5] accessing myarray[i] without checking myarray.isvalidindex(i), or calling add()/remove() on a tarray inside a range-based for loop (which invalidates iterators and triggers checkinvariants). validate indices with isvalidindex(i), and remove elements safely using removeallswap / removeall or a reverse index loop (for (int32 i = arr.num() - 1; i &gt;= 0; --i)). // safe index check: if (inventory.isvalidindex(slotindex)) { useitem(inventory[slotindex]); } // safe removal while iterating: activeprojectiles.removeallswap([](const tobjectptr&lt;aactor&gt;&amp; proj) { return !isvalid(proj); });">
<div class="err-card-head">
<span class="ts-num">#30</span>
<code class="err-code">CRASH · TArray bounds</code>
<span class="err-stage-badge err-stage-runtime">Runtime &amp; Crashes</span>
<button type="button" class="cvar-copy-btn" data-copy-text="// Safe index check:&#10;if (Inventory.IsValidIndex(SlotIndex))&#10;{&#10;    UseItem(Inventory[SlotIndex]);&#10;}&#10;&#10;// Safe removal while iterating:&#10;ActiveProjectiles.RemoveAllSwap([](const TObjectPtr&lt;AActor&gt;&amp; Proj)&#10;{&#10;    return !IsValid(Proj);&#10;});" aria-label="Copy fix for Array index out of bounds or mutating TArray during range-for iteration">Copy fix</button>
</div>
<div class="err-title">Array index out of bounds or mutating TArray during range-for iteration</div>
<div class="err-msg"><code>Assertion failed: (Index &gt;= 0) &amp; (Index &lt; ArrayNum) [Array index out of bounds: 5 from an array of size 5]</code></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Why it happens</dt><dd>Accessing MyArray[i] without checking MyArray.IsValidIndex(i), or calling Add()/Remove() on a TArray inside a range-based for loop (which invalidates iterators and triggers CheckInvariants).</dd></div>
<div class="ts-row ts-fix"><dt>Exact fix</dt><dd>Validate indices with IsValidIndex(i), and remove elements safely using RemoveAllSwap / RemoveAll or a reverse index loop (for (int32 i = Arr.Num() - 1; i &gt;= 0; --i)).</dd></div>
</dl>
<pre class="err-fix-code"><code>// Safe index check:&#10;if (Inventory.IsValidIndex(SlotIndex))&#10;{&#10;    UseItem(Inventory[SlotIndex]);&#10;}&#10;&#10;// Safe removal while iterating:&#10;ActiveProjectiles.RemoveAllSwap([](const TObjectPtr&lt;AActor&gt;&amp; Proj)&#10;{&#10;    return !IsValid(Proj);&#10;});</code></pre>
<div class="err-card-foot"><a class="ts-guide-link" href="../../cpp/strings-containers-memory/index.html">Strings, Containers &amp; Memory →</a></div>
</article>
<article class="err-card" data-stage="UMG &amp; Blueprints" data-search="umg · bindwidget mismatch umg &amp; blueprints bindwidget blueprint compile error — widget name or type mismatch error: a required widget binding &quot;scoretext&quot; of type textblock was not found a c++ uuserwidget declared uproperty(meta=(bindwidget)) tobjectptr&lt;utextblock&gt; scoretext, and the child widget blueprint either lacks a widget named exactly 'scoretext' or uses a different widget class (e.g., urichtextblock). open the widget blueprint designer, rename the widget to match the c++ variable name character-for-character, ensure its class matches (or switch the c++ binding to bindwidgetoptional if optional), and recompile the blueprint. // in myhudwidget.h: uproperty(meta = (bindwidget)) tobjectptr&lt;utextblock&gt; scoretext; // must exist &amp; be textblock in wbp uproperty(meta = (bindwidgetoptional)) tobjectptr&lt;utextblock&gt; combobadgetext; // optional in wbp; null-check in c++">
<div class="err-card-head">
<span class="ts-num">#31</span>
<code class="err-code">UMG · BindWidget mismatch</code>
<span class="err-stage-badge err-stage-umg">UMG &amp; Blueprints</span>
<button type="button" class="cvar-copy-btn" data-copy-text="// In MyHUDWidget.h:&#10;UPROPERTY(meta = (BindWidget))&#10;TObjectPtr&lt;UTextBlock&gt; ScoreText;         // Must exist &amp; be TextBlock in WBP&#10;&#10;UPROPERTY(meta = (BindWidgetOptional))&#10;TObjectPtr&lt;UTextBlock&gt; ComboBadgeText;    // Optional in WBP; null-check in C++" aria-label="Copy fix for BindWidget Blueprint compile error — widget name or type mismatch">Copy fix</button>
</div>
<div class="err-title">BindWidget Blueprint compile error — widget name or type mismatch</div>
<div class="err-msg"><code>Error: A required widget binding &quot;ScoreText&quot; of type TextBlock was not found</code></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Why it happens</dt><dd>A C++ UUserWidget declared UPROPERTY(meta=(BindWidget)) TObjectPtr&lt;UTextBlock&gt; ScoreText, and the child Widget Blueprint either lacks a widget named exactly 'ScoreText' or uses a different widget class (e.g., URichTextBlock).</dd></div>
<div class="ts-row ts-fix"><dt>Exact fix</dt><dd>Open the Widget Blueprint Designer, rename the widget to match the C++ variable name character-for-character, ensure its class matches (or switch the C++ binding to BindWidgetOptional if optional), and recompile the Blueprint.</dd></div>
</dl>
<pre class="err-fix-code"><code>// In MyHUDWidget.h:&#10;UPROPERTY(meta = (BindWidget))&#10;TObjectPtr&lt;UTextBlock&gt; ScoreText;         // Must exist &amp; be TextBlock in WBP&#10;&#10;UPROPERTY(meta = (BindWidgetOptional))&#10;TObjectPtr&lt;UTextBlock&gt; ComboBadgeText;    // Optional in WBP; null-check in C++</code></pre>
<div class="err-card-foot"><a class="ts-guide-link" href="../../audio-ui/umg-gui-mastery/index.html">UMG GUI Mastery →</a></div>
</article>
<article class="err-card" data-stage="UMG &amp; Blueprints" data-search="umg · input mode stuck umg &amp; blueprints widget not clickable, or mouse cursor stays hidden / trapped after opening menu clicks pass through ui to the viewport, or camera stays locked after closing pause menu addtoviewport() draws a widget on screen, but does not switch the playercontroller's input mode or show the mouse cursor. conversely, forgetting to restore finputmodegameonly leaves the player stuck in ui mode. set finputmodegameandui (or finputmodeuionly) + pc-&gt;setshowmousecursor(true) when opening a menu, and restore finputmodegameonly + pc-&gt;setshowmousecursor(false) when closing it. // opening a menu in c++: if (aplayercontroller* pc = getowningplayer()) { finputmodegameandui mode; mode.setwidgettofocus(takewidget()); mode.setlockmousetoviewportbehavior(emouselockmode::donotlock); pc-&gt;setinputmode(mode); pc-&gt;setshowmousecursor(true); } // closing the menu: // pc-&gt;setinputmode(finputmodegameonly()); // pc-&gt;setshowmousecursor(false);">
<div class="err-card-head">
<span class="ts-num">#32</span>
<code class="err-code">UMG · Input Mode stuck</code>
<span class="err-stage-badge err-stage-umg">UMG &amp; Blueprints</span>
<button type="button" class="cvar-copy-btn" data-copy-text="// Opening a menu in C++:&#10;if (APlayerController* PC = GetOwningPlayer())&#10;{&#10;    FInputModeGameAndUI Mode;&#10;    Mode.SetWidgetToFocus(TakeWidget());&#10;    Mode.SetLockMouseToViewportBehavior(EMouseLockMode::DoNotLock);&#10;    PC-&gt;SetInputMode(Mode);&#10;    PC-&gt;SetShowMouseCursor(true);&#10;}&#10;&#10;// Closing the menu:&#10;// PC-&gt;SetInputMode(FInputModeGameOnly());&#10;// PC-&gt;SetShowMouseCursor(false);" aria-label="Copy fix for Widget not clickable, or mouse cursor stays hidden / trapped after opening menu">Copy fix</button>
</div>
<div class="err-title">Widget not clickable, or mouse cursor stays hidden / trapped after opening menu</div>
<div class="err-msg"><code>Clicks pass through UI to the viewport, or camera stays locked after closing pause menu</code></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Why it happens</dt><dd>AddToViewport() draws a widget on screen, but does NOT switch the PlayerController's Input Mode or show the mouse cursor. Conversely, forgetting to restore FInputModeGameOnly leaves the player stuck in UI mode.</dd></div>
<div class="ts-row ts-fix"><dt>Exact fix</dt><dd>Set FInputModeGameAndUI (or FInputModeUIOnly) + PC-&gt;SetShowMouseCursor(true) when opening a menu, and restore FInputModeGameOnly + PC-&gt;SetShowMouseCursor(false) when closing it.</dd></div>
</dl>
<pre class="err-fix-code"><code>// Opening a menu in C++:&#10;if (APlayerController* PC = GetOwningPlayer())&#10;{&#10;    FInputModeGameAndUI Mode;&#10;    Mode.SetWidgetToFocus(TakeWidget());&#10;    Mode.SetLockMouseToViewportBehavior(EMouseLockMode::DoNotLock);&#10;    PC-&gt;SetInputMode(Mode);&#10;    PC-&gt;SetShowMouseCursor(true);&#10;}&#10;&#10;// Closing the menu:&#10;// PC-&gt;SetInputMode(FInputModeGameOnly());&#10;// PC-&gt;SetShowMouseCursor(false);</code></pre>
<div class="err-card-foot"><a class="ts-guide-link" href="../../audio-ui/umg-gui-mastery/index.html">UMG GUI Mastery →</a></div>
</article>
<article class="err-card" data-stage="UMG &amp; Blueprints" data-search="bp · reinst_ corruption umg &amp; blueprints hot reload / live coding reinst_ blueprint corruption error: cannot cast 'bp_player_c' to 'reinst_mycharacter_c_0' / blueprint pins disconnected a blueprint was saved while pointing at a transient reinst_ class created by live coding or hot reload after a header change. close the editor without saving corrupted assets, delete binaries/ and intermediate/, do a clean development editor build from your ide, reopen the editor, and run file → refresh all nodes + compile &amp; save on affected blueprints. # clean rebuild steps (run with unreal editor closed): # 1. delete binaries/ and intermediate/ in your project folder # 2. right-click yourproject.uproject -&gt; generate visual studio project files # 3. build &quot;development editor&quot; in visual studio / rider # 4. reopen editor -&gt; compile &amp; save affected blueprints">
<div class="err-card-head">
<span class="ts-num">#33</span>
<code class="err-code">BP · REINST_ corruption</code>
<span class="err-stage-badge err-stage-umg">UMG &amp; Blueprints</span>
<button type="button" class="cvar-copy-btn" data-copy-text="# Clean rebuild steps (run with Unreal Editor CLOSED):&#10;# 1. Delete Binaries/ and Intermediate/ in your project folder&#10;# 2. Right-click YourProject.uproject -&gt; Generate Visual Studio project files&#10;# 3. Build &quot;Development Editor&quot; in Visual Studio / Rider&#10;# 4. Reopen Editor -&gt; Compile &amp; Save affected Blueprints" aria-label="Copy fix for Hot Reload / Live Coding REINST_ Blueprint corruption">Copy fix</button>
</div>
<div class="err-title">Hot Reload / Live Coding REINST_ Blueprint corruption</div>
<div class="err-msg"><code>Error: Cannot cast 'BP_Player_C' to 'REINST_MyCharacter_C_0' / Blueprint pins disconnected</code></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Why it happens</dt><dd>A Blueprint was saved while pointing at a transient REINST_ class created by Live Coding or Hot Reload after a header change.</dd></div>
<div class="ts-row ts-fix"><dt>Exact fix</dt><dd>Close the Editor without saving corrupted assets, delete Binaries/ and Intermediate/, do a clean Development Editor build from your IDE, reopen the Editor, and run File → Refresh All Nodes + Compile &amp; Save on affected Blueprints.</dd></div>
</dl>
<pre class="err-fix-code"><code># Clean rebuild steps (run with Unreal Editor CLOSED):&#10;# 1. Delete Binaries/ and Intermediate/ in your project folder&#10;# 2. Right-click YourProject.uproject -&gt; Generate Visual Studio project files&#10;# 3. Build "Development Editor" in Visual Studio / Rider&#10;# 4. Reopen Editor -&gt; Compile &amp; Save affected Blueprints</code></pre>
<div class="err-card-foot"><a class="ts-guide-link" href="../../build/how-cpp-and-blueprints-compile/index.html">How C++ &amp; Blueprints Compile →</a></div>
</article>
<article class="err-card" data-stage="UMG &amp; Blueprints" data-search="ini · core redirect umg &amp; blueprints blueprint parent class or property lost after renaming a c++ class, struct, or property warning: failed to load '/script/mygame.oldclassname': can't find file / blueprint has invalid parent class serialized .uasset files store the exact /script/modulename.classname path of their c++ parent and properties. renaming a c++ class or moving it to another module breaks those asset references unless redirected. add a [coreredirects] entry in config/defaultengine.ini mapping the old c++ name to the new name, open and re-save affected blueprints, and keep the redirect until all assets are resaved. ; in config/defaultengine.ini: [coreredirects] +classredirects=(oldname=&quot;/script/mygame.oldenemyactor&quot;,newname=&quot;/script/mygame.enemycharacterbase&quot;) +propertyredirects=(oldname=&quot;enemycharacterbase.hp&quot;,newname=&quot;enemycharacterbase.maxhealth&quot;)">
<div class="err-card-head">
<span class="ts-num">#34</span>
<code class="err-code">INI · Core Redirect</code>
<span class="err-stage-badge err-stage-umg">UMG &amp; Blueprints</span>
<button type="button" class="cvar-copy-btn" data-copy-text="; In Config/DefaultEngine.ini:&#10;[CoreRedirects]&#10;+ClassRedirects=(OldName=&quot;/Script/MyGame.OldEnemyActor&quot;,NewName=&quot;/Script/MyGame.EnemyCharacterBase&quot;)&#10;+PropertyRedirects=(OldName=&quot;EnemyCharacterBase.HP&quot;,NewName=&quot;EnemyCharacterBase.MaxHealth&quot;)" aria-label="Copy fix for Blueprint parent class or property lost after renaming a C++ class, struct, or property">Copy fix</button>
</div>
<div class="err-title">Blueprint parent class or property lost after renaming a C++ class, struct, or property</div>
<div class="err-msg"><code>Warning: Failed to load '/Script/MyGame.OldClassName': Can't find file / Blueprint has invalid parent class</code></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Why it happens</dt><dd>Serialized .uasset files store the exact /Script/ModuleName.ClassName path of their C++ parent and properties. Renaming a C++ class or moving it to another module breaks those asset references unless redirected.</dd></div>
<div class="ts-row ts-fix"><dt>Exact fix</dt><dd>Add a [CoreRedirects] entry in Config/DefaultEngine.ini mapping the old C++ name to the new name, open and re-save affected Blueprints, and keep the redirect until all assets are resaved.</dd></div>
</dl>
<pre class="err-fix-code"><code>; In Config/DefaultEngine.ini:&#10;[CoreRedirects]&#10;+ClassRedirects=(OldName="/Script/MyGame.OldEnemyActor",NewName="/Script/MyGame.EnemyCharacterBase")&#10;+PropertyRedirects=(OldName="EnemyCharacterBase.HP",NewName="EnemyCharacterBase.MaxHealth")</code></pre>
<div class="err-card-foot"><a class="ts-guide-link" href="../../cpp/cpp-and-blueprints-together/index.html">C++ &amp; Blueprints Together →</a></div>
</article>
<article class="err-card" data-stage="UMG &amp; Blueprints" data-search="bp · hidden c++ symbol umg &amp; blueprints blueprint cannot see c++ class, function, or property in context menu function or variable does not appear in blueprint search / my blueprint panel a c++ member is either missing blueprintcallable/blueprintpure (for functions), missing blueprintreadwrite/blueprintreadonly (for properties), missing blueprinttype/blueprintable on the uclass/ustruct, or is private without meta=(allowprivateaccess=&quot;true&quot;). add the appropriate blueprint specifier and a category=&quot;...&quot; string, close the editor, and rebuild from your ide so uht regenerates reflection metadata. uclass(blueprintable, blueprinttype) class mygame_api amyinteractable : public aactor { generated_body() public: uproperty(editanywhere, blueprintreadwrite, category = &quot;interaction&quot;) bool bislocked = false; ufunction(blueprintcallable, category = &quot;interaction&quot;) void unlock(); };">
<div class="err-card-head">
<span class="ts-num">#35</span>
<code class="err-code">BP · Hidden C++ symbol</code>
<span class="err-stage-badge err-stage-umg">UMG &amp; Blueprints</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UCLASS(Blueprintable, BlueprintType)&#10;class MYGAME_API AMyInteractable : public AActor&#10;{&#10;    GENERATED_BODY()&#10;public:&#10;    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = &quot;Interaction&quot;)&#10;    bool bIsLocked = false;&#10;&#10;    UFUNCTION(BlueprintCallable, Category = &quot;Interaction&quot;)&#10;    void Unlock();&#10;};" aria-label="Copy fix for Blueprint cannot see C++ class, function, or property in context menu">Copy fix</button>
</div>
<div class="err-title">Blueprint cannot see C++ class, function, or property in context menu</div>
<div class="err-msg"><code>Function or variable does not appear in Blueprint search / My Blueprint panel</code></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Why it happens</dt><dd>A C++ member is either missing BlueprintCallable/BlueprintPure (for functions), missing BlueprintReadWrite/BlueprintReadOnly (for properties), missing BlueprintType/Blueprintable on the UCLASS/USTRUCT, or is private without meta=(AllowPrivateAccess=&quot;true&quot;).</dd></div>
<div class="ts-row ts-fix"><dt>Exact fix</dt><dd>Add the appropriate Blueprint specifier and a Category=&quot;...&quot; string, close the Editor, and rebuild from your IDE so UHT regenerates reflection metadata.</dd></div>
</dl>
<pre class="err-fix-code"><code>UCLASS(Blueprintable, BlueprintType)&#10;class MYGAME_API AMyInteractable : public AActor&#10;{&#10;    GENERATED_BODY()&#10;public:&#10;    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Interaction")&#10;    bool bIsLocked = false;&#10;&#10;    UFUNCTION(BlueprintCallable, Category = "Interaction")&#10;    void Unlock();&#10;};</code></pre>
<div class="err-card-foot"><a class="ts-guide-link" href="../../reference/specifier-finder/index.html">Specifier Finder →</a></div>
</article>
<article class="err-card" data-stage="UMG &amp; Blueprints" data-search="umg · invisible / 0x0 widget umg &amp; blueprints umg widget is invisible, clipped to 0x0, or ignores layout anchors widget created via createwidget&lt;t&gt;() never appears on screen or collapses to zero size either addtoviewport() was never called, the widget's visibility is collapsed/hidden, or its parent panel slot (e.g., canvaspanelslot size or horizontalbox fill/auto rule) collapses it to 0×0. call addtoviewport() on the created widget, verify visibility is visible or selfhittestinvisible, and inspect the live hierarchy with widget reflector (tools → debug → widget reflector) to check desired size and slot geometry. if (aplayercontroller* pc = getworld()-&gt;getfirstplayercontroller()) { hudwidget = createwidget&lt;umyhudwidget&gt;(pc, hudwidgetclass); if (hudwidget) { hudwidget-&gt;addtoviewport(0); // zorder = 0 hudwidget-&gt;setvisibility(eslatevisibility::selfhittestinvisible); } }">
<div class="err-card-head">
<span class="ts-num">#36</span>
<code class="err-code">UMG · Invisible / 0x0 widget</code>
<span class="err-stage-badge err-stage-umg">UMG &amp; Blueprints</span>
<button type="button" class="cvar-copy-btn" data-copy-text="if (APlayerController* PC = GetWorld()-&gt;GetFirstPlayerController())&#10;{&#10;    HUDWidget = CreateWidget&lt;UMyHUDWidget&gt;(PC, HUDWidgetClass);&#10;    if (HUDWidget)&#10;    {&#10;        HUDWidget-&gt;AddToViewport(0); // ZOrder = 0&#10;        HUDWidget-&gt;SetVisibility(ESlateVisibility::SelfHitTestInvisible);&#10;    }&#10;}" aria-label="Copy fix for UMG widget is invisible, clipped to 0x0, or ignores layout anchors">Copy fix</button>
</div>
<div class="err-title">UMG widget is invisible, clipped to 0x0, or ignores layout anchors</div>
<div class="err-msg"><code>Widget created via CreateWidget&lt;T&gt;() never appears on screen or collapses to zero size</code></div>
<dl class="ts-details">
<div class="ts-row ts-cause"><dt>Why it happens</dt><dd>Either AddToViewport() was never called, the widget's Visibility is Collapsed/Hidden, or its parent panel Slot (e.g., CanvasPanelSlot size or HorizontalBox Fill/Auto rule) collapses it to 0×0.</dd></div>
<div class="ts-row ts-fix"><dt>Exact fix</dt><dd>Call AddToViewport() on the created widget, verify Visibility is Visible or SelfHitTestInvisible, and inspect the live hierarchy with Widget Reflector (Tools → Debug → Widget Reflector) to check Desired Size and Slot geometry.</dd></div>
</dl>
<pre class="err-fix-code"><code>if (APlayerController* PC = GetWorld()-&gt;GetFirstPlayerController())&#10;{&#10;    HUDWidget = CreateWidget&lt;UMyHUDWidget&gt;(PC, HUDWidgetClass);&#10;    if (HUDWidget)&#10;    {&#10;        HUDWidget-&gt;AddToViewport(0); // ZOrder = 0&#10;        HUDWidget-&gt;SetVisibility(ESlateVisibility::SelfHitTestInvisible);&#10;    }&#10;}</code></pre>
<div class="err-card-foot"><a class="ts-guide-link" href="../../audio-ui/umg-gui-mastery/index.html">UMG GUI Mastery →</a></div>
</article>
  </div>
  <div class="tool-empty" data-err-empty hidden>No decoded errors matched your query. Try searching a shorter keyword (like <code>LNK2019</code>, <code>UPROPERTY</code>, or <code>GetWorld</code>) or switching the stage filter back to <strong>All</strong>.</div>
</div>

## Fast 4-Step Triage: Which Tool Actually Failed?

Reading the **first** error in your Output Log tells you which stage failed—ignore the cascade of follow-up errors underneath:

1. **UHT (`UnrealHeaderTool`) failed:** The error mentions `UCLASS`, `UPROPERTY`, `UFUNCTION`, `.generated.h`, or `Unrecognized type`. Fix your header macros first—the C++ compiler hasn't even run yet.
2. **C++ Compiler (`C2027`, `C2664`, `C4458`) failed:** Missing `#include` in `.cpp`, `TObjectPtr` / `FText` conversion mismatch, or parameter shadowing.
3. **Linker (`LNK2019`, `LNK2001`, `LNK2005`) failed:** Code compiled, but a module is missing from `Build.cs`, a class lacks `YOURMODULE_API`, or a declared function has no `.cpp` definition.
4. **Runtime Crash / Ensure:** Check the top 3 frames of the callstack in `Saved/Crashes/`—most UE C++ crashes are a null `GetWorld()` in a constructor, a missing `UPROPERTY()` GC root, an off-Game-Thread UObject call, or a pending-kill `AActor` checked with `!= nullptr` instead of `IsValid()`.

## Where to go next

- [How C++ & Blueprints Compile Into a Build](doc:build/how-cpp-and-blueprints-compile) — full UHT → UBT → Linker → Live Coding pipeline explained.
- [Debugging & Common Errors](doc:build/debugging-troubleshooting) — logs, `Saved/Crashes`, PDB symbols, and Visual Studio / Rider debugging.
- [UE 5.9 Troubleshooting Matrix](doc:build/troubleshooting-matrix) — visual, rendering, Lumen, Nanite, packaging, and networking symptom lookup.
- [UE 5.9 Specifier Finder](doc:reference/specifier-finder) — interactive lookup for `UPROPERTY`, `UFUNCTION`, `UCLASS`, `USTRUCT`, and `meta=(...)` specifiers.
