---
title: "UE 5.9 UPROPERTY / UFUNCTION / UCLASS / USTRUCT Specifier Finder"
navTitle: "Specifier Finder"
description: "Interactive, searchable UE 5.9 reference for UPROPERTY, UFUNCTION, UCLASS, USTRUCT, UENUM, and meta=(...) specifiers with plain-English explanations, common gotchas, and copyable C++ snippets."
section: reference
order: 5
level: Intermediate
tags: [uproperty, ufunction, uclass, ustruct, uenum, meta, reflection, specifiers, cpp, blueprints, reference]
updated: "2026-12-28"
badge: "Interactive"
official:
  - title: "Property Specifiers in Unreal Engine 5.9"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/unreal-engine-uproperties?application_version=5.9"
  - title: "Function Specifiers in Unreal Engine 5.9"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/ufunctions-in-unreal-engine?application_version=5.9"
  - title: "Class Specifiers in Unreal Engine 5.9"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/class-specifiers?application_version=5.9"
  - title: "Metadata Specifiers in Unreal Engine 5.9"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/metadata-specifiers-in-unreal-engine?application_version=5.9"
---

Use this interactive finder to search and filter **70 verified Unreal Engine 5.9 reflection specifiers** across `UPROPERTY`, `UFUNCTION`, `UCLASS`, `USTRUCT`, `UENUM`, and `meta=(...)`. Filter by macro or topic, search by keyword or gotcha (like `BindWidget`, `OnRep`, `component`, or `private`), and click **Copy snippet** to paste ready-to-compile UE 5.9 C++ directly into your header.

<div class="interactive-tool spec-finder" data-spec-finder>
  <div class="tool-toolbar">
    <div class="tool-search-wrap">
      <input type="search" class="tool-search" data-spec-search placeholder="Search specifier, macro, or use case (e.g. BindWidget, EditAnywhere, Server, OnRep, ClampMin)…" aria-label="Search UE 5.9 reflection specifiers" autocomplete="off">
    </div>
    <div class="tool-count" data-spec-count aria-live="polite">Showing <strong>70</strong> of 70 specifiers</div>
  </div>
  <div class="spec-filter-group">
    <span class="spec-filter-label">Macro</span>
    <div class="cvar-pills" role="group" aria-label="Filter by reflection macro">
      <button type="button" class="cvar-pill active" data-spec-macro="All" aria-pressed="true">All <span class="cvar-pill-count">70</span></button>
      <button type="button" class="cvar-pill" data-spec-macro="UPROPERTY" aria-pressed="false">UPROPERTY <span class="cvar-pill-count">22</span></button>
      <button type="button" class="cvar-pill" data-spec-macro="UFUNCTION" aria-pressed="false">UFUNCTION <span class="cvar-pill-count">15</span></button>
      <button type="button" class="cvar-pill" data-spec-macro="UCLASS" aria-pressed="false">UCLASS <span class="cvar-pill-count">12</span></button>
      <button type="button" class="cvar-pill" data-spec-macro="USTRUCT / UENUM" aria-pressed="false">USTRUCT / UENUM <span class="cvar-pill-count">5</span></button>
      <button type="button" class="cvar-pill" data-spec-macro="meta=(...)" aria-pressed="false">meta=(...) <span class="cvar-pill-count">16</span></button>
    </div>
  </div>
  <div class="spec-filter-group">
    <span class="spec-filter-label">Topic</span>
    <div class="cvar-pills" role="group" aria-label="Filter by topic">
      <button type="button" class="cvar-pill spec-tag-pill active" data-spec-tag="All" aria-pressed="true">All Topics <span class="cvar-pill-count">70</span></button>
      <button type="button" class="cvar-pill spec-tag-pill" data-spec-tag="Editor &amp; Details" aria-pressed="false">Editor &amp; Details <span class="cvar-pill-count">25</span></button>
      <button type="button" class="cvar-pill spec-tag-pill" data-spec-tag="Blueprints" aria-pressed="false">Blueprints <span class="cvar-pill-count">19</span></button>
      <button type="button" class="cvar-pill spec-tag-pill" data-spec-tag="Networking" aria-pressed="false">Networking <span class="cvar-pill-count">11</span></button>
      <button type="button" class="cvar-pill spec-tag-pill" data-spec-tag="UMG &amp; Slate" aria-pressed="false">UMG &amp; Slate <span class="cvar-pill-count">3</span></button>
      <button type="button" class="cvar-pill spec-tag-pill" data-spec-tag="Serialization &amp; Config" aria-pressed="false">Serialization &amp; Config <span class="cvar-pill-count">6</span></button>
      <button type="button" class="cvar-pill spec-tag-pill" data-spec-tag="API &amp; Lifecycle" aria-pressed="false">API &amp; Lifecycle <span class="cvar-pill-count">6</span></button>
    </div>
  </div>
  <div class="spec-list" data-spec-list>
<div class="spec-card" data-macro="UPROPERTY" data-tag="Editor &amp; Details" data-search="editanywhere uproperty editor &amp; details allows editing the property value in both blueprint class defaults (archetypes) and placed level instances. never use editanywhere on a tobjectptr&lt;uactorcomponent&gt; subobject—it lets designers replace the component pointer itself. use visibleanywhere for components instead. uproperty(editanywhere, blueprintreadwrite, category = &quot;combat&quot;) float basedamage = 25.0f;">
<div class="spec-card-head">
<code class="spec-name">EditAnywhere</code>
<span class="spec-macro-badge spec-macro-uproperty">UPROPERTY</span>
<span class="spec-tag-chip">Editor &amp; Details</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = &quot;Combat&quot;)&#10;float BaseDamage = 25.0f;" aria-label="Copy EditAnywhere C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Allows editing the property value in both Blueprint Class Defaults (archetypes) and placed Level Instances.</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>Never use EditAnywhere on a TObjectPtr&lt;UActorComponent&gt; subobject—it lets designers replace the component pointer itself. Use VisibleAnywhere for components instead.</span></div>
<pre class="spec-snippet"><code>UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Combat")&#10;float BaseDamage = 25.0f;</code></pre>
</div>
<div class="spec-card" data-macro="UPROPERTY" data-tag="Editor &amp; Details" data-search="editdefaultsonly uproperty editor &amp; details editable only in blueprint class defaults (cdo), locked on individual instances placed in a level. ideal for shared archetype tuning (max health, weapon mesh, niagara asset) so level designers cannot accidentally diverge per-instance values. uproperty(editdefaultsonly, blueprintreadonly, category = &quot;weapon&quot;) tobjectptr&lt;ustaticmesh&gt; weaponmesh;">
<div class="spec-card-head">
<code class="spec-name">EditDefaultsOnly</code>
<span class="spec-macro-badge spec-macro-uproperty">UPROPERTY</span>
<span class="spec-tag-chip">Editor &amp; Details</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category = &quot;Weapon&quot;)&#10;TObjectPtr&lt;UStaticMesh&gt; WeaponMesh;" aria-label="Copy EditDefaultsOnly C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Editable only in Blueprint Class Defaults (CDO), locked on individual instances placed in a level.</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>Ideal for shared archetype tuning (max health, weapon mesh, Niagara asset) so level designers cannot accidentally diverge per-instance values.</span></div>
<pre class="spec-snippet"><code>UPROPERTY(EditDefaultsOnly, BlueprintReadOnly, Category = "Weapon")&#10;TObjectPtr&lt;UStaticMesh&gt; WeaponMesh;</code></pre>
</div>
<div class="spec-card" data-macro="UPROPERTY" data-tag="Editor &amp; Details" data-search="editinstanceonly uproperty editor &amp; details editable only on instances placed in a level, hidden from blueprint class defaults. best for level-specific references like patrol target actors or trigger links that only make sense once placed in a map. uproperty(editinstanceonly, blueprintreadonly, category = &quot;patrol&quot;) tobjectptr&lt;aactor&gt; nextwaypoint;">
<div class="spec-card-head">
<code class="spec-name">EditInstanceOnly</code>
<span class="spec-macro-badge spec-macro-uproperty">UPROPERTY</span>
<span class="spec-tag-chip">Editor &amp; Details</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UPROPERTY(EditInstanceOnly, BlueprintReadOnly, Category = &quot;Patrol&quot;)&#10;TObjectPtr&lt;AActor&gt; NextWaypoint;" aria-label="Copy EditInstanceOnly C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Editable only on instances placed in a level, hidden from Blueprint Class Defaults.</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>Best for level-specific references like patrol target actors or trigger links that only make sense once placed in a map.</span></div>
<pre class="spec-snippet"><code>UPROPERTY(EditInstanceOnly, BlueprintReadOnly, Category = "Patrol")&#10;TObjectPtr&lt;AActor&gt; NextWaypoint;</code></pre>
</div>
<div class="spec-card" data-macro="UPROPERTY" data-tag="Editor &amp; Details" data-search="visibleanywhere uproperty editor &amp; details displays the property as read-only in both class defaults and level instances. for subobject component pointers, exposes the component's inner editable properties in the details panel. this is the standard specifier for createdefaultsubobject components (ustaticmeshcomponent, ucapsulecomponent, etc.) so designers edit the component's properties without nulling the pointer. uproperty(visibleanywhere, blueprintreadonly, category = &quot;components&quot;) tobjectptr&lt;ustaticmeshcomponent&gt; meshcomp;">
<div class="spec-card-head">
<code class="spec-name">VisibleAnywhere</code>
<span class="spec-macro-badge spec-macro-uproperty">UPROPERTY</span>
<span class="spec-tag-chip">Editor &amp; Details</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = &quot;Components&quot;)&#10;TObjectPtr&lt;UStaticMeshComponent&gt; MeshComp;" aria-label="Copy VisibleAnywhere C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Displays the property as read-only in both Class Defaults and Level Instances. For subobject component pointers, exposes the component's inner editable properties in the Details panel.</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>This is the standard specifier for CreateDefaultSubobject components (UStaticMeshComponent, UCapsuleComponent, etc.) so designers edit the component's properties without nulling the pointer.</span></div>
<pre class="spec-snippet"><code>UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "Components")&#10;TObjectPtr&lt;UStaticMeshComponent&gt; MeshComp;</code></pre>
</div>
<div class="spec-card" data-macro="UPROPERTY" data-tag="Editor &amp; Details" data-search="visibledefaultsonly uproperty editor &amp; details visible (read-only) only in blueprint class defaults; hidden in the level editor details panel. useful for debugging archetype-level computed values or default subobjects you do not want cluttering per-instance details panels. uproperty(visibledefaultsonly, category = &quot;debug&quot;) fname archetypeid;">
<div class="spec-card-head">
<code class="spec-name">VisibleDefaultsOnly</code>
<span class="spec-macro-badge spec-macro-uproperty">UPROPERTY</span>
<span class="spec-tag-chip">Editor &amp; Details</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UPROPERTY(VisibleDefaultsOnly, Category = &quot;Debug&quot;)&#10;FName ArchetypeId;" aria-label="Copy VisibleDefaultsOnly C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Visible (read-only) only in Blueprint Class Defaults; hidden in the Level Editor Details panel.</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>Useful for debugging archetype-level computed values or default subobjects you do not want cluttering per-instance Details panels.</span></div>
<pre class="spec-snippet"><code>UPROPERTY(VisibleDefaultsOnly, Category = "Debug")&#10;FName ArchetypeId;</code></pre>
</div>
<div class="spec-card" data-macro="UPROPERTY" data-tag="Editor &amp; Details" data-search="visibleinstanceonly uproperty editor &amp; details visible (read-only) only on placed level instances; hidden in blueprint class defaults. great for inspecting runtime state (current health, active state name) during play in editor (pie) without allowing edits. uproperty(visibleinstanceonly, blueprintreadonly, category = &quot;runtime&quot;) float currenthealth = 100.0f;">
<div class="spec-card-head">
<code class="spec-name">VisibleInstanceOnly</code>
<span class="spec-macro-badge spec-macro-uproperty">UPROPERTY</span>
<span class="spec-tag-chip">Editor &amp; Details</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UPROPERTY(VisibleInstanceOnly, BlueprintReadOnly, Category = &quot;Runtime&quot;)&#10;float CurrentHealth = 100.0f;" aria-label="Copy VisibleInstanceOnly C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Visible (read-only) only on placed level instances; hidden in Blueprint Class Defaults.</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>Great for inspecting runtime state (current health, active state name) during Play In Editor (PIE) without allowing edits.</span></div>
<pre class="spec-snippet"><code>UPROPERTY(VisibleInstanceOnly, BlueprintReadOnly, Category = "Runtime")&#10;float CurrentHealth = 100.0f;</code></pre>
</div>
<div class="spec-card" data-macro="UPROPERTY" data-tag="Blueprints" data-search="blueprintreadwrite uproperty blueprints exposes both get and set nodes for the property in blueprint graphs. cannot be used on private c++ members unless you also add meta=(allowprivateaccess=&quot;true&quot;). uproperty(editanywhere, blueprintreadwrite, category = &quot;stats&quot;) int32 ammocount = 30;">
<div class="spec-card-head">
<code class="spec-name">BlueprintReadWrite</code>
<span class="spec-macro-badge spec-macro-uproperty">UPROPERTY</span>
<span class="spec-tag-chip">Blueprints</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = &quot;Stats&quot;)&#10;int32 AmmoCount = 30;" aria-label="Copy BlueprintReadWrite C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Exposes both Get and Set nodes for the property in Blueprint graphs.</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>Cannot be used on private C++ members unless you also add meta=(AllowPrivateAccess=&quot;true&quot;).</span></div>
<pre class="spec-snippet"><code>UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Stats")&#10;int32 AmmoCount = 30;</code></pre>
</div>
<div class="spec-card" data-macro="UPROPERTY" data-tag="Blueprints" data-search="blueprintreadonly uproperty blueprints exposes only a get node in blueprints; prevents blueprint graphs from mutating the property directly. prefer blueprintreadonly plus a validated blueprintcallable setter function when changing a value must also update ui, physics, or replication. uproperty(visibleanywhere, blueprintreadonly, category = &quot;components&quot;) tobjectptr&lt;uspringarmcomponent&gt; cameraboom;">
<div class="spec-card-head">
<code class="spec-name">BlueprintReadOnly</code>
<span class="spec-macro-badge spec-macro-uproperty">UPROPERTY</span>
<span class="spec-tag-chip">Blueprints</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = &quot;Components&quot;)&#10;TObjectPtr&lt;USpringArmComponent&gt; CameraBoom;" aria-label="Copy BlueprintReadOnly C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Exposes only a Get node in Blueprints; prevents Blueprint graphs from mutating the property directly.</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>Prefer BlueprintReadOnly plus a validated BlueprintCallable setter function when changing a value must also update UI, physics, or replication.</span></div>
<pre class="spec-snippet"><code>UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "Components")&#10;TObjectPtr&lt;USpringArmComponent&gt; CameraBoom;</code></pre>
</div>
<div class="spec-card" data-macro="UPROPERTY" data-tag="Blueprints" data-search="blueprintgetter uproperty blueprints routes blueprint get nodes for this property through a custom blueprintpure c++ ufunction instead of raw field access. implies blueprintreadonly. the named getter function must exist as a ufunction(blueprintpure) with a matching return type. uproperty(blueprintgetter = gethealthpercent, category = &quot;stats&quot;) float healthpercent = 1.0f; ufunction(blueprintpure, category = &quot;stats&quot;) float gethealthpercent() const { return maxhealth &gt; 0.f ? currenthealth / maxhealth : 0.f; }">
<div class="spec-card-head">
<code class="spec-name">BlueprintGetter</code>
<span class="spec-macro-badge spec-macro-uproperty">UPROPERTY</span>
<span class="spec-tag-chip">Blueprints</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UPROPERTY(BlueprintGetter = GetHealthPercent, Category = &quot;Stats&quot;)&#10;float HealthPercent = 1.0f;&#10;&#10;UFUNCTION(BlueprintPure, Category = &quot;Stats&quot;)&#10;float GetHealthPercent() const { return MaxHealth &gt; 0.f ? CurrentHealth / MaxHealth : 0.f; }" aria-label="Copy BlueprintGetter C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Routes Blueprint Get nodes for this property through a custom BlueprintPure C++ UFUNCTION instead of raw field access.</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>Implies BlueprintReadOnly. The named getter function must exist as a UFUNCTION(BlueprintPure) with a matching return type.</span></div>
<pre class="spec-snippet"><code>UPROPERTY(BlueprintGetter = GetHealthPercent, Category = "Stats")&#10;float HealthPercent = 1.0f;&#10;&#10;UFUNCTION(BlueprintPure, Category = "Stats")&#10;float GetHealthPercent() const { return MaxHealth &gt; 0.f ? CurrentHealth / MaxHealth : 0.f; }</code></pre>
</div>
<div class="spec-card" data-macro="UPROPERTY" data-tag="Blueprints" data-search="blueprintsetter uproperty blueprints routes blueprint set nodes for this property through a custom blueprintcallable c++ ufunction. implies blueprintreadwrite. the setter ufunction must take a single parameter matching the property type and clamp/broadcast side effects cleanly. uproperty(blueprintsetter = setstamina, category = &quot;stats&quot;) float stamina = 100.0f; ufunction(blueprintcallable, category = &quot;stats&quot;) void setstamina(float newstamina);">
<div class="spec-card-head">
<code class="spec-name">BlueprintSetter</code>
<span class="spec-macro-badge spec-macro-uproperty">UPROPERTY</span>
<span class="spec-tag-chip">Blueprints</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UPROPERTY(BlueprintSetter = SetStamina, Category = &quot;Stats&quot;)&#10;float Stamina = 100.0f;&#10;&#10;UFUNCTION(BlueprintCallable, Category = &quot;Stats&quot;)&#10;void SetStamina(float NewStamina);" aria-label="Copy BlueprintSetter C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Routes Blueprint Set nodes for this property through a custom BlueprintCallable C++ UFUNCTION.</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>Implies BlueprintReadWrite. The setter UFUNCTION must take a single parameter matching the property type and clamp/broadcast side effects cleanly.</span></div>
<pre class="spec-snippet"><code>UPROPERTY(BlueprintSetter = SetStamina, Category = "Stats")&#10;float Stamina = 100.0f;&#10;&#10;UFUNCTION(BlueprintCallable, Category = "Stats")&#10;void SetStamina(float NewStamina);</code></pre>
</div>
<div class="spec-card" data-macro="UPROPERTY" data-tag="Editor &amp; Details" data-search="category=&quot;...&quot; uproperty editor &amp; details groups the property (or ufunction) under a named section in the details panel and blueprint my blueprint list. use | for nested subcategories. required for blueprint-exposed properties and functions in many projects; nested paths like &quot;combat|weapons&quot; keep large actor details panels scannable. uproperty(editanywhere, blueprintreadwrite, category = &quot;combat|weapons&quot;) float firerate = 0.12f;">
<div class="spec-card-head">
<code class="spec-name">Category=&quot;...&quot;</code>
<span class="spec-macro-badge spec-macro-uproperty">UPROPERTY</span>
<span class="spec-tag-chip">Editor &amp; Details</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = &quot;Combat|Weapons&quot;)&#10;float FireRate = 0.12f;" aria-label="Copy Category=&quot;...&quot; C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Groups the property (or UFUNCTION) under a named section in the Details panel and Blueprint My Blueprint list. Use | for nested subcategories.</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>Required for Blueprint-exposed properties and functions in many projects; nested paths like &quot;Combat|Weapons&quot; keep large Actor Details panels scannable.</span></div>
<pre class="spec-snippet"><code>UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Combat|Weapons")&#10;float FireRate = 0.12f;</code></pre>
</div>
<div class="spec-card" data-macro="UPROPERTY" data-tag="Networking" data-search="replicated uproperty networking marks the property for automatic server-to-client network replication. you must also set breplicates = true on the actor and register the property with doreplifetime in getlifetimereplicatedprops(). uproperty(replicated, blueprintreadonly, category = &quot;network&quot;) int32 teamid = 0; // in .cpp: void amycharacter::getlifetimereplicatedprops(tarray&lt;flifetimeproperty&gt;&amp; outlifetimeprops) const { super::getlifetimereplicatedprops(outlifetimeprops); doreplifetime(amycharacter, teamid); }">
<div class="spec-card-head">
<code class="spec-name">Replicated</code>
<span class="spec-macro-badge spec-macro-uproperty">UPROPERTY</span>
<span class="spec-tag-chip">Networking</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UPROPERTY(Replicated, BlueprintReadOnly, Category = &quot;Network&quot;)&#10;int32 TeamId = 0;&#10;&#10;// In .cpp:&#10;void AMyCharacter::GetLifetimeReplicatedProps(TArray&lt;FLifetimeProperty&gt;&amp; OutLifetimeProps) const&#10;{&#10;    Super::GetLifetimeReplicatedProps(OutLifetimeProps);&#10;    DOREPLIFETIME(AMyCharacter, TeamId);&#10;}" aria-label="Copy Replicated C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Marks the property for automatic server-to-client network replication.</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>You must also set bReplicates = true on the Actor and register the property with DOREPLIFETIME in GetLifetimeReplicatedProps().</span></div>
<pre class="spec-snippet"><code>UPROPERTY(Replicated, BlueprintReadOnly, Category = "Network")&#10;int32 TeamId = 0;&#10;&#10;// In .cpp:&#10;void AMyCharacter::GetLifetimeReplicatedProps(TArray&lt;FLifetimeProperty&gt;&amp; OutLifetimeProps) const&#10;{&#10;    Super::GetLifetimeReplicatedProps(OutLifetimeProps);&#10;    DOREPLIFETIME(AMyCharacter, TeamId);&#10;}</code></pre>
</div>
<div class="spec-card" data-macro="UPROPERTY" data-tag="Networking" data-search="replicatedusing=onrep_... uproperty networking replicates the property and automatically invokes the named ufunction callback on clients whenever a new value arrives. in c++, onrep callbacks do not run automatically on the server (listen server or dedicated). call onrep_health() manually on the server after mutating the value. uproperty(replicatedusing = onrep_health, blueprintreadonly, category = &quot;stats&quot;) float health = 100.0f; ufunction() void onrep_health(float oldhealth);">
<div class="spec-card-head">
<code class="spec-name">ReplicatedUsing=OnRep_...</code>
<span class="spec-macro-badge spec-macro-uproperty">UPROPERTY</span>
<span class="spec-tag-chip">Networking</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UPROPERTY(ReplicatedUsing = OnRep_Health, BlueprintReadOnly, Category = &quot;Stats&quot;)&#10;float Health = 100.0f;&#10;&#10;UFUNCTION()&#10;void OnRep_Health(float OldHealth);" aria-label="Copy ReplicatedUsing=OnRep_... C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Replicates the property and automatically invokes the named UFUNCTION callback on clients whenever a new value arrives.</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>In C++, OnRep callbacks do NOT run automatically on the server (listen server or dedicated). Call OnRep_Health() manually on the server after mutating the value.</span></div>
<pre class="spec-snippet"><code>UPROPERTY(ReplicatedUsing = OnRep_Health, BlueprintReadOnly, Category = "Stats")&#10;float Health = 100.0f;&#10;&#10;UFUNCTION()&#10;void OnRep_Health(float OldHealth);</code></pre>
</div>
<div class="spec-card" data-macro="UPROPERTY" data-tag="Serialization &amp; Config" data-search="transient uproperty serialization &amp; config prevents the property from being serialized to disk (assets, maps, savegames). always initialized to zero/default on load. combine with uproperty() so garbage collection still tracks uobject pointers even though you do not want them saved in map files. uproperty(transient) tobjectptr&lt;umaterialinstancedynamic&gt; runtimemid;">
<div class="spec-card-head">
<code class="spec-name">Transient</code>
<span class="spec-macro-badge spec-macro-uproperty">UPROPERTY</span>
<span class="spec-tag-chip">Serialization &amp; Config</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UPROPERTY(Transient)&#10;TObjectPtr&lt;UMaterialInstanceDynamic&gt; RuntimeMID;" aria-label="Copy Transient C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Prevents the property from being serialized to disk (assets, maps, SaveGames). Always initialized to zero/default on load.</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>Combine with UPROPERTY() so Garbage Collection still tracks UObject pointers even though you do not want them saved in map files.</span></div>
<pre class="spec-snippet"><code>UPROPERTY(Transient)&#10;TObjectPtr&lt;UMaterialInstanceDynamic&gt; RuntimeMID;</code></pre>
</div>
<div class="spec-card" data-macro="UPROPERTY" data-tag="Serialization &amp; Config" data-search="config uproperty serialization &amp; config loads the property's default value from the ini file specified by the owning uclass(config=...) specifier. the owning uclass must declare config=game (or engine/input/etc.), and changes only write back when saveconfig() or tryupdatedefaultconfigfile() is called. uproperty(config, editanywhere, category = &quot;audio&quot;) float mastervolume = 0.8f;">
<div class="spec-card-head">
<code class="spec-name">Config</code>
<span class="spec-macro-badge spec-macro-uproperty">UPROPERTY</span>
<span class="spec-tag-chip">Serialization &amp; Config</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UPROPERTY(Config, EditAnywhere, Category = &quot;Audio&quot;)&#10;float MasterVolume = 0.8f;" aria-label="Copy Config C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Loads the property's default value from the INI file specified by the owning UCLASS(Config=...) specifier.</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>The owning UCLASS must declare Config=Game (or Engine/Input/etc.), and changes only write back when SaveConfig() or TryUpdateDefaultConfigFile() is called.</span></div>
<pre class="spec-snippet"><code>UPROPERTY(Config, EditAnywhere, Category = "Audio")&#10;float MasterVolume = 0.8f;</code></pre>
</div>
<div class="spec-card" data-macro="UPROPERTY" data-tag="Serialization &amp; Config" data-search="savegame uproperty serialization &amp; config flags the property for serialization when an farchive has arissavegame = true (such as fobjectandnameasstringproxyarchive or usavegame). ordinary usavegame properties serialize without this flag, but savegame is essential when selectively archiving actor/component runtime state into a byte buffer. uproperty(savegame, visibleinstanceonly, category = &quot;persistence&quot;) ftransform savedtransform;">
<div class="spec-card-head">
<code class="spec-name">SaveGame</code>
<span class="spec-macro-badge spec-macro-uproperty">UPROPERTY</span>
<span class="spec-tag-chip">Serialization &amp; Config</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UPROPERTY(SaveGame, VisibleInstanceOnly, Category = &quot;Persistence&quot;)&#10;FTransform SavedTransform;" aria-label="Copy SaveGame C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Flags the property for serialization when an FArchive has ArIsSaveGame = true (such as FObjectAndNameAsStringProxyArchive or USaveGame).</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>Ordinary USaveGame properties serialize without this flag, but SaveGame is essential when selectively archiving Actor/Component runtime state into a byte buffer.</span></div>
<pre class="spec-snippet"><code>UPROPERTY(SaveGame, VisibleInstanceOnly, Category = "Persistence")&#10;FTransform SavedTransform;</code></pre>
</div>
<div class="spec-card" data-macro="UPROPERTY" data-tag="Editor &amp; Details" data-search="instanced uproperty editor &amp; details allows designers to construct and edit inline subobject instances of a uobject class directly inside the details panel. the referenced uobject class should have uclass(editinlinenew, defaulttoinstanced) so the details panel shows the class dropdown and inline properties. uproperty(editanywhere, instanced, category = &quot;abilities&quot;) tarray&lt;tobjectptr&lt;umyabilityeffect&gt;&gt; onhiteffects;">
<div class="spec-card-head">
<code class="spec-name">Instanced</code>
<span class="spec-macro-badge spec-macro-uproperty">UPROPERTY</span>
<span class="spec-tag-chip">Editor &amp; Details</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UPROPERTY(EditAnywhere, Instanced, Category = &quot;Abilities&quot;)&#10;TArray&lt;TObjectPtr&lt;UMyAbilityEffect&gt;&gt; OnHitEffects;" aria-label="Copy Instanced C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Allows designers to construct and edit inline subobject instances of a UObject class directly inside the Details panel.</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>The referenced UObject class should have UCLASS(EditInlineNew, DefaultToInstanced) so the Details panel shows the class dropdown and inline properties.</span></div>
<pre class="spec-snippet"><code>UPROPERTY(EditAnywhere, Instanced, Category = "Abilities")&#10;TArray&lt;TObjectPtr&lt;UMyAbilityEffect&gt;&gt; OnHitEffects;</code></pre>
</div>
<div class="spec-card" data-macro="UPROPERTY" data-tag="Editor &amp; Details" data-search="interp uproperty editor &amp; details exposes the property as keyframeable in sequencer tracks (level sequences). works alongside editanywhere/blueprintreadwrite; without interp, sequencer will not offer the property in the track (+) menu. uproperty(editanywhere, blueprintreadwrite, interp, category = &quot;cinematics&quot;) float dissolveamount = 0.0f;">
<div class="spec-card-head">
<code class="spec-name">Interp</code>
<span class="spec-macro-badge spec-macro-uproperty">UPROPERTY</span>
<span class="spec-tag-chip">Editor &amp; Details</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UPROPERTY(EditAnywhere, BlueprintReadWrite, Interp, Category = &quot;Cinematics&quot;)&#10;float DissolveAmount = 0.0f;" aria-label="Copy Interp C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Exposes the property as keyframeable in Sequencer tracks (Level Sequences).</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>Works alongside EditAnywhere/BlueprintReadWrite; without Interp, Sequencer will not offer the property in the Track (+) menu.</span></div>
<pre class="spec-snippet"><code>UPROPERTY(EditAnywhere, BlueprintReadWrite, Interp, Category = "Cinematics")&#10;float DissolveAmount = 0.0f;</code></pre>
</div>
<div class="spec-card" data-macro="UPROPERTY" data-tag="Editor &amp; Details" data-search="advanceddisplay uproperty editor &amp; details moves the property into the collapsible 'advanced' drawer at the bottom of its details panel category. great for rarely tweaked tuning knobs (solver iterations, debug tolerances) to keep everyday designer workflows clean. uproperty(editanywhere, advanceddisplay, category = &quot;physics&quot;) int32 substepiterations = 4;">
<div class="spec-card-head">
<code class="spec-name">AdvancedDisplay</code>
<span class="spec-macro-badge spec-macro-uproperty">UPROPERTY</span>
<span class="spec-tag-chip">Editor &amp; Details</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UPROPERTY(EditAnywhere, AdvancedDisplay, Category = &quot;Physics&quot;)&#10;int32 SubstepIterations = 4;" aria-label="Copy AdvancedDisplay C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Moves the property into the collapsible 'Advanced' drawer at the bottom of its Details panel category.</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>Great for rarely tweaked tuning knobs (solver iterations, debug tolerances) to keep everyday designer workflows clean.</span></div>
<pre class="spec-snippet"><code>UPROPERTY(EditAnywhere, AdvancedDisplay, Category = "Physics")&#10;int32 SubstepIterations = 4;</code></pre>
</div>
<div class="spec-card" data-macro="UPROPERTY" data-tag="Editor &amp; Details" data-search="simpledisplay uproperty editor &amp; details forces the property to stay visible in the main details view even if other properties in the category are collapsed. use sparingly to highlight the 1–2 most important designer properties on a complex component or actor. uproperty(editanywhere, simpledisplay, category = &quot;audio&quot;) tobjectptr&lt;usoundbase&gt; triggersound;">
<div class="spec-card-head">
<code class="spec-name">SimpleDisplay</code>
<span class="spec-macro-badge spec-macro-uproperty">UPROPERTY</span>
<span class="spec-tag-chip">Editor &amp; Details</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UPROPERTY(EditAnywhere, SimpleDisplay, Category = &quot;Audio&quot;)&#10;TObjectPtr&lt;USoundBase&gt; TriggerSound;" aria-label="Copy SimpleDisplay C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Forces the property to stay visible in the main Details view even if other properties in the category are collapsed.</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>Use sparingly to highlight the 1–2 most important designer properties on a complex component or actor.</span></div>
<pre class="spec-snippet"><code>UPROPERTY(EditAnywhere, SimpleDisplay, Category = "Audio")&#10;TObjectPtr&lt;USoundBase&gt; TriggerSound;</code></pre>
</div>
<div class="spec-card" data-macro="UPROPERTY" data-tag="Editor &amp; Details" data-search="noclear uproperty editor &amp; details removes the 'clear' / none option from the editor asset/class picker so designers cannot accidentally null out a required reference. does not prevent c++ code from setting the pointer to nullptr—always still guard with isvalid() or ensure(). uproperty(editdefaultsonly, noclear, category = &quot;ui&quot;) tsubclassof&lt;uuserwidget&gt; hudwidgetclass;">
<div class="spec-card-head">
<code class="spec-name">NoClear</code>
<span class="spec-macro-badge spec-macro-uproperty">UPROPERTY</span>
<span class="spec-tag-chip">Editor &amp; Details</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UPROPERTY(EditDefaultsOnly, NoClear, Category = &quot;UI&quot;)&#10;TSubclassOf&lt;UUserWidget&gt; HUDWidgetClass;" aria-label="Copy NoClear C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Removes the 'Clear' / None option from the Editor asset/class picker so designers cannot accidentally null out a required reference.</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>Does not prevent C++ code from setting the pointer to nullptr—always still guard with IsValid() or ensure().</span></div>
<pre class="spec-snippet"><code>UPROPERTY(EditDefaultsOnly, NoClear, Category = "UI")&#10;TSubclassOf&lt;UUserWidget&gt; HUDWidgetClass;</code></pre>
</div>
<div class="spec-card" data-macro="UPROPERTY" data-tag="Networking" data-search="notreplicated uproperty networking explicitly excludes a single member of a replicated ustruct from network serialization. only meaningful inside a ustruct that is itself replicated (e.g., skipping cached ui strings or local timestamps inside an ffastarrayserializeritem). ustruct(blueprinttype) struct finventoryentry { generated_body() uproperty() fname itemid; uproperty(notreplicated) float locallastupdatedtime = 0.0f; };">
<div class="spec-card-head">
<code class="spec-name">NotReplicated</code>
<span class="spec-macro-badge spec-macro-uproperty">UPROPERTY</span>
<span class="spec-tag-chip">Networking</span>
<button type="button" class="cvar-copy-btn" data-copy-text="USTRUCT(BlueprintType)&#10;struct FInventoryEntry&#10;{&#10;    GENERATED_BODY()&#10;    UPROPERTY() FName ItemId;&#10;    UPROPERTY(NotReplicated) float LocalLastUpdatedTime = 0.0f;&#10;};" aria-label="Copy NotReplicated C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Explicitly excludes a single member of a replicated USTRUCT from network serialization.</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>Only meaningful inside a USTRUCT that is itself replicated (e.g., skipping cached UI strings or local timestamps inside an FFastArraySerializerItem).</span></div>
<pre class="spec-snippet"><code>USTRUCT(BlueprintType)&#10;struct FInventoryEntry&#10;{&#10;    GENERATED_BODY()&#10;    UPROPERTY() FName ItemId;&#10;    UPROPERTY(NotReplicated) float LocalLastUpdatedTime = 0.0f;&#10;};</code></pre>
</div>
<div class="spec-card" data-macro="UFUNCTION" data-tag="Blueprints" data-search="blueprintcallable ufunction blueprints exposes a c++ function as an executable blueprint node with white execution pins. pass non-const fstring/ftext/fvector parameters by const reference (const fstring&amp;) to avoid blueprint treating them as output pins! ufunction(blueprintcallable, category = &quot;combat&quot;) void applydamage(float amount, const fvector&amp; hitdirection);">
<div class="spec-card-head">
<code class="spec-name">BlueprintCallable</code>
<span class="spec-macro-badge spec-macro-ufunction">UFUNCTION</span>
<span class="spec-tag-chip">Blueprints</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UFUNCTION(BlueprintCallable, Category = &quot;Combat&quot;)&#10;void ApplyDamage(float Amount, const FVector&amp; HitDirection);" aria-label="Copy BlueprintCallable C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Exposes a C++ function as an executable Blueprint node with white execution pins.</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>Pass non-const FString/FText/FVector parameters by const reference (const FString&amp;) to avoid Blueprint treating them as output pins!</span></div>
<pre class="spec-snippet"><code>UFUNCTION(BlueprintCallable, Category = "Combat")&#10;void ApplyDamage(float Amount, const FVector&amp; HitDirection);</code></pre>
</div>
<div class="spec-card" data-macro="UFUNCTION" data-tag="Blueprints" data-search="blueprintpure ufunction blueprints exposes a side-effect-free blueprint node without execution pins (evaluated on demand whenever its output pin is read). beware: blueprint re-evaluates a pure node once for every connected consumer pin! never put expensive traces, spawns, or state mutations inside a blueprintpure function. ufunction(blueprintpure, category = &quot;stats&quot;) bool isalive() const { return currenthealth &gt; 0.0f; }">
<div class="spec-card-head">
<code class="spec-name">BlueprintPure</code>
<span class="spec-macro-badge spec-macro-ufunction">UFUNCTION</span>
<span class="spec-tag-chip">Blueprints</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UFUNCTION(BlueprintPure, Category = &quot;Stats&quot;)&#10;bool IsAlive() const { return CurrentHealth &gt; 0.0f; }" aria-label="Copy BlueprintPure C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Exposes a side-effect-free Blueprint node without execution pins (evaluated on demand whenever its output pin is read).</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>Beware: Blueprint re-evaluates a Pure node once for EVERY connected consumer pin! Never put expensive traces, spawns, or state mutations inside a BlueprintPure function.</span></div>
<pre class="spec-snippet"><code>UFUNCTION(BlueprintPure, Category = "Stats")&#10;bool IsAlive() const { return CurrentHealth &gt; 0.0f; }</code></pre>
</div>
<div class="spec-card" data-macro="UFUNCTION" data-tag="Blueprints" data-search="blueprintimplementableevent ufunction blueprints declares an event that c++ calls but only blueprint child classes implement (no c++ function body allowed). do not write a c++ definition for this function—uht generates the thunk automatically. functions with return values appear as overridable functions; void functions appear as event nodes. ufunction(blueprintimplementableevent, category = &quot;ui&quot;) void onscorechanged(int32 newscore);">
<div class="spec-card-head">
<code class="spec-name">BlueprintImplementableEvent</code>
<span class="spec-macro-badge spec-macro-ufunction">UFUNCTION</span>
<span class="spec-tag-chip">Blueprints</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UFUNCTION(BlueprintImplementableEvent, Category = &quot;UI&quot;)&#10;void OnScoreChanged(int32 NewScore);" aria-label="Copy BlueprintImplementableEvent C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Declares an event that C++ calls but only Blueprint child classes implement (no C++ function body allowed).</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>Do NOT write a C++ definition for this function—UHT generates the thunk automatically. Functions with return values appear as overridable functions; void functions appear as Event nodes.</span></div>
<pre class="spec-snippet"><code>UFUNCTION(BlueprintImplementableEvent, Category = "UI")&#10;void OnScoreChanged(int32 NewScore);</code></pre>
</div>
<div class="spec-card" data-macro="UFUNCTION" data-tag="Blueprints" data-search="blueprintnativeevent ufunction blueprints declares an event with a default c++ implementation that blueprints can optionally override (and call parent). in c++, you must define functionname_implementation(...) instead of functionname(...), while callers still invoke functionname(...). // in .h: ufunction(blueprintnativeevent, blueprintcallable, category = &quot;interaction&quot;) void oninteract(aactor* instigatoractor); virtual void oninteract_implementation(aactor* instigatoractor); // in .cpp: void ainteractabledoor::oninteract_implementation(aactor* instigatoractor) { toggledoor(); }">
<div class="spec-card-head">
<code class="spec-name">BlueprintNativeEvent</code>
<span class="spec-macro-badge spec-macro-ufunction">UFUNCTION</span>
<span class="spec-tag-chip">Blueprints</span>
<button type="button" class="cvar-copy-btn" data-copy-text="// In .h:&#10;UFUNCTION(BlueprintNativeEvent, BlueprintCallable, Category = &quot;Interaction&quot;)&#10;void OnInteract(AActor* InstigatorActor);&#10;virtual void OnInteract_Implementation(AActor* InstigatorActor);&#10;&#10;// In .cpp:&#10;void AInteractableDoor::OnInteract_Implementation(AActor* InstigatorActor)&#10;{&#10;    ToggleDoor();&#10;}" aria-label="Copy BlueprintNativeEvent C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Declares an event with a default C++ implementation that Blueprints can optionally override (and call Parent).</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>In C++, you MUST define FunctionName_Implementation(...) instead of FunctionName(...), while callers still invoke FunctionName(...).</span></div>
<pre class="spec-snippet"><code>// In .h:&#10;UFUNCTION(BlueprintNativeEvent, BlueprintCallable, Category = "Interaction")&#10;void OnInteract(AActor* InstigatorActor);&#10;virtual void OnInteract_Implementation(AActor* InstigatorActor);&#10;&#10;// In .cpp:&#10;void AInteractableDoor::OnInteract_Implementation(AActor* InstigatorActor)&#10;{&#10;    ToggleDoor();&#10;}</code></pre>
</div>
<div class="spec-card" data-macro="UFUNCTION" data-tag="Networking" data-search="server ufunction networking client-to-server rpc: called on the owning client and executed on the authoritative server. requires reliable or unreliable, and only works on actors owned by the calling client's playercontroller (otherwise the rpc is silently dropped). define serverfire_implementation in .cpp. ufunction(server, reliable) void serverrequestreload(); void serverrequestreload_implementation();">
<div class="spec-card-head">
<code class="spec-name">Server</code>
<span class="spec-macro-badge spec-macro-ufunction">UFUNCTION</span>
<span class="spec-tag-chip">Networking</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UFUNCTION(Server, Reliable)&#10;void ServerRequestReload();&#10;void ServerRequestReload_Implementation();" aria-label="Copy Server C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Client-to-Server RPC: called on the owning client and executed on the authoritative server.</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>Requires Reliable or Unreliable, and only works on Actors owned by the calling client's PlayerController (otherwise the RPC is silently dropped). Define ServerFire_Implementation in .cpp.</span></div>
<pre class="spec-snippet"><code>UFUNCTION(Server, Reliable)&#10;void ServerRequestReload();&#10;void ServerRequestReload_Implementation();</code></pre>
</div>
<div class="spec-card" data-macro="UFUNCTION" data-tag="Networking" data-search="client ufunction networking server-to-owning-client rpc: called on the server and executed only on the client that owns the actor. ideal for private hud notifications, local camera shakes, or hit-confirm markers. define clientshowhitmarker_implementation in .cpp. ufunction(client, unreliable) void clientshowhitmarker(bool bcriticalhit); void clientshowhitmarker_implementation(bool bcriticalhit);">
<div class="spec-card-head">
<code class="spec-name">Client</code>
<span class="spec-macro-badge spec-macro-ufunction">UFUNCTION</span>
<span class="spec-tag-chip">Networking</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UFUNCTION(Client, Unreliable)&#10;void ClientShowHitMarker(bool bCriticalHit);&#10;void ClientShowHitMarker_Implementation(bool bCriticalHit);" aria-label="Copy Client C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Server-to-Owning-Client RPC: called on the server and executed only on the client that owns the Actor.</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>Ideal for private HUD notifications, local camera shakes, or hit-confirm markers. Define ClientShowHitMarker_Implementation in .cpp.</span></div>
<pre class="spec-snippet"><code>UFUNCTION(Client, Unreliable)&#10;void ClientShowHitMarker(bool bCriticalHit);&#10;void ClientShowHitMarker_Implementation(bool bCriticalHit);</code></pre>
</div>
<div class="spec-card" data-macro="UFUNCTION" data-tag="Networking" data-search="netmulticast ufunction networking server-to-all-relevant-clients rpc: executes on the server and broadcasts to all connected clients within network relevancy. never use netmulticast for persistent state (doors open, player dead)—late joiners miss it. use replicatedusing (onrep) for state and unreliable netmulticast for one-shot vfx/sfx. ufunction(netmulticast, unreliable) void multicastplayexplosionfx(fvector_netquantize location); void multicastplayexplosionfx_implementation(fvector_netquantize location);">
<div class="spec-card-head">
<code class="spec-name">NetMulticast</code>
<span class="spec-macro-badge spec-macro-ufunction">UFUNCTION</span>
<span class="spec-tag-chip">Networking</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UFUNCTION(NetMulticast, Unreliable)&#10;void MulticastPlayExplosionFX(FVector_NetQuantize Location);&#10;void MulticastPlayExplosionFX_Implementation(FVector_NetQuantize Location);" aria-label="Copy NetMulticast C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Server-to-All-Relevant-Clients RPC: executes on the server and broadcasts to all connected clients within network relevancy.</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>Never use NetMulticast for persistent state (doors open, player dead)—late joiners miss it. Use ReplicatedUsing (OnRep) for state and Unreliable NetMulticast for one-shot VFX/SFX.</span></div>
<pre class="spec-snippet"><code>UFUNCTION(NetMulticast, Unreliable)&#10;void MulticastPlayExplosionFX(FVector_NetQuantize Location);&#10;void MulticastPlayExplosionFX_Implementation(FVector_NetQuantize Location);</code></pre>
</div>
<div class="spec-card" data-macro="UFUNCTION" data-tag="Networking" data-search="reliable ufunction networking guarantees rpc delivery and ordering over the network; retries until acknowledged. reserve reliable for critical gameplay state transitions (fire weapon, spend currency, confirm match start). flooding the reliable buffer disconnects the client. ufunction(server, reliable) void serverpurchaseitem(fname itemid);">
<div class="spec-card-head">
<code class="spec-name">Reliable</code>
<span class="spec-macro-badge spec-macro-ufunction">UFUNCTION</span>
<span class="spec-tag-chip">Networking</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UFUNCTION(Server, Reliable)&#10;void ServerPurchaseItem(FName ItemId);" aria-label="Copy Reliable C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Guarantees RPC delivery and ordering over the network; retries until acknowledged.</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>Reserve Reliable for critical gameplay state transitions (fire weapon, spend currency, confirm match start). Flooding the reliable buffer disconnects the client.</span></div>
<pre class="spec-snippet"><code>UFUNCTION(Server, Reliable)&#10;void ServerPurchaseItem(FName ItemId);</code></pre>
</div>
<div class="spec-card" data-macro="UFUNCTION" data-tag="Networking" data-search="unreliable ufunction networking best-effort rpc that may be dropped under packet loss or bandwidth saturation. always prefer unreliable for frequent cosmetic effects (footsteps, tracer vfx, hit sparks) so they never clog the reliable channel. ufunction(netmulticast, unreliable) void multicastspawnfootstepsound(fvector_netquantize location);">
<div class="spec-card-head">
<code class="spec-name">Unreliable</code>
<span class="spec-macro-badge spec-macro-ufunction">UFUNCTION</span>
<span class="spec-tag-chip">Networking</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UFUNCTION(NetMulticast, Unreliable)&#10;void MulticastSpawnFootstepSound(FVector_NetQuantize Location);" aria-label="Copy Unreliable C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Best-effort RPC that may be dropped under packet loss or bandwidth saturation.</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>Always prefer Unreliable for frequent cosmetic effects (footsteps, tracer VFX, hit sparks) so they never clog the reliable channel.</span></div>
<pre class="spec-snippet"><code>UFUNCTION(NetMulticast, Unreliable)&#10;void MulticastSpawnFootstepSound(FVector_NetQuantize Location);</code></pre>
</div>
<div class="spec-card" data-macro="UFUNCTION" data-tag="Networking" data-search="withvalidation ufunction networking requires a matching _validate(...) function that runs before _implementation on server rpcs; returning false kicks the offending client. use _validate only for anti-cheat sanity checks (e.g., impossible negative amounts or nan vectors), never for normal gameplay failures like 'out of ammo'. ufunction(server, reliable, withvalidation) void serverspendgold(int32 amount); bool serverspendgold_validate(int32 amount) { return amount &gt; 0 &amp;&amp; amount &lt; 100000; } void serverspendgold_implementation(int32 amount);">
<div class="spec-card-head">
<code class="spec-name">WithValidation</code>
<span class="spec-macro-badge spec-macro-ufunction">UFUNCTION</span>
<span class="spec-tag-chip">Networking</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UFUNCTION(Server, Reliable, WithValidation)&#10;void ServerSpendGold(int32 Amount);&#10;bool ServerSpendGold_Validate(int32 Amount) { return Amount &gt; 0 &amp;&amp; Amount &lt; 100000; }&#10;void ServerSpendGold_Implementation(int32 Amount);" aria-label="Copy WithValidation C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Requires a matching _Validate(...) function that runs before _Implementation on Server RPCs; returning false kicks the offending client.</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>Use _Validate only for anti-cheat sanity checks (e.g., impossible negative amounts or NaN vectors), never for normal gameplay failures like 'out of ammo'.</span></div>
<pre class="spec-snippet"><code>UFUNCTION(Server, Reliable, WithValidation)&#10;void ServerSpendGold(int32 Amount);&#10;bool ServerSpendGold_Validate(int32 Amount) { return Amount &gt; 0 &amp;&amp; Amount &lt; 100000; }&#10;void ServerSpendGold_Implementation(int32 Amount);</code></pre>
</div>
<div class="spec-card" data-macro="UFUNCTION" data-tag="Editor &amp; Details" data-search="callineditor ufunction editor &amp; details adds a clickable button in the actor/component details panel inside the level editor to run the function at design time. only works on zero-parameter functions (no inputs). perfect for 'rebuild procedural mesh', 'snap to ground', or 'randomize seed' level tools. ufunction(callineditor, category = &quot;procedural&quot;) void rebuildmeshineditor();">
<div class="spec-card-head">
<code class="spec-name">CallInEditor</code>
<span class="spec-macro-badge spec-macro-ufunction">UFUNCTION</span>
<span class="spec-tag-chip">Editor &amp; Details</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UFUNCTION(CallInEditor, Category = &quot;Procedural&quot;)&#10;void RebuildMeshInEditor();" aria-label="Copy CallInEditor C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Adds a clickable button in the Actor/Component Details panel inside the Level Editor to run the function at design time.</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>Only works on zero-parameter functions (no inputs). Perfect for 'Rebuild Procedural Mesh', 'Snap to Ground', or 'Randomize Seed' level tools.</span></div>
<pre class="spec-snippet"><code>UFUNCTION(CallInEditor, Category = "Procedural")&#10;void RebuildMeshInEditor();</code></pre>
</div>
<div class="spec-card" data-macro="UFUNCTION" data-tag="API &amp; Lifecycle" data-search="exec ufunction api &amp; lifecycle exposes the function as a console command callable from the in-game (`~`) console. exec functions are only routed on specific classes: aplayercontroller, ucheatmanager, apawn, agamemodebase, ahud, and ugameinstance (via processconsoleexec). stripped in shipping unless carefully routed. ufunction(exec) void giveammo(int32 amount);">
<div class="spec-card-head">
<code class="spec-name">Exec</code>
<span class="spec-macro-badge spec-macro-ufunction">UFUNCTION</span>
<span class="spec-tag-chip">API &amp; Lifecycle</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UFUNCTION(Exec)&#10;void GiveAmmo(int32 Amount);" aria-label="Copy Exec C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Exposes the function as a console command callable from the in-game (`~`) console.</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>Exec functions are only routed on specific classes: APlayerController, UCheatManager, APawn, AGameModeBase, AHUD, and UGameInstance (via ProcessConsoleExec). Stripped in Shipping unless carefully routed.</span></div>
<pre class="spec-snippet"><code>UFUNCTION(Exec)&#10;void GiveAmmo(int32 Amount);</code></pre>
</div>
<div class="spec-card" data-macro="UFUNCTION" data-tag="Networking" data-search="blueprintauthorityonly ufunction networking restricts the blueprint node so it only executes when called on an actor with network authority (server or standalone). on clients, the node silently becomes a no-op instead of throwing an error—handy for server-only gameplay helpers exposed to shared blueprints. ufunction(blueprintcallable, blueprintauthorityonly, category = &quot;match&quot;) void awardmatchpoints(aplayerstate* player, int32 points);">
<div class="spec-card-head">
<code class="spec-name">BlueprintAuthorityOnly</code>
<span class="spec-macro-badge spec-macro-ufunction">UFUNCTION</span>
<span class="spec-tag-chip">Networking</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UFUNCTION(BlueprintCallable, BlueprintAuthorityOnly, Category = &quot;Match&quot;)&#10;void AwardMatchPoints(APlayerState* Player, int32 Points);" aria-label="Copy BlueprintAuthorityOnly C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Restricts the Blueprint node so it only executes when called on an Actor with network authority (Server or standalone).</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>On clients, the node silently becomes a no-op instead of throwing an error—handy for server-only gameplay helpers exposed to shared Blueprints.</span></div>
<pre class="spec-snippet"><code>UFUNCTION(BlueprintCallable, BlueprintAuthorityOnly, Category = "Match")&#10;void AwardMatchPoints(APlayerState* Player, int32 Points);</code></pre>
</div>
<div class="spec-card" data-macro="UFUNCTION" data-tag="Networking" data-search="blueprintcosmetic ufunction networking marks the function as cosmetic-only so it will not execute on dedicated servers. use on client-only camera/vfx/ui blueprint helpers so shared blueprint graphs never accidentally spawn particles or widgets on a headless dedicated server. ufunction(blueprintcallable, blueprintcosmetic, category = &quot;vfx&quot;) void playlocalcameraflash();">
<div class="spec-card-head">
<code class="spec-name">BlueprintCosmetic</code>
<span class="spec-macro-badge spec-macro-ufunction">UFUNCTION</span>
<span class="spec-tag-chip">Networking</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UFUNCTION(BlueprintCallable, BlueprintCosmetic, Category = &quot;VFX&quot;)&#10;void PlayLocalCameraFlash();" aria-label="Copy BlueprintCosmetic C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Marks the function as cosmetic-only so it will not execute on dedicated servers.</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>Use on client-only camera/VFX/UI Blueprint helpers so shared Blueprint graphs never accidentally spawn particles or widgets on a headless dedicated server.</span></div>
<pre class="spec-snippet"><code>UFUNCTION(BlueprintCallable, BlueprintCosmetic, Category = "VFX")&#10;void PlayLocalCameraFlash();</code></pre>
</div>
<div class="spec-card" data-macro="UFUNCTION" data-tag="Blueprints" data-search="customthunk ufunction blueprints tells uht not to generate the default blueprint vm thunk so you can write a custom declare_function(execmyfunc) supporting wildcard pins. advanced pattern used with meta=(customstructureparam=&quot;...&quot;) to accept any ustruct (like datatable or instancedstruct helpers) from blueprint. ufunction(blueprintcallable, customthunk, meta = (customstructureparam = &quot;instruct&quot;), category = &quot;serialization&quot;) static bool serializeanystruct(const int32&amp; instruct); declare_function(execserializeanystruct);">
<div class="spec-card-head">
<code class="spec-name">CustomThunk</code>
<span class="spec-macro-badge spec-macro-ufunction">UFUNCTION</span>
<span class="spec-tag-chip">Blueprints</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UFUNCTION(BlueprintCallable, CustomThunk, meta = (CustomStructureParam = &quot;InStruct&quot;), Category = &quot;Serialization&quot;)&#10;static bool SerializeAnyStruct(const int32&amp; InStruct);&#10;DECLARE_FUNCTION(execSerializeAnyStruct);" aria-label="Copy CustomThunk C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Tells UHT not to generate the default Blueprint VM thunk so you can write a custom DECLARE_FUNCTION(execMyFunc) supporting wildcard pins.</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>Advanced pattern used with meta=(CustomStructureParam=&quot;...&quot;) to accept any USTRUCT (like DataTable or InstancedStruct helpers) from Blueprint.</span></div>
<pre class="spec-snippet"><code>UFUNCTION(BlueprintCallable, CustomThunk, meta = (CustomStructureParam = "InStruct"), Category = "Serialization")&#10;static bool SerializeAnyStruct(const int32&amp; InStruct);&#10;DECLARE_FUNCTION(execSerializeAnyStruct);</code></pre>
</div>
<div class="spec-card" data-macro="UCLASS" data-tag="Blueprints" data-search="blueprintable uclass blueprints allows creating blueprint subclasses that inherit from this c++ class. aactor and uuserwidget are already blueprintable by inheritance, but plain uobject subclasses are not blueprintable unless you add this specifier. uclass(blueprintable, blueprinttype) class mygame_api uquestobjective : public uobject { generated_body() };">
<div class="spec-card-head">
<code class="spec-name">Blueprintable</code>
<span class="spec-macro-badge spec-macro-uclass">UCLASS</span>
<span class="spec-tag-chip">Blueprints</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UCLASS(Blueprintable, BlueprintType)&#10;class MYGAME_API UQuestObjective : public UObject&#10;{&#10;    GENERATED_BODY()&#10;};" aria-label="Copy Blueprintable C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Allows creating Blueprint subclasses that inherit from this C++ class.</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>AActor and UUserWidget are already Blueprintable by inheritance, but plain UObject subclasses are NOT Blueprintable unless you add this specifier.</span></div>
<pre class="spec-snippet"><code>UCLASS(Blueprintable, BlueprintType)&#10;class MYGAME_API UQuestObjective : public UObject&#10;{&#10;    GENERATED_BODY()&#10;};</code></pre>
</div>
<div class="spec-card" data-macro="UCLASS" data-tag="Blueprints" data-search="notblueprintable uclass blueprints prevents designers from creating blueprint subclasses of this c++ class (overrides inherited blueprintable). useful for performance-critical or c++-only manager/subsystem classes where blueprint subclassing would cause confusion. uclass(notblueprintable) class mygame_api ainternalgridmanager : public aactor { generated_body() };">
<div class="spec-card-head">
<code class="spec-name">NotBlueprintable</code>
<span class="spec-macro-badge spec-macro-uclass">UCLASS</span>
<span class="spec-tag-chip">Blueprints</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UCLASS(NotBlueprintable)&#10;class MYGAME_API AInternalGridManager : public AActor&#10;{&#10;    GENERATED_BODY()&#10;};" aria-label="Copy NotBlueprintable C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Prevents designers from creating Blueprint subclasses of this C++ class (overrides inherited Blueprintable).</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>Useful for performance-critical or C++-only manager/subsystem classes where Blueprint subclassing would cause confusion.</span></div>
<pre class="spec-snippet"><code>UCLASS(NotBlueprintable)&#10;class MYGAME_API AInternalGridManager : public AActor&#10;{&#10;    GENERATED_BODY()&#10;};</code></pre>
</div>
<div class="spec-card" data-macro="UCLASS" data-tag="Blueprints" data-search="blueprinttype uclass blueprints allows this class to be used as a variable type, function parameter, or return type in blueprints. blueprinttype does not automatically make a uobject subclassable in blueprint—add blueprintable too if you want blueprint children. uclass(blueprinttype) class mygame_api uitemdefinition : public uprimarydataasset { generated_body() };">
<div class="spec-card-head">
<code class="spec-name">BlueprintType</code>
<span class="spec-macro-badge spec-macro-uclass">UCLASS</span>
<span class="spec-tag-chip">Blueprints</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UCLASS(BlueprintType)&#10;class MYGAME_API UItemDefinition : public UPrimaryDataAsset&#10;{&#10;    GENERATED_BODY()&#10;};" aria-label="Copy BlueprintType C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Allows this class to be used as a variable type, function parameter, or return type in Blueprints.</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>BlueprintType does NOT automatically make a UObject subclassable in Blueprint—add Blueprintable too if you want Blueprint children.</span></div>
<pre class="spec-snippet"><code>UCLASS(BlueprintType)&#10;class MYGAME_API UItemDefinition : public UPrimaryDataAsset&#10;{&#10;    GENERATED_BODY()&#10;};</code></pre>
</div>
<div class="spec-card" data-macro="UCLASS" data-tag="API &amp; Lifecycle" data-search="abstract uclass api &amp; lifecycle marks the c++ class as an abstract base class so it cannot be spawned or placed directly in a level (only concrete subclasses can). pairs well with blueprintable when you want designers to create concrete blueprint variants (e.g., bp_enemygoblin) without ever dragging the c++ base class into a map. uclass(abstract, blueprintable) class mygame_api aenemybase : public acharacter { generated_body() };">
<div class="spec-card-head">
<code class="spec-name">Abstract</code>
<span class="spec-macro-badge spec-macro-uclass">UCLASS</span>
<span class="spec-tag-chip">API &amp; Lifecycle</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UCLASS(Abstract, Blueprintable)&#10;class MYGAME_API AEnemyBase : public ACharacter&#10;{&#10;    GENERATED_BODY()&#10;};" aria-label="Copy Abstract C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Marks the C++ class as an abstract base class so it cannot be spawned or placed directly in a level (only concrete subclasses can).</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>Pairs well with Blueprintable when you want designers to create concrete Blueprint variants (e.g., BP_EnemyGoblin) without ever dragging the C++ base class into a map.</span></div>
<pre class="spec-snippet"><code>UCLASS(Abstract, Blueprintable)&#10;class MYGAME_API AEnemyBase : public ACharacter&#10;{&#10;    GENERATED_BODY()&#10;};</code></pre>
</div>
<div class="spec-card" data-macro="UCLASS" data-tag="API &amp; Lifecycle" data-search="minimalapi uclass api &amp; lifecycle exports only the class's type info (staticclass/cast) across dll boundaries instead of every member function, speeding up link times. do not combine minimalapi with a class-level mymodule_api macro; instead annotate only the specific member functions you want exported with mymodule_api. uclass(minimalapi) class umyinternalhelper : public uobject { generated_body() public: mymodule_api void runhelper(); };">
<div class="spec-card-head">
<code class="spec-name">MinimalAPI</code>
<span class="spec-macro-badge spec-macro-uclass">UCLASS</span>
<span class="spec-tag-chip">API &amp; Lifecycle</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UCLASS(MinimalAPI)&#10;class UMyInternalHelper : public UObject&#10;{&#10;    GENERATED_BODY()&#10;public:&#10;    MYMODULE_API void RunHelper();&#10;};" aria-label="Copy MinimalAPI C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Exports only the class's type info (StaticClass/Cast) across DLL boundaries instead of every member function, speeding up link times.</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>Do NOT combine MinimalAPI with a class-level MYMODULE_API macro; instead annotate only the specific member functions you want exported with MYMODULE_API.</span></div>
<pre class="spec-snippet"><code>UCLASS(MinimalAPI)&#10;class UMyInternalHelper : public UObject&#10;{&#10;    GENERATED_BODY()&#10;public:&#10;    MYMODULE_API void RunHelper();&#10;};</code></pre>
</div>
<div class="spec-card" data-macro="UCLASS" data-tag="Serialization &amp; Config" data-search="config=game uclass serialization &amp; config associates the class's uproperty(config) fields with a specific ini hierarchy (game, engine, input, editorperprojectusersettings, etc.). pair with defaultconfig if you want saveconfig() to write into config/defaultgame.ini instead of saved/config/&lt;platform&gt;/game.ini. uclass(config = game, defaultconfig) class mygame_api umygamesettings : public udevelopersettings { generated_body() public: uproperty(config, editanywhere, category = &quot;gameplay&quot;) float globaldifficultyscale = 1.0f; };">
<div class="spec-card-head">
<code class="spec-name">Config=Game</code>
<span class="spec-macro-badge spec-macro-uclass">UCLASS</span>
<span class="spec-tag-chip">Serialization &amp; Config</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UCLASS(Config = Game, DefaultConfig)&#10;class MYGAME_API UMyGameSettings : public UDeveloperSettings&#10;{&#10;    GENERATED_BODY()&#10;public:&#10;    UPROPERTY(Config, EditAnywhere, Category = &quot;Gameplay&quot;)&#10;    float GlobalDifficultyScale = 1.0f;&#10;};" aria-label="Copy Config=Game C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Associates the class's UPROPERTY(Config) fields with a specific INI hierarchy (Game, Engine, Input, EditorPerProjectUserSettings, etc.).</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>Pair with DefaultConfig if you want SaveConfig() to write into Config/DefaultGame.ini instead of Saved/Config/&lt;Platform&gt;/Game.ini.</span></div>
<pre class="spec-snippet"><code>UCLASS(Config = Game, DefaultConfig)&#10;class MYGAME_API UMyGameSettings : public UDeveloperSettings&#10;{&#10;    GENERATED_BODY()&#10;public:&#10;    UPROPERTY(Config, EditAnywhere, Category = "Gameplay")&#10;    float GlobalDifficultyScale = 1.0f;&#10;};</code></pre>
</div>
<div class="spec-card" data-macro="UCLASS" data-tag="Serialization &amp; Config" data-search="defaultconfig uclass serialization &amp; config saves config properties directly to the project's default*.ini (under config/) rather than local user saved/config/. standard for udevelopersettings subclasses so team-wide project settings changes are tracked in source control. uclass(config = game, defaultconfig, meta = (displayname = &quot;my game settings&quot;)) class mygame_api umyprojectsettings : public udevelopersettings { generated_body() };">
<div class="spec-card-head">
<code class="spec-name">DefaultConfig</code>
<span class="spec-macro-badge spec-macro-uclass">UCLASS</span>
<span class="spec-tag-chip">Serialization &amp; Config</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UCLASS(Config = Game, DefaultConfig, meta = (DisplayName = &quot;My Game Settings&quot;))&#10;class MYGAME_API UMyProjectSettings : public UDeveloperSettings&#10;{&#10;    GENERATED_BODY()&#10;};" aria-label="Copy DefaultConfig C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Saves Config properties directly to the project's Default*.ini (under Config/) rather than local user Saved/Config/.</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>Standard for UDeveloperSettings subclasses so team-wide Project Settings changes are tracked in source control.</span></div>
<pre class="spec-snippet"><code>UCLASS(Config = Game, DefaultConfig, meta = (DisplayName = "My Game Settings"))&#10;class MYGAME_API UMyProjectSettings : public UDeveloperSettings&#10;{&#10;    GENERATED_BODY()&#10;};</code></pre>
</div>
<div class="spec-card" data-macro="UCLASS" data-tag="Editor &amp; Details" data-search="hidedropdown uclass editor &amp; details hides this class from class-picker dropdowns in the editor (such as tsubclassof pickers). great for internal base classes or test harnesses that shouldn't pollute designer dropdown menus. uclass(abstract, hidedropdown) class mygame_api ubaseinternalaction : public uobject { generated_body() };">
<div class="spec-card-head">
<code class="spec-name">HideDropdown</code>
<span class="spec-macro-badge spec-macro-uclass">UCLASS</span>
<span class="spec-tag-chip">Editor &amp; Details</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UCLASS(Abstract, HideDropdown)&#10;class MYGAME_API UBaseInternalAction : public UObject&#10;{&#10;    GENERATED_BODY()&#10;};" aria-label="Copy HideDropdown C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Hides this class from class-picker dropdowns in the Editor (such as TSubclassOf pickers).</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>Great for internal base classes or test harnesses that shouldn't pollute designer dropdown menus.</span></div>
<pre class="spec-snippet"><code>UCLASS(Abstract, HideDropdown)&#10;class MYGAME_API UBaseInternalAction : public UObject&#10;{&#10;    GENERATED_BODY()&#10;};</code></pre>
</div>
<div class="spec-card" data-macro="UCLASS" data-tag="Editor &amp; Details" data-search="placeable uclass editor &amp; details allows the actor class to be dragged into a level in the unreal editor (inherited by default on aactor). only needed to re-enable placement on a subclass whose parent was marked notplaceable. uclass(placeable) class mygame_api acustomvolume : public avolume { generated_body() };">
<div class="spec-card-head">
<code class="spec-name">Placeable</code>
<span class="spec-macro-badge spec-macro-uclass">UCLASS</span>
<span class="spec-tag-chip">Editor &amp; Details</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UCLASS(Placeable)&#10;class MYGAME_API ACustomVolume : public AVolume&#10;{&#10;    GENERATED_BODY()&#10;};" aria-label="Copy Placeable C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Allows the Actor class to be dragged into a level in the Unreal Editor (inherited by default on AActor).</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>Only needed to re-enable placement on a subclass whose parent was marked NotPlaceable.</span></div>
<pre class="spec-snippet"><code>UCLASS(Placeable)&#10;class MYGAME_API ACustomVolume : public AVolume&#10;{&#10;    GENERATED_BODY()&#10;};</code></pre>
</div>
<div class="spec-card" data-macro="UCLASS" data-tag="Editor &amp; Details" data-search="notplaceable uclass editor &amp; details prevents the actor class from being placed manually in a level (still spawnable at runtime via spawnactor). ideal for runtime-only actors like projectiles, temporary pickups, or dynamically spawned managers. uclass(notplaceable) class mygame_api aplasmaprojectile : public aactor { generated_body() };">
<div class="spec-card-head">
<code class="spec-name">NotPlaceable</code>
<span class="spec-macro-badge spec-macro-uclass">UCLASS</span>
<span class="spec-tag-chip">Editor &amp; Details</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UCLASS(NotPlaceable)&#10;class MYGAME_API APlasmaProjectile : public AActor&#10;{&#10;    GENERATED_BODY()&#10;};" aria-label="Copy NotPlaceable C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Prevents the Actor class from being placed manually in a level (still spawnable at runtime via SpawnActor).</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>Ideal for runtime-only Actors like projectiles, temporary pickups, or dynamically spawned managers.</span></div>
<pre class="spec-snippet"><code>UCLASS(NotPlaceable)&#10;class MYGAME_API APlasmaProjectile : public AActor&#10;{&#10;    GENERATED_BODY()&#10;};</code></pre>
</div>
<div class="spec-card" data-macro="UCLASS" data-tag="Editor &amp; Details" data-search="classgroup=(custom) uclass editor &amp; details categorizes an actor or component under the given group in the editor's class viewer and add component menu. for custom uactorcomponents, combine classgroup=(custom) with meta=(blueprintspawnablecomponent) so designers can actually add it in blueprints. uclass(classgroup = (combat), meta = (blueprintspawnablecomponent)) class mygame_api uhealthcomponent : public uactorcomponent { generated_body() };">
<div class="spec-card-head">
<code class="spec-name">ClassGroup=(Custom)</code>
<span class="spec-macro-badge spec-macro-uclass">UCLASS</span>
<span class="spec-tag-chip">Editor &amp; Details</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UCLASS(ClassGroup = (Combat), meta = (BlueprintSpawnableComponent))&#10;class MYGAME_API UHealthComponent : public UActorComponent&#10;{&#10;    GENERATED_BODY()&#10;};" aria-label="Copy ClassGroup=(Custom) C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Categorizes an Actor or Component under the given group in the Editor's Class Viewer and Add Component menu.</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>For custom UActorComponents, combine ClassGroup=(Custom) with meta=(BlueprintSpawnableComponent) so designers can actually add it in Blueprints.</span></div>
<pre class="spec-snippet"><code>UCLASS(ClassGroup = (Combat), meta = (BlueprintSpawnableComponent))&#10;class MYGAME_API UHealthComponent : public UActorComponent&#10;{&#10;    GENERATED_BODY()&#10;};</code></pre>
</div>
<div class="spec-card" data-macro="UCLASS" data-tag="API &amp; Lifecycle" data-search="within=outerclass uclass api &amp; lifecycle enforces that instances of this uobject can only be created with an outer of the specified class (and generates a typed getouterouterclass() helper). newobject&lt;umysubobj&gt;(wrongouter) will assert at runtime if the outer does not inherit from the specified class. uclass(within = playercontroller) class mygame_api uinputbufferobject : public uobject { generated_body() };">
<div class="spec-card-head">
<code class="spec-name">Within=OuterClass</code>
<span class="spec-macro-badge spec-macro-uclass">UCLASS</span>
<span class="spec-tag-chip">API &amp; Lifecycle</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UCLASS(Within = PlayerController)&#10;class MYGAME_API UInputBufferObject : public UObject&#10;{&#10;    GENERATED_BODY()&#10;};" aria-label="Copy Within=OuterClass C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Enforces that instances of this UObject can only be created with an Outer of the specified class (and generates a typed GetOuterOuterClass() helper).</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>NewObject&lt;UMySubObj&gt;(WrongOuter) will assert at runtime if the Outer does not inherit from the specified class.</span></div>
<pre class="spec-snippet"><code>UCLASS(Within = PlayerController)&#10;class MYGAME_API UInputBufferObject : public UObject&#10;{&#10;    GENERATED_BODY()&#10;};</code></pre>
</div>
<div class="spec-card" data-macro="USTRUCT / UENUM" data-tag="Blueprints" data-search="ustruct(blueprinttype) ustruct / uenum blueprints exposes a c++ value struct to blueprints as a variable, break/make node, and datatable row type. struct names must start with 'f' and include generated_body(). remember to initialize all numeric fields (e.g., = 0.0f) so make nodes start with clean defaults. ustruct(blueprinttype) struct fdamagepacket { generated_body() uproperty(editanywhere, blueprintreadwrite, category = &quot;combat&quot;) float amount = 0.0f; uproperty(editanywhere, blueprintreadwrite, category = &quot;combat&quot;) bool biscritical = false; };">
<div class="spec-card-head">
<code class="spec-name">USTRUCT(BlueprintType)</code>
<span class="spec-macro-badge spec-macro-ustruct">USTRUCT / UENUM</span>
<span class="spec-tag-chip">Blueprints</span>
<button type="button" class="cvar-copy-btn" data-copy-text="USTRUCT(BlueprintType)&#10;struct FDamagePacket&#10;{&#10;    GENERATED_BODY()&#10;&#10;    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = &quot;Combat&quot;)&#10;    float Amount = 0.0f;&#10;&#10;    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = &quot;Combat&quot;)&#10;    bool bIsCritical = false;&#10;};" aria-label="Copy USTRUCT(BlueprintType) C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Exposes a C++ value struct to Blueprints as a variable, Break/Make node, and DataTable row type.</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>Struct names must start with 'F' and include GENERATED_BODY(). Remember to initialize all numeric fields (e.g., = 0.0f) so Make nodes start with clean defaults.</span></div>
<pre class="spec-snippet"><code>USTRUCT(BlueprintType)&#10;struct FDamagePacket&#10;{&#10;    GENERATED_BODY()&#10;&#10;    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Combat")&#10;    float Amount = 0.0f;&#10;&#10;    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Combat")&#10;    bool bIsCritical = false;&#10;};</code></pre>
</div>
<div class="spec-card" data-macro="USTRUCT / UENUM" data-tag="Serialization &amp; Config" data-search="ustruct(atomic) ustruct / uenum serialization &amp; config instructs unreal's delta serialization to always serialize the entire struct as a single indivisible unit rather than per-property deltas. important for math/transform-like structs where partial property overrides in blueprints or instanced assets would produce an invalid state. ustruct(atomic, blueprinttype) struct fgridcoord { generated_body() uproperty(editanywhere, blueprintreadwrite) int32 x = 0; uproperty(editanywhere, blueprintreadwrite) int32 y = 0; };">
<div class="spec-card-head">
<code class="spec-name">USTRUCT(Atomic)</code>
<span class="spec-macro-badge spec-macro-ustruct">USTRUCT / UENUM</span>
<span class="spec-tag-chip">Serialization &amp; Config</span>
<button type="button" class="cvar-copy-btn" data-copy-text="USTRUCT(Atomic, BlueprintType)&#10;struct FGridCoord&#10;{&#10;    GENERATED_BODY()&#10;&#10;    UPROPERTY(EditAnywhere, BlueprintReadWrite)&#10;    int32 X = 0;&#10;&#10;    UPROPERTY(EditAnywhere, BlueprintReadWrite)&#10;    int32 Y = 0;&#10;};" aria-label="Copy USTRUCT(Atomic) C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Instructs Unreal's delta serialization to always serialize the entire struct as a single indivisible unit rather than per-property deltas.</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>Important for math/transform-like structs where partial property overrides in Blueprints or instanced assets would produce an invalid state.</span></div>
<pre class="spec-snippet"><code>USTRUCT(Atomic, BlueprintType)&#10;struct FGridCoord&#10;{&#10;    GENERATED_BODY()&#10;&#10;    UPROPERTY(EditAnywhere, BlueprintReadWrite)&#10;    int32 X = 0;&#10;&#10;    UPROPERTY(EditAnywhere, BlueprintReadWrite)&#10;    int32 Y = 0;&#10;};</code></pre>
</div>
<div class="spec-card" data-macro="USTRUCT / UENUM" data-tag="API &amp; Lifecycle" data-search="ustruct(noexport) ustruct / uenum api &amp; lifecycle declares a reflected struct whose c++ declaration is hand-written in a header without uht generating a duplicate struct declaration. rarely needed in game code—primarily used by core engine math/mirror headers. game structs should use standard ustruct(blueprinttype) + generated_body(). ustruct(noexport) struct fcustommirrorstruct { uproperty() int32 value; };">
<div class="spec-card-head">
<code class="spec-name">USTRUCT(NoExport)</code>
<span class="spec-macro-badge spec-macro-ustruct">USTRUCT / UENUM</span>
<span class="spec-tag-chip">API &amp; Lifecycle</span>
<button type="button" class="cvar-copy-btn" data-copy-text="USTRUCT(NoExport)&#10;struct FCustomMirrorStruct&#10;{&#10;    UPROPERTY()&#10;    int32 Value;&#10;};" aria-label="Copy USTRUCT(NoExport) C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Declares a reflected struct whose C++ declaration is hand-written in a header without UHT generating a duplicate struct declaration.</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>Rarely needed in game code—primarily used by core engine math/mirror headers. Game structs should use standard USTRUCT(BlueprintType) + GENERATED_BODY().</span></div>
<pre class="spec-snippet"><code>USTRUCT(NoExport)&#10;struct FCustomMirrorStruct&#10;{&#10;    UPROPERTY()&#10;    int32 Value;&#10;};</code></pre>
</div>
<div class="spec-card" data-macro="USTRUCT / UENUM" data-tag="Blueprints" data-search="uenum(blueprinttype) ustruct / uenum blueprints exposes a strongly-typed c++ enum class (backed by uint8) to blueprints and the details panel. blueprint-exposed uenums must use ': uint8' as their underlying type (int32 is rejected by uht for blueprinttype enums). uenum(blueprinttype) enum class eweaponstate : uint8 { idle umeta(displayname = &quot;idle&quot;), firing umeta(displayname = &quot;firing&quot;), reloading umeta(displayname = &quot;reloading&quot;) };">
<div class="spec-card-head">
<code class="spec-name">UENUM(BlueprintType)</code>
<span class="spec-macro-badge spec-macro-ustruct">USTRUCT / UENUM</span>
<span class="spec-tag-chip">Blueprints</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UENUM(BlueprintType)&#10;enum class EWeaponState : uint8&#10;{&#10;    Idle      UMETA(DisplayName = &quot;Idle&quot;),&#10;    Firing    UMETA(DisplayName = &quot;Firing&quot;),&#10;    Reloading UMETA(DisplayName = &quot;Reloading&quot;)&#10;};" aria-label="Copy UENUM(BlueprintType) C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Exposes a strongly-typed C++ enum class (backed by uint8) to Blueprints and the Details panel.</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>Blueprint-exposed UENUMs MUST use ': uint8' as their underlying type (int32 is rejected by UHT for BlueprintType enums).</span></div>
<pre class="spec-snippet"><code>UENUM(BlueprintType)&#10;enum class EWeaponState : uint8&#10;{&#10;    Idle      UMETA(DisplayName = "Idle"),&#10;    Firing    UMETA(DisplayName = "Firing"),&#10;    Reloading UMETA(DisplayName = "Reloading")&#10;};</code></pre>
</div>
<div class="spec-card" data-macro="USTRUCT / UENUM" data-tag="Editor &amp; Details" data-search="bitflags / useenumvaluesasmaskvaluesineditor ustruct / uenum editor &amp; details turns a uenum into a multi-select bitmask dropdown in the editor when paired with an int32 uproperty using meta=(bitmask, bitmaskenum=...). with useenumvaluesasmaskvaluesineditor=&quot;true&quot;, give each enum entry explicit power-of-two values (1 &lt;&lt; 0, 1 &lt;&lt; 1, 1 &lt;&lt; 2) and add enum_class_flags(emyflags). uenum(blueprinttype, meta = (bitflags, useenumvaluesasmaskvaluesineditor = &quot;true&quot;)) enum class estatusflags : uint8 { none = 0 umeta(hidden), burn = 1 &lt;&lt; 0, freeze = 1 &lt;&lt; 1, stun = 1 &lt;&lt; 2 }; enum_class_flags(estatusflags); uproperty(editanywhere, blueprintreadwrite, meta = (bitmask, bitmaskenum = &quot;/script/mygame.estatusflags&quot;)) int32 activestatuses = 0;">
<div class="spec-card-head">
<code class="spec-name">Bitflags / UseEnumValuesAsMaskValuesInEditor</code>
<span class="spec-macro-badge spec-macro-ustruct">USTRUCT / UENUM</span>
<span class="spec-tag-chip">Editor &amp; Details</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UENUM(BlueprintType, meta = (Bitflags, UseEnumValuesAsMaskValuesInEditor = &quot;true&quot;))&#10;enum class EStatusFlags : uint8&#10;{&#10;    None   = 0      UMETA(Hidden),&#10;    Burn   = 1 &lt;&lt; 0,&#10;    Freeze = 1 &lt;&lt; 1,&#10;    Stun   = 1 &lt;&lt; 2&#10;};&#10;ENUM_CLASS_FLAGS(EStatusFlags);&#10;&#10;UPROPERTY(EditAnywhere, BlueprintReadWrite, meta = (Bitmask, BitmaskEnum = &quot;/Script/MyGame.EStatusFlags&quot;))&#10;int32 ActiveStatuses = 0;" aria-label="Copy Bitflags / UseEnumValuesAsMaskValuesInEditor C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Turns a UENUM into a multi-select bitmask dropdown in the Editor when paired with an int32 UPROPERTY using meta=(Bitmask, BitmaskEnum=...).</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>With UseEnumValuesAsMaskValuesInEditor=&quot;true&quot;, give each enum entry explicit power-of-two values (1 &lt;&lt; 0, 1 &lt;&lt; 1, 1 &lt;&lt; 2) and add ENUM_CLASS_FLAGS(EMyFlags).</span></div>
<pre class="spec-snippet"><code>UENUM(BlueprintType, meta = (Bitflags, UseEnumValuesAsMaskValuesInEditor = "true"))&#10;enum class EStatusFlags : uint8&#10;{&#10;    None   = 0      UMETA(Hidden),&#10;    Burn   = 1 &lt;&lt; 0,&#10;    Freeze = 1 &lt;&lt; 1,&#10;    Stun   = 1 &lt;&lt; 2&#10;};&#10;ENUM_CLASS_FLAGS(EStatusFlags);&#10;&#10;UPROPERTY(EditAnywhere, BlueprintReadWrite, meta = (Bitmask, BitmaskEnum = "/Script/MyGame.EStatusFlags"))&#10;int32 ActiveStatuses = 0;</code></pre>
</div>
<div class="spec-card" data-macro="meta=(...)" data-tag="UMG &amp; Slate" data-search="bindwidget meta=(...) umg &amp; slate automatically binds a c++ uuserwidget pointer to a designer-placed widget with the exact same name and compatible class in the child widget blueprint. if the blueprint is missing a widget with that exact name or uses the wrong type, the widget blueprint will refuse to compile until it matches. uproperty(meta = (bindwidget)) tobjectptr&lt;utextblock&gt; scoretext;">
<div class="spec-card-head">
<code class="spec-name">BindWidget</code>
<span class="spec-macro-badge spec-macro-meta">meta=(...)</span>
<span class="spec-tag-chip">UMG &amp; Slate</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UPROPERTY(meta = (BindWidget))&#10;TObjectPtr&lt;UTextBlock&gt; ScoreText;" aria-label="Copy BindWidget C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Automatically binds a C++ UUserWidget pointer to a designer-placed widget with the exact same name and compatible class in the child Widget Blueprint.</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>If the Blueprint is missing a widget with that exact name or uses the wrong type, the Widget Blueprint will refuse to compile until it matches.</span></div>
<pre class="spec-snippet"><code>UPROPERTY(meta = (BindWidget))&#10;TObjectPtr&lt;UTextBlock&gt; ScoreText;</code></pre>
</div>
<div class="spec-card" data-macro="meta=(...)" data-tag="UMG &amp; Slate" data-search="bindwidgetoptional meta=(...) umg &amp; slate same as bindwidget, except the widget blueprint still compiles if the designer omits the widget (the c++ pointer simply remains nullptr). always null-check optional bound widgets (if (subtitletext) { ... }) in nativeconstruct and update methods. uproperty(meta = (bindwidgetoptional)) tobjectptr&lt;utextblock&gt; subtitletext;">
<div class="spec-card-head">
<code class="spec-name">BindWidgetOptional</code>
<span class="spec-macro-badge spec-macro-meta">meta=(...)</span>
<span class="spec-tag-chip">UMG &amp; Slate</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UPROPERTY(meta = (BindWidgetOptional))&#10;TObjectPtr&lt;UTextBlock&gt; SubtitleText;" aria-label="Copy BindWidgetOptional C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Same as BindWidget, except the Widget Blueprint still compiles if the designer omits the widget (the C++ pointer simply remains nullptr).</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>Always null-check optional bound widgets (if (SubtitleText) { ... }) in NativeConstruct and update methods.</span></div>
<pre class="spec-snippet"><code>UPROPERTY(meta = (BindWidgetOptional))&#10;TObjectPtr&lt;UTextBlock&gt; SubtitleText;</code></pre>
</div>
<div class="spec-card" data-macro="meta=(...)" data-tag="UMG &amp; Slate" data-search="bindwidgetanim meta=(...) umg &amp; slate binds a uwidgetanimation* property to an animation timeline of the same name created in the umg widget blueprint. must be combined with the transient specifier on the uproperty, or uht will fail to compile. uproperty(transient, meta = (bindwidgetanim)) tobjectptr&lt;uwidgetanimation&gt; fadeinanim;">
<div class="spec-card-head">
<code class="spec-name">BindWidgetAnim</code>
<span class="spec-macro-badge spec-macro-meta">meta=(...)</span>
<span class="spec-tag-chip">UMG &amp; Slate</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UPROPERTY(Transient, meta = (BindWidgetAnim))&#10;TObjectPtr&lt;UWidgetAnimation&gt; FadeInAnim;" aria-label="Copy BindWidgetAnim C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Binds a UWidgetAnimation* property to an animation timeline of the same name created in the UMG Widget Blueprint.</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>MUST be combined with the Transient specifier on the UPROPERTY, or UHT will fail to compile.</span></div>
<pre class="spec-snippet"><code>UPROPERTY(Transient, meta = (BindWidgetAnim))&#10;TObjectPtr&lt;UWidgetAnimation&gt; FadeInAnim;</code></pre>
</div>
<div class="spec-card" data-macro="meta=(...)" data-tag="Blueprints" data-search="allowprivateaccess=&quot;true&quot; meta=(...) blueprints allows a private c++ member variable to be exposed with blueprintreadwrite or blueprintreadonly while keeping c++ encapsulation intact. the cleanest ue c++ pattern: keep components and tuning fields private in c++ while exposing them safely to blueprints and the details panel. private: uproperty(visibleanywhere, blueprintreadonly, category = &quot;components&quot;, meta = (allowprivateaccess = &quot;true&quot;)) tobjectptr&lt;ucameracomponent&gt; followcamera;">
<div class="spec-card-head">
<code class="spec-name">AllowPrivateAccess=&quot;true&quot;</code>
<span class="spec-macro-badge spec-macro-meta">meta=(...)</span>
<span class="spec-tag-chip">Blueprints</span>
<button type="button" class="cvar-copy-btn" data-copy-text="private:&#10;    UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = &quot;Components&quot;, meta = (AllowPrivateAccess = &quot;true&quot;))&#10;    TObjectPtr&lt;UCameraComponent&gt; FollowCamera;" aria-label="Copy AllowPrivateAccess=&quot;true&quot; C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Allows a private C++ member variable to be exposed with BlueprintReadWrite or BlueprintReadOnly while keeping C++ encapsulation intact.</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>The cleanest UE C++ pattern: keep components and tuning fields private in C++ while exposing them safely to Blueprints and the Details panel.</span></div>
<pre class="spec-snippet"><code>private:&#10;    UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "Components", meta = (AllowPrivateAccess = "true"))&#10;    TObjectPtr&lt;UCameraComponent&gt; FollowCamera;</code></pre>
</div>
<div class="spec-card" data-macro="meta=(...)" data-tag="Editor &amp; Details" data-search="clampmin / clampmax meta=(...) editor &amp; details enforces hard lower and upper numeric limits on what designers can type or drag into a property in the details panel. only clamps editor ui input—c++ code and blueprint set nodes can still assign out-of-range values unless you clamp in code. uproperty(editanywhere, blueprintreadwrite, category = &quot;audio&quot;, meta = (clampmin = &quot;0.0&quot;, clampmax = &quot;1.0&quot;)) float volume = 0.75f;">
<div class="spec-card-head">
<code class="spec-name">ClampMin / ClampMax</code>
<span class="spec-macro-badge spec-macro-meta">meta=(...)</span>
<span class="spec-tag-chip">Editor &amp; Details</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = &quot;Audio&quot;, meta = (ClampMin = &quot;0.0&quot;, ClampMax = &quot;1.0&quot;))&#10;float Volume = 0.75f;" aria-label="Copy ClampMin / ClampMax C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Enforces hard lower and upper numeric limits on what designers can type or drag into a property in the Details panel.</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>Only clamps Editor UI input—C++ code and Blueprint Set nodes can still assign out-of-range values unless you clamp in code.</span></div>
<pre class="spec-snippet"><code>UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Audio", meta = (ClampMin = "0.0", ClampMax = "1.0"))&#10;float Volume = 0.75f;</code></pre>
</div>
<div class="spec-card" data-macro="meta=(...)" data-tag="Editor &amp; Details" data-search="uimin / uimax meta=(...) editor &amp; details sets the comfortable slider drag range in the details panel while still letting designers type larger or smaller values manually. combine with clampmin=&quot;0.0&quot; to prevent negative numbers while keeping the slider easy to drag between common values like 0–100. uproperty(editanywhere, category = &quot;movement&quot;, meta = (clampmin = &quot;0.0&quot;, uimin = &quot;100.0&quot;, uimax = &quot;1200.0&quot;)) float walkspeed = 600.0f;">
<div class="spec-card-head">
<code class="spec-name">UIMin / UIMax</code>
<span class="spec-macro-badge spec-macro-meta">meta=(...)</span>
<span class="spec-tag-chip">Editor &amp; Details</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UPROPERTY(EditAnywhere, Category = &quot;Movement&quot;, meta = (ClampMin = &quot;0.0&quot;, UIMin = &quot;100.0&quot;, UIMax = &quot;1200.0&quot;))&#10;float WalkSpeed = 600.0f;" aria-label="Copy UIMin / UIMax C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Sets the comfortable slider drag range in the Details panel while still letting designers type larger or smaller values manually.</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>Combine with ClampMin=&quot;0.0&quot; to prevent negative numbers while keeping the slider easy to drag between common values like 0–100.</span></div>
<pre class="spec-snippet"><code>UPROPERTY(EditAnywhere, Category = "Movement", meta = (ClampMin = "0.0", UIMin = "100.0", UIMax = "1200.0"))&#10;float WalkSpeed = 600.0f;</code></pre>
</div>
<div class="spec-card" data-macro="meta=(...)" data-tag="Editor &amp; Details" data-search="editcondition meta=(...) editor &amp; details enables or grays out a property in the details panel based on a boolean property or simple expression (e.g., &quot;busecustomcolor&quot; or &quot;mode == emode::custom&quot;). without editconditionhides, disabled properties stay visible but grayed out—add editconditionhides to hide them completely when false. uproperty(editanywhere, category = &quot;loot&quot;) bool bdropbonusitem = false; uproperty(editanywhere, category = &quot;loot&quot;, meta = (editcondition = &quot;bdropbonusitem&quot;)) float bonusdropchance = 0.25f;">
<div class="spec-card-head">
<code class="spec-name">EditCondition</code>
<span class="spec-macro-badge spec-macro-meta">meta=(...)</span>
<span class="spec-tag-chip">Editor &amp; Details</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UPROPERTY(EditAnywhere, Category = &quot;Loot&quot;)&#10;bool bDropBonusItem = false;&#10;&#10;UPROPERTY(EditAnywhere, Category = &quot;Loot&quot;, meta = (EditCondition = &quot;bDropBonusItem&quot;))&#10;float BonusDropChance = 0.25f;" aria-label="Copy EditCondition C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Enables or grays out a property in the Details panel based on a boolean property or simple expression (e.g., &quot;bUseCustomColor&quot; or &quot;Mode == EMode::Custom&quot;).</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>Without EditConditionHides, disabled properties stay visible but grayed out—add EditConditionHides to hide them completely when false.</span></div>
<pre class="spec-snippet"><code>UPROPERTY(EditAnywhere, Category = "Loot")&#10;bool bDropBonusItem = false;&#10;&#10;UPROPERTY(EditAnywhere, Category = "Loot", meta = (EditCondition = "bDropBonusItem"))&#10;float BonusDropChance = 0.25f;</code></pre>
</div>
<div class="spec-card" data-macro="meta=(...)" data-tag="Editor &amp; Details" data-search="editconditionhides meta=(...) editor &amp; details hides a property completely in the details panel whenever its editcondition evaluates to false. always pair with editcondition=&quot;...&quot;; it has no effect on its own. uproperty(editanywhere, category = &quot;lighting&quot;, meta = (editcondition = &quot;boverrideintensity&quot;, editconditionhides)) float customintensity = 5000.0f;">
<div class="spec-card-head">
<code class="spec-name">EditConditionHides</code>
<span class="spec-macro-badge spec-macro-meta">meta=(...)</span>
<span class="spec-tag-chip">Editor &amp; Details</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UPROPERTY(EditAnywhere, Category = &quot;Lighting&quot;, meta = (EditCondition = &quot;bOverrideIntensity&quot;, EditConditionHides))&#10;float CustomIntensity = 5000.0f;" aria-label="Copy EditConditionHides C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Hides a property completely in the Details panel whenever its EditCondition evaluates to false.</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>Always pair with EditCondition=&quot;...&quot;; it has no effect on its own.</span></div>
<pre class="spec-snippet"><code>UPROPERTY(EditAnywhere, Category = "Lighting", meta = (EditCondition = "bOverrideIntensity", EditConditionHides))&#10;float CustomIntensity = 5000.0f;</code></pre>
</div>
<div class="spec-card" data-macro="meta=(...)" data-tag="Editor &amp; Details" data-search="makeeditwidget meta=(...) editor &amp; details displays an interactive 3d gizmo handle in the level viewport for an fvector or ftransform property (in the actor's local space). the fvector/ftransform is stored in local actor space—transform it with getactortransform().transformposition(localpoint) when using it in world space. uproperty(editanywhere, blueprintreadwrite, category = &quot;patrol&quot;, meta = (makeeditwidget = &quot;true&quot;)) fvector patrolendpoint = fvector(400.0f, 0.0f, 0.0f);">
<div class="spec-card-head">
<code class="spec-name">MakeEditWidget</code>
<span class="spec-macro-badge spec-macro-meta">meta=(...)</span>
<span class="spec-tag-chip">Editor &amp; Details</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = &quot;Patrol&quot;, meta = (MakeEditWidget = &quot;true&quot;))&#10;FVector PatrolEndPoint = FVector(400.0f, 0.0f, 0.0f);" aria-label="Copy MakeEditWidget C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Displays an interactive 3D gizmo handle in the Level Viewport for an FVector or FTransform property (in the Actor's local space).</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>The FVector/FTransform is stored in local Actor space—transform it with GetActorTransform().TransformPosition(LocalPoint) when using it in world space.</span></div>
<pre class="spec-snippet"><code>UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Patrol", meta = (MakeEditWidget = "true"))&#10;FVector PatrolEndPoint = FVector(400.0f, 0.0f, 0.0f);</code></pre>
</div>
<div class="spec-card" data-macro="meta=(...)" data-tag="Blueprints" data-search="exposeonspawn=&quot;true&quot; meta=(...) blueprints turns the property into an input pin directly on blueprint 'spawn actor from class' and 'create widget' nodes. must be paired with blueprintreadwrite (or blueprintreadonly + editanywhere) so the blueprint compiler can expose the pin. uproperty(editanywhere, blueprintreadwrite, category = &quot;projectile&quot;, meta = (exposeonspawn = &quot;true&quot;)) float initialspeed = 2000.0f;">
<div class="spec-card-head">
<code class="spec-name">ExposeOnSpawn=&quot;true&quot;</code>
<span class="spec-macro-badge spec-macro-meta">meta=(...)</span>
<span class="spec-tag-chip">Blueprints</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = &quot;Projectile&quot;, meta = (ExposeOnSpawn = &quot;true&quot;))&#10;float InitialSpeed = 2000.0f;" aria-label="Copy ExposeOnSpawn=&quot;true&quot; C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Turns the property into an input pin directly on Blueprint 'Spawn Actor from Class' and 'Create Widget' nodes.</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>Must be paired with BlueprintReadWrite (or BlueprintReadOnly + EditAnywhere) so the Blueprint compiler can expose the pin.</span></div>
<pre class="spec-snippet"><code>UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Projectile", meta = (ExposeOnSpawn = "true"))&#10;float InitialSpeed = 2000.0f;</code></pre>
</div>
<div class="spec-card" data-macro="meta=(...)" data-tag="Editor &amp; Details" data-search="displayname=&quot;...&quot; meta=(...) editor &amp; details overrides the human-readable name shown in the details panel, blueprint node title, or enum dropdown without renaming the c++ symbol. especially helpful for cleanly displaying acronyms (like &quot;hp&quot; or &quot;fov&quot;) or friendlier blueprint node titles without breaking c++ naming conventions. ufunction(blueprintcallable, category = &quot;inventory&quot;, meta = (displayname = &quot;add item to bag&quot;)) bool additem(fname itemid, int32 quantity);">
<div class="spec-card-head">
<code class="spec-name">DisplayName=&quot;...&quot;</code>
<span class="spec-macro-badge spec-macro-meta">meta=(...)</span>
<span class="spec-tag-chip">Editor &amp; Details</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UFUNCTION(BlueprintCallable, Category = &quot;Inventory&quot;, meta = (DisplayName = &quot;Add Item to Bag&quot;))&#10;bool AddItem(FName ItemId, int32 Quantity);" aria-label="Copy DisplayName=&quot;...&quot; C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Overrides the human-readable name shown in the Details panel, Blueprint node title, or enum dropdown without renaming the C++ symbol.</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>Especially helpful for cleanly displaying acronyms (like &quot;HP&quot; or &quot;FOV&quot;) or friendlier Blueprint node titles without breaking C++ naming conventions.</span></div>
<pre class="spec-snippet"><code>UFUNCTION(BlueprintCallable, Category = "Inventory", meta = (DisplayName = "Add Item to Bag"))&#10;bool AddItem(FName ItemId, int32 Quantity);</code></pre>
</div>
<div class="spec-card" data-macro="meta=(...)" data-tag="Editor &amp; Details" data-search="tooltip=&quot;...&quot; meta=(...) editor &amp; details sets an explicit hover tooltip in the details panel and blueprint editor (overrides the c++ doc comment). for normal documentation, a standard /** ... */ comment right above the uproperty/ufunction already becomes the tooltip—use meta=(tooltip=...) when you want a shorter designer-focused hint. uproperty(editanywhere, category = &quot;combat&quot;, meta = (tooltip = &quot;seconds before the shield begins recharging after taking damage.&quot;)) float shieldrechargedelay = 3.5f;">
<div class="spec-card-head">
<code class="spec-name">ToolTip=&quot;...&quot;</code>
<span class="spec-macro-badge spec-macro-meta">meta=(...)</span>
<span class="spec-tag-chip">Editor &amp; Details</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UPROPERTY(EditAnywhere, Category = &quot;Combat&quot;, meta = (ToolTip = &quot;Seconds before the shield begins recharging after taking damage.&quot;))&#10;float ShieldRechargeDelay = 3.5f;" aria-label="Copy ToolTip=&quot;...&quot; C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Sets an explicit hover tooltip in the Details panel and Blueprint editor (overrides the C++ doc comment).</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>For normal documentation, a standard /** ... */ comment right above the UPROPERTY/UFUNCTION already becomes the tooltip—use meta=(ToolTip=...) when you want a shorter designer-focused hint.</span></div>
<pre class="spec-snippet"><code>UPROPERTY(EditAnywhere, Category = "Combat", meta = (ToolTip = "Seconds before the shield begins recharging after taking damage."))&#10;float ShieldRechargeDelay = 3.5f;</code></pre>
</div>
<div class="spec-card" data-macro="meta=(...)" data-tag="API &amp; Lifecycle" data-search="deprecatedfunction meta=(...) api &amp; lifecycle flags a blueprint-exposed ufunction as deprecated and displays a custom migration message as a blueprint compiler warning. pair with deprecationmessage=&quot;...&quot; and ue_deprecated(5.9, &quot;...&quot;) on the c++ declaration so both blueprint and c++ callers get clear upgrade guidance. ufunction(blueprintcallable, category = &quot;combat&quot;, meta = (deprecatedfunction, deprecationmessage = &quot;use applydamagepacket instead.&quot;)) void applylegacydamage(float amount);">
<div class="spec-card-head">
<code class="spec-name">DeprecatedFunction</code>
<span class="spec-macro-badge spec-macro-meta">meta=(...)</span>
<span class="spec-tag-chip">API &amp; Lifecycle</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UFUNCTION(BlueprintCallable, Category = &quot;Combat&quot;, meta = (DeprecatedFunction, DeprecationMessage = &quot;Use ApplyDamagePacket instead.&quot;))&#10;void ApplyLegacyDamage(float Amount);" aria-label="Copy DeprecatedFunction C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Flags a Blueprint-exposed UFUNCTION as deprecated and displays a custom migration message as a Blueprint compiler warning.</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>Pair with DeprecationMessage=&quot;...&quot; and UE_DEPRECATED(5.9, &quot;...&quot;) on the C++ declaration so both Blueprint and C++ callers get clear upgrade guidance.</span></div>
<pre class="spec-snippet"><code>UFUNCTION(BlueprintCallable, Category = "Combat", meta = (DeprecatedFunction, DeprecationMessage = "Use ApplyDamagePacket instead."))&#10;void ApplyLegacyDamage(float Amount);</code></pre>
</div>
<div class="spec-card" data-macro="meta=(...)" data-tag="Blueprints" data-search="worldcontext=&quot;worldcontextobject&quot; meta=(...) blueprints automatically hides and wires the worldcontextobject parameter on static ublueprintfunctionlibrary functions when called from blueprints. the string value must match the exact c++ parameter name. always resolve the world with gengine-&gt;getworldfromcontextobject(worldcontextobject, egetworlderrormode::logandreturnnull). ufunction(blueprintcallable, category = &quot;spawning&quot;, meta = (worldcontext = &quot;worldcontextobject&quot;)) static aactor* spawnmanagedactor(const uobject* worldcontextobject, tsubclassof&lt;aactor&gt; actorclass, ftransform spawntransform);">
<div class="spec-card-head">
<code class="spec-name">WorldContext=&quot;WorldContextObject&quot;</code>
<span class="spec-macro-badge spec-macro-meta">meta=(...)</span>
<span class="spec-tag-chip">Blueprints</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UFUNCTION(BlueprintCallable, Category = &quot;Spawning&quot;, meta = (WorldContext = &quot;WorldContextObject&quot;))&#10;static AActor* SpawnManagedActor(const UObject* WorldContextObject, TSubclassOf&lt;AActor&gt; ActorClass, FTransform SpawnTransform);" aria-label="Copy WorldContext=&quot;WorldContextObject&quot; C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Automatically hides and wires the WorldContextObject parameter on static UBlueprintFunctionLibrary functions when called from Blueprints.</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>The string value must match the exact C++ parameter name. Always resolve the world with GEngine-&gt;GetWorldFromContextObject(WorldContextObject, EGetWorldErrorMode::LogAndReturnNull).</span></div>
<pre class="spec-snippet"><code>UFUNCTION(BlueprintCallable, Category = "Spawning", meta = (WorldContext = "WorldContextObject"))&#10;static AActor* SpawnManagedActor(const UObject* WorldContextObject, TSubclassOf&lt;AActor&gt; ActorClass, FTransform SpawnTransform);</code></pre>
</div>
<div class="spec-card" data-macro="meta=(...)" data-tag="Blueprints" data-search="autocreaterefterm=&quot;...&quot; meta=(...) blueprints allows blueprint callers to leave a const-reference input pin (like const tarray&lt;aactor*&gt;&amp; or const fvector&amp;) unwired by auto-supplying a default empty value. list multiple parameter names separated by commas: meta=(autocreaterefterm=&quot;actorstoignore, outhits&quot;). ufunction(blueprintcallable, category = &quot;traces&quot;, meta = (autocreaterefterm = &quot;actorstoignore&quot;)) static bool spherecheck(const uobject* worldcontextobject, fvector center, float radius, const tarray&lt;aactor*&gt;&amp; actorstoignore);">
<div class="spec-card-head">
<code class="spec-name">AutoCreateRefTerm=&quot;...&quot;</code>
<span class="spec-macro-badge spec-macro-meta">meta=(...)</span>
<span class="spec-tag-chip">Blueprints</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UFUNCTION(BlueprintCallable, Category = &quot;Traces&quot;, meta = (AutoCreateRefTerm = &quot;ActorsToIgnore&quot;))&#10;static bool SphereCheck(const UObject* WorldContextObject, FVector Center, float Radius, const TArray&lt;AActor*&gt;&amp; ActorsToIgnore);" aria-label="Copy AutoCreateRefTerm=&quot;...&quot; C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Allows Blueprint callers to leave a const-reference input pin (like const TArray&lt;AActor*&gt;&amp; or const FVector&amp;) unwired by auto-supplying a default empty value.</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>List multiple parameter names separated by commas: meta=(AutoCreateRefTerm=&quot;ActorsToIgnore, OutHits&quot;).</span></div>
<pre class="spec-snippet"><code>UFUNCTION(BlueprintCallable, Category = "Traces", meta = (AutoCreateRefTerm = "ActorsToIgnore"))&#10;static bool SphereCheck(const UObject* WorldContextObject, FVector Center, float Radius, const TArray&lt;AActor*&gt;&amp; ActorsToIgnore);</code></pre>
</div>
<div class="spec-card" data-macro="meta=(...)" data-tag="Blueprints" data-search="mustimplement=&quot;/script/...&quot; meta=(...) blueprints filters a tsubclassof or fsoftclasspath picker in the editor so designers can only choose classes that implement the specified uinterface. use the full ue 5.9 script path format &quot;/script/modulename.interfacename&quot; (without the leading 'u' or 'i' prefix). uproperty(editanywhere, category = &quot;interaction&quot;, meta = (mustimplement = &quot;/script/mygame.interactable&quot;)) tsubclassof&lt;aactor&gt; defaultinteractableclass;">
<div class="spec-card-head">
<code class="spec-name">MustImplement=&quot;/Script/...&quot;</code>
<span class="spec-macro-badge spec-macro-meta">meta=(...)</span>
<span class="spec-tag-chip">Blueprints</span>
<button type="button" class="cvar-copy-btn" data-copy-text="UPROPERTY(EditAnywhere, Category = &quot;Interaction&quot;, meta = (MustImplement = &quot;/Script/MyGame.Interactable&quot;))&#10;TSubclassOf&lt;AActor&gt; DefaultInteractableClass;" aria-label="Copy MustImplement=&quot;/Script/...&quot; C++ snippet">Copy snippet</button>
</div>
<p class="spec-desc">Filters a TSubclassOf or FSoftClassPath picker in the Editor so designers can only choose classes that implement the specified UInterface.</p>
<div class="spec-gotcha"><span class="spec-gotcha-label">Gotcha</span><span>Use the full UE 5.9 script path format &quot;/Script/ModuleName.InterfaceName&quot; (without the leading 'U' or 'I' prefix).</span></div>
<pre class="spec-snippet"><code>UPROPERTY(EditAnywhere, Category = "Interaction", meta = (MustImplement = "/Script/MyGame.Interactable"))&#10;TSubclassOf&lt;AActor&gt; DefaultInteractableClass;</code></pre>
</div>
  </div>
  <div class="tool-empty" data-spec-empty hidden>No specifiers matched your filter. Try clearing the search box or switching Macro/Topic back to <strong>All</strong>.</div>
</div>

## Quick Comparison: `Edit*` vs `Visible*`

Choosing between `EditAnywhere` and `VisibleAnywhere` is the single most common `UPROPERTY` trip-up in Unreal C++:

| Property Type | Recommended Specifier | Why |
|---|---|---|
| Value types (`float`, `int32`, `bool`, `FVector`, `FName`, `USTRUCT`) | `EditAnywhere` or `EditDefaultsOnly` | Lets designers edit the value directly in the Details panel. |
| Asset references (`TObjectPtr<UStaticMesh>`, `TSoftObjectPtr<USoundBase>`, `TSubclassOf<AActor>`) | `EditDefaultsOnly` or `EditAnywhere` | Lets designers pick which asset or class to assign. |
| Default Subobject Components (`CreateDefaultSubobject<UStaticMeshComponent>`) | `VisibleAnywhere` (plus `BlueprintReadOnly`) | Exposes the component's *inner properties* for editing while locking the pointer itself so it cannot be cleared or swapped. |
| Runtime-only state (`CurrentHealth`, `bIsReloading`) | `VisibleInstanceOnly` (or `Transient`) | Inspectable during PIE without letting level designers author stale defaults. |

## Quick Reference: Network RPC Specifiers

| Direction | Macro Specifier | Typical Reliability | C++ Definition Suffix |
|---|---|---|---|
| Client → Server | `Server` | `Reliable` (gameplay) / `Unreliable` (frequent) | `_Implementation` (+ optional `_Validate`) |
| Server → Owning Client | `Client` | `Reliable` (UI/state) / `Unreliable` (feedback) | `_Implementation` |
| Server → All Relevant Clients | `NetMulticast` | `Unreliable` (one-shot VFX/SFX) | `_Implementation` |

:::tip
Need persistent state that late-joining clients also receive? Use `UPROPERTY(ReplicatedUsing = OnRep_...)` instead of `NetMulticast`.
:::

## Where to go next

- [Reflection, Macros & UHT](doc:cpp/reflection-and-macros) — how Unreal Header Tool parses `UCLASS`, `UPROPERTY`, and `UFUNCTION` into `.generated.h`.
- [C++ & Blueprints Together](doc:cpp/cpp-and-blueprints-together) — deciding what belongs in C++ vs Blueprint and exposing clean designer APIs.
- [UMG GUI Mastery](doc:audio-ui/umg-gui-mastery) — practical walkthrough of `meta=(BindWidget)`, `BindWidgetOptional`, and `BindWidgetAnim`.
- [Unreal C++, UHT & Linker Error Decoder](doc:build/cpp-error-decoder) — decode UHT specifier errors, `LNK2019`, and runtime crashes in seconds.
