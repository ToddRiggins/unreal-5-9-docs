// Wave 4 — Lighting, Sky, Subsystems & Gameplay Extras (7 classes)
export const WORLD_LIGHTING_SUBSYSTEMS = [
  {
    name: 'UDirectionalLightComponent',
    category: 'Lighting, Sky & Subsystems',
    categoryId: 'world-lighting-subsystems',
    accent: 'amber',
    module: 'Engine',
    buildCs: 'Engine',
    include: 'Components/DirectionalLightComponent.h',
    kind: 'ULightComponent class',
    inherits: ['ULightComponent', 'ULightComponentBase', 'USceneComponent', 'UActorComponent', 'UObject'],
    children: [],
    oneLiner: 'Infinite-distance parallel light source representing the sun or moon — drives Lumen GI, Virtual Shadow Maps, Sky Atmosphere, and Volumetric Clouds.',
    overview: 'UDirectionalLightComponent powers the primary sun/moon light inside ADirectionalLight. Its rotation controls sun angle and shadow direction across the entire world, while bAtmosphereSunLight links it directly to USkyAtmosphereComponent and UVolumetricCloudComponent for physically accurate sunrise, noon, and sunset lighting in UE 5.9.',
    whenToUse: 'Use UDirectionalLightComponent to drive dynamic time-of-day sun/moon rotation, weather darkening, eclipse events, or real-time shadow quality tuning.',
    properties: [
      { name: 'bAtmosphereSunLight', type: 'bool', desc: 'Links this directional light to USkyAtmosphereComponent so rotating it changes sky color automatically.' },
      { name: 'AtmosphereSunLightIndex', type: 'int32', desc: '0 for primary Sun, 1 for secondary Moon/second sun.' },
      { name: 'LightSourceAngle', type: 'float', desc: 'Angular diameter of the sun disk in degrees (higher values produce softer shadows).' },
      { name: 'DynamicShadowDistanceMovableLight', type: 'float', desc: 'Cascade shadow distance (cm) when using CSM instead of Virtual Shadow Maps.' },
    ],
    lifecycle: [],
    functions: [
      {
        name: 'SetLightColor',
        signature: 'void SetLightColor(FLinearColor NewLightColor, bool bSRGB = true)',
        summary: 'Changes the sun/moon light color at runtime (inherited from ULightComponent).',
        params: [
          ['NewLightColor', 'Linear RGB color of the light.'],
          ['bSRGB', 'Whether to apply sRGB gamma conversion.'],
        ],
        blueprint: 'Set Light Color',
        gotcha: 'When bAtmosphereSunLight is true, Sky Atmosphere already tints sunlight at low angles — use subtle color shifts or Temperature instead of heavy orange tints.',
        snippetTitle: 'Rotate the sun for a dynamic Time-of-Day cycle and dim intensity at night',
        snippet: `const float SunPitch = FMath::Lerp(-15.f, -165.f, DayAlpha);
SunLightComp->SetWorldRotation(FRotator(SunPitch, 35.f, 0.f));
SunLightComp->SetIntensity(bIsDaytime ? 10.f : 0.2f);`,
      },
      {
        name: 'SetAtmosphereSunLight',
        signature: 'void SetAtmosphereSunLight(bool bNewValue)',
        summary: 'Enables or disables coupling between this directional light and the world\'s Sky Atmosphere.',
        params: [
          ['bNewValue', 'True to drive Sky Atmosphere scattering from this light.'],
        ],
        blueprint: 'Set Atmosphere Sun Light',
        gotcha: 'Only two directional lights (AtmosphereSunLightIndex 0 and 1) can drive Sky Atmosphere simultaneously.',
        snippetTitle: 'Switch atmospheric control from Sun to Moon at midnight',
        snippet: `SunLightComp->SetAtmosphereSunLight(false);
MoonLightComp->SetAtmosphereSunLight(true);`,
      },
      {
        name: 'SetDynamicShadowCascades',
        signature: 'void SetDynamicShadowCascades(int32 NewValue)',
        summary: 'Adjusts the number of Cascaded Shadow Map splits when CSM is active.',
        params: [
          ['NewValue', 'Number of cascades (typically 1–4).'],
        ],
        blueprint: 'Set Dynamic Shadow Cascades',
        gotcha: 'When Virtual Shadow Maps (VSM) are enabled (UE 5.9 default with Nanite/Lumen), VSM replaces CSM automatically.',
        snippetTitle: 'Lower cascade count on low-end shadow scalability',
        snippet: `SunLightComp->SetDynamicShadowCascades(2);`,
      },
    ],
    related: ['USkyAtmosphereComponent', 'USkyLightComponent', 'UExponentialHeightFogComponent', 'ULightComponent'],
  },
  {
    name: 'UPointLightComponent',
    category: 'Lighting, Sky & Subsystems',
    categoryId: 'world-lighting-subsystems',
    accent: 'amber',
    module: 'Engine',
    buildCs: 'Engine',
    include: 'Components/PointLightComponent.h',
    kind: 'ULocalLightComponent class',
    inherits: ['ULocalLightComponent', 'ULightComponent', 'ULightComponentBase', 'USceneComponent', 'UActorComponent', 'UObject'],
    children: ['USpotLightComponent'],
    oneLiner: 'Omnidirectional local light (torches, lamps, explosions, muzzle flashes, glowing pickups) with physically based falloff and MegaLights support in UE 5.9.',
    overview: 'UPointLightComponent emits light equally in all directions up to AttenuationRadius, using inverse-squared physical falloff by default (measured in Candelas or Lumens). In UE 5.9 with MegaLights enabled, you can place hundreds of shadow-casting dynamic point lights in a scene at interactive frame rates.',
    whenToUse: 'Use UPointLightComponent for lamps, campfires, magic spells, explosion flashes, console indicator glows, and interior fill lights.',
    properties: [
      { name: 'AttenuationRadius', type: 'float', desc: 'Maximum reach (cm) of the light; keep as tight as visually possible for best GPU culling.' },
      { name: 'SourceRadius', type: 'float', desc: 'Physical bulb radius (cm) controlling specular highlight size and soft shadow penumbra.' },
      { name: 'bUseInverseSquaredFalloff', type: 'bool', desc: 'Uses physically accurate inverse-square falloff (recommended for Lumen/PBR).' },
    ],
    lifecycle: [],
    functions: [
      {
        name: 'SetAttenuationRadius',
        signature: 'void SetAttenuationRadius(float NewRadius)',
        summary: 'Updates the maximum influence radius (cm) of the point light at runtime.',
        params: [
          ['NewRadius', 'New radius in centimeters.'],
        ],
        blueprint: 'Set Attenuation Radius',
        gotcha: 'Overlapping dozens of huge AttenuationRadius lights hurts non-MegaLights shadow/tiled-lighting performance — tighten radii tightly around rooms.',
        snippetTitle: 'Flicker a torchlight\'s intensity and radius organically in Tick',
        snippet: `const float Noise = FMath::PerlinNoise1D(GetWorld()->GetTimeSeconds() * 6.5f);
TorchLight->SetIntensity(3500.f + Noise * 900.f);
TorchLight->SetAttenuationRadius(650.f + Noise * 40.f);`,
      },
      {
        name: 'SetSourceRadius',
        signature: 'void SetSourceRadius(float bNewValue)',
        summary: 'Changes the virtual light-bulb radius to soften specular reflections and area shadows.',
        params: [
          ['bNewValue', 'Bulb radius in cm (0 = sharp pinpoint).'],
        ],
        blueprint: 'Set Source Radius',
        gotcha: 'Ensure SourceRadius stays strictly smaller than AttenuationRadius and does not clip into nearby walls.',
        snippetTitle: 'Soften a lantern\'s specular highlight to match its glass globe',
        snippet: `LanternLight->SetSourceRadius(18.f);`,
      },
      {
        name: 'SetLightFalloffExponent',
        signature: 'void SetLightFalloffExponent(float NewLightFalloffExponent)',
        summary: 'Controls non-physical falloff steepness when bUseInverseSquaredFalloff is false.',
        params: [
          ['NewLightFalloffExponent', 'Falloff exponent (higher = sharper dropoff near edges).'],
        ],
        blueprint: 'Set Light Falloff Exponent',
        gotcha: 'Has no effect while bUseInverseSquaredFalloff is true.',
        snippetTitle: 'Use artistic non-physical falloff for a stylized pickup glow',
        snippet: `PickupLight->bUseInverseSquaredFalloff = false;
PickupLight->SetLightFalloffExponent(4.0f);`,
      },
    ],
    related: ['UDirectionalLightComponent', 'ULightComponent', 'USkyLightComponent'],
  },
  {
    name: 'USkyLightComponent',
    category: 'Lighting, Sky & Subsystems',
    categoryId: 'world-lighting-subsystems',
    accent: 'amber',
    module: 'Engine',
    buildCs: 'Engine',
    include: 'Components/SkyLightComponent.h',
    kind: 'ULightComponentBase class',
    inherits: ['ULightComponentBase', 'USceneComponent', 'UActorComponent', 'UObject'],
    children: [],
    oneLiner: 'Captures the sky, clouds, and distant horizon into ambient diffuse lighting and reflections so shadowed areas receive natural sky fill.',
    overview: 'USkyLightComponent illuminates shadowed areas with ambient light from the sky dome. With bRealTimeCapture = true (standard in UE 5.9 alongside Lumen and USkyAtmosphereComponent), it continuously captures dynamic time-of-day skies, volumetric clouds, and height fog across multiple frames with minimal cost.',
    whenToUse: 'Place one SkyLight in every outdoor or mixed indoor/outdoor level so shadows have realistic sky-colored bounce and reflections.',
    properties: [
      { name: 'bRealTimeCapture', type: 'bool', desc: 'Continuously updates the sky cubemap for dynamic time-of-day and weather (time-sliced over frames).' },
      { name: 'SourceType', type: 'ESkyLightSourceType', desc: 'SLS_CapturedScene (live sky) or SLS_SpecifiedCubemap (custom HDRI).' },
      { name: 'Intensity', type: 'float', desc: 'Ambient sky light brightness multiplier.' },
    ],
    lifecycle: [
      { name: 'RecaptureSky()', desc: 'Triggers a one-shot cubemap recapture when bRealTimeCapture is false.' },
    ],
    functions: [
      {
        name: 'RecaptureSky',
        signature: 'void RecaptureSky()',
        summary: 'Forces an immediate sky cubemap recapture when not using bRealTimeCapture.',
        params: [],
        blueprint: 'Recapture Sky',
        gotcha: 'Do NOT call RecaptureSky() every frame — it hitches the GPU! Enable bRealTimeCapture = true for smooth dynamic time-of-day instead.',
        snippetTitle: 'Recapture a static SkyLight once after swapping to a storm skybox',
        snippet: `SkyLightComp->SetIntensity(0.45f);
SkyLightComp->RecaptureSky();`,
      },
      {
        name: 'SetIntensity',
        signature: 'void SetIntensity(float NewIntensity)',
        summary: 'Adjusts the overall ambient sky brightness.',
        params: [
          ['NewIntensity', 'Brightness multiplier (typically 0.5–2.0).'],
        ],
        blueprint: 'Set Intensity',
        gotcha: 'If shadows look pitch-black in an outdoor level, check that you have a SkyLight in the level and Intensity > 0.',
        snippetTitle: 'Dim ambient sky light during a solar eclipse',
        snippet: `SkyLightComp->SetIntensity(0.15f);`,
      },
      {
        name: 'SetLowerHemisphereColor',
        signature: 'void SetLowerHemisphereColor(const FLinearColor& InLowerHemisphereColor)',
        summary: 'Sets the fallback bounce color for the lower hemisphere to prevent unwanted light leaking from beneath the ground.',
        params: [
          ['InLowerHemisphereColor', 'Linear color for the lower hemisphere (often dark ground tone).'],
        ],
        blueprint: 'Set Lower Hemisphere Color',
        gotcha: 'Keeping bLowerHemisphereIsBlack = true prevents bright sky light from leaking upward through dungeon floors.',
        snippetTitle: 'Tint lower-hemisphere bounce for a snowy biome',
        snippet: `SkyLightComp->SetLowerHemisphereColor(FLinearColor(0.25f, 0.30f, 0.38f));`,
      },
    ],
    related: ['USkyAtmosphereComponent', 'UDirectionalLightComponent', 'UExponentialHeightFogComponent'],
  },
  {
    name: 'USkyAtmosphereComponent',
    category: 'Lighting, Sky & Subsystems',
    categoryId: 'world-lighting-subsystems',
    accent: 'amber',
    module: 'Engine',
    buildCs: 'Engine',
    include: 'Components/SkyAtmosphereComponent.h',
    kind: 'USceneComponent class',
    inherits: ['USceneComponent', 'UActorComponent', 'UObject'],
    children: [],
    oneLiner: 'Physically based planetary atmosphere renderer — produces realistic Rayleigh/Mie sky scattering, sunsets, aerial perspective, and space-to-ground transitions.',
    overview: 'USkyAtmosphereComponent simulates real atmospheric light scattering (Rayleigh blue sky, Mie hazy sunsets, ozone absorption) driven automatically by linked UDirectionalLightComponents. It scales seamlessly from ground-level FPS views all the way to orbital spacecraft perspectives — and can be tuned at runtime for alien planets or stylized skies.',
    whenToUse: 'Use USkyAtmosphereComponent in any outdoor, open-world, or space-to-planet level to get physically accurate skies and distant aerial perspective.',
    properties: [
      { name: 'RayleighScattering', type: 'FLinearColor', desc: 'Wavelength-dependent scattering color (Earth default produces blue skies and orange sunsets).' },
      { name: 'MieScatteringScale', type: 'float', desc: 'Controls hazy/dusty forward scattering around the sun disk.' },
      { name: 'GroundRadius', type: 'float', desc: 'Planet radius in kilometers (Earth default = 6360 km).' },
    ],
    lifecycle: [],
    functions: [
      {
        name: 'SetRayleighScattering',
        signature: 'void SetRayleighScattering(FLinearColor NewValue)',
        summary: 'Changes the atmosphere\'s Rayleigh scattering tint at runtime (e.g. Earth blue → Martian rust or alien teal).',
        params: [
          ['NewValue', 'New Rayleigh scattering linear color.'],
        ],
        blueprint: 'Set Rayleigh Scattering',
        gotcha: 'Small changes have dramatic visual impact; start close to Earth default (0.175, 0.409, 1.0) and adjust gently.',
        snippetTitle: 'Shift the sky atmosphere to a dusty alien sunset during a sandstorm',
        snippet: `SkyAtmoComp->SetRayleighScattering(FLinearColor(0.85f, 0.35f, 0.15f));
SkyAtmoComp->SetMieScatteringScale(0.04f);`,
      },
      {
        name: 'SetMieScatteringScale',
        signature: 'void SetMieScatteringScale(float NewValue)',
        summary: 'Increases or decreases atmospheric haze and sun-halo scattering.',
        params: [
          ['NewValue', 'Haze scattering scale (Earth clear sky ≈ 0.003996).'],
        ],
        blueprint: 'Set Mie Scattering Scale',
        gotcha: 'Combine with UExponentialHeightFogComponent for cohesive near-ground mist and distant horizon haze.',
        snippetTitle: 'Increase atmospheric haze during humid twilight',
        snippet: `SkyAtmoComp->SetMieScatteringScale(0.015f);`,
      },
      {
        name: 'SetAerialPespectiveViewDistanceScale',
        signature: 'void SetAerialPespectiveViewDistanceScale(float NewValue)',
        summary: 'Scales how strongly distant mountains and buildings fade into atmospheric aerial perspective.',
        params: [
          ['NewValue', 'Distance multiplier (1.0 = physically accurate; >1.0 exaggerates depth cues).'],
        ],
        blueprint: 'Set Aerial Perspective View Distance Scale',
        gotcha: 'Note the engine\'s exact spelling in the C++ signature: SetAerialPespectiveViewDistanceScale (missing the "r" in Perspective!).',
        snippetTitle: 'Exaggerate distant mountain depth haze in a stylized open world',
        snippet: `SkyAtmoComp->SetAerialPespectiveViewDistanceScale(1.8f);`,
      },
    ],
    related: ['UDirectionalLightComponent', 'USkyLightComponent', 'UExponentialHeightFogComponent'],
  },
  {
    name: 'UExponentialHeightFogComponent',
    category: 'Lighting, Sky & Subsystems',
    categoryId: 'world-lighting-subsystems',
    accent: 'amber',
    module: 'Engine',
    buildCs: 'Engine',
    include: 'Components/ExponentialHeightFogComponent.h',
    kind: 'USceneComponent class',
    inherits: ['USceneComponent', 'UActorComponent', 'UObject'],
    children: [],
    oneLiner: 'Distance and altitude-based atmospheric fog component with optional 3D Volumetric Fog for god-rays, lantern halos, and spooky low-lying mist.',
    overview: 'UExponentialHeightFogComponent renders denser fog in valleys/low altitudes and thinner fog at high elevation. Enabling bEnableVolumetricFog unlocks true 3D froxel-based volumetric fog that catches light shafts from directional, spot, and point lights (god rays through forest trees or dungeon grates).',
    whenToUse: 'Use UExponentialHeightFogComponent for mood, depth separation, weather transitions (clear → foggy), and volumetric light shafts.',
    properties: [
      { name: 'FogDensity', type: 'float', desc: 'Global fog thickness (typical outdoor range: 0.005–0.05).' },
      { name: 'FogHeightFalloff', type: 'float', desc: 'How rapidly fog thins as altitude increases above the component\'s Z height.' },
      { name: 'bEnableVolumetricFog', type: 'bool', desc: 'Enables 3D Volumetric Fog lit by local and directional lights.' },
      { name: 'VolumetricFogScatteringDistribution', type: 'float', desc: 'Controls how tightly light scatters forward around light sources (god-ray intensity).' },
    ],
    lifecycle: [],
    functions: [
      {
        name: 'SetFogDensity',
        signature: 'void SetFogDensity(float Value)',
        summary: 'Updates the global exponential fog density at runtime.',
        params: [
          ['Value', 'New fog density (0.0 = completely clear).'],
        ],
        blueprint: 'Set Fog Density',
        gotcha: 'Interpolate FogDensity smoothly with FMath::FInterpTo() during weather transitions so the horizon doesn\'t pop.',
        snippetTitle: 'Roll in dense silent-hill fog smoothly during a weather event',
        snippet: `const float NewDensity = FMath::FInterpTo(FogComp->FogDensity, TargetFogDensity, DeltaTime, 0.5f);
FogComp->SetFogDensity(NewDensity);`,
      },
      {
        name: 'SetFogInscatteringColor',
        signature: 'void SetFogInscatteringColor(FLinearColor Value)',
        summary: 'Sets the base ambient fog color (ignored when bOverrideLightColorsWithFogInscatteringColors is false and SkyAtmosphere drives fog color).',
        params: [
          ['Value', 'Linear RGB fog color.'],
        ],
        blueprint: 'Set Fog Inscattering Color',
        gotcha: 'With Sky Atmosphere active, set FogInscatteringLuminance to black so Unreal derives physically matching horizon fog colors automatically.',
        snippetTitle: 'Tint swamp fog greenish-teal in a stylized biome',
        snippet: `FogComp->SetFogInscatteringColor(FLinearColor(0.08f, 0.18f, 0.14f));`,
      },
      {
        name: 'SetVolumetricFog',
        signature: 'void SetVolumetricFog(bool bNewValue)',
        summary: 'Toggles 3D Volumetric Fog at runtime (e.g. for graphics quality settings or entering a misty cavern).',
        params: [
          ['bNewValue', 'True to enable Volumetric Fog; false for cheaper screen-space height fog only.'],
        ],
        blueprint: 'Set Volumetric Fog',
        gotcha: 'Pair with SetVolumetricFogExtinctionScale() to dial in how strongly local lights create visible cones.',
        snippetTitle: 'Enable Volumetric Fog when entering a torchlit dungeon',
        snippet: `FogComp->SetVolumetricFog(true);
FogComp->SetVolumetricFogExtinctionScale(1.5f);`,
      },
    ],
    related: ['USkyAtmosphereComponent', 'UDirectionalLightComponent', 'USkyLightComponent'],
  },
  {
    name: 'UTickableWorldSubsystem',
    category: 'Lighting, Sky & Subsystems',
    categoryId: 'world-lighting-subsystems',
    accent: 'amber',
    module: 'Engine',
    buildCs: 'Engine',
    include: 'Subsystems/WorldSubsystem.h',
    kind: 'UWorldSubsystem class',
    inherits: ['UWorldSubsystem', 'USubsystem', 'UObject'],
    children: ['UQuartzSubsystem'],
    oneLiner: 'Auto-instantiated per-world manager with a built-in Tick(float DeltaTime) — replaces singleton manager Actors cleanly.',
    overview: 'UTickableWorldSubsystem gives you a world-scoped C++ manager that Unreal automatically creates when a level loads, ticks every frame, and destroys when the level unloads — with zero level placement required. Perfect for weather controllers, projectile/bullet pools, spatial hash grids, or wave spawners.',
    whenToUse: 'Subclass UTickableWorldSubsystem whenever you need a per-level manager that ticks every frame without placing a hidden "Manager Actor" in every map.',
    properties: [],
    lifecycle: [
      { name: 'Initialize(FSubsystemCollectionBase&)', desc: 'Runs once when the world is created.' },
      { name: 'Tick(float DeltaTime)', desc: 'Runs every frame while the world is active.' },
      { name: 'Deinitialize()', desc: 'Cleans up state when the world tears down.' },
    ],
    functions: [
      {
        name: 'Tick',
        signature: 'virtual void Tick(float DeltaTime) override',
        summary: 'Per-frame update callback executed automatically by the owning UWorld.',
        params: [
          ['DeltaTime', 'Elapsed frame time in seconds.'],
        ],
        blueprint: 'C++ only',
        gotcha: 'Override GetStatId() (returning RETURN_QUICK_DECLARE_CYCLE_STAT(...)) — it is pure virtual on FTickableGameObject and required to compile!',
        snippetTitle: 'Implement a ticking Time-of-Day World Subsystem in C++',
        snippet: `UCLASS()
class UTimeOfDaySubsystem : public UTickableWorldSubsystem
{
    GENERATED_BODY()
public:
    virtual void Tick(float DeltaTime) override
    {
        Super::Tick(DeltaTime);
        NormalizedTime = FMath::Fmod(NormalizedTime + DeltaTime / DayLengthSeconds, 1.f);
    }
    virtual TStatId GetStatId() const override
    {
        RETURN_QUICK_DECLARE_CYCLE_STAT(UTimeOfDaySubsystem, STATGROUP_Tickables);
    }
    float NormalizedTime = 0.25f;
    float DayLengthSeconds = 600.f;
};`,
      },
      {
        name: 'ShouldCreateSubsystem',
        signature: 'virtual bool ShouldCreateSubsystem(UObject* Outer) const override',
        summary: 'Controls which worlds instantiate this subsystem (e.g. skip Editor preview worlds or dedicated clients).',
        params: [
          ['Outer', 'The candidate UWorld* being initialized.'],
        ],
        blueprint: 'C++ only',
        gotcha: 'Override DoesSupportWorldType(EWorldType::Type) to restrict a gameplay subsystem to Game and PIE worlds so it does not tick inside Static Mesh preview viewports.',
        snippetTitle: 'Restrict a gameplay subsystem to Game and PIE worlds only',
        snippet: `bool UTimeOfDaySubsystem::DoesSupportWorldType(const EWorldType::Type WorldType) const
{
    return WorldType == EWorldType::Game || WorldType == EWorldType::PIE;
}`,
      },
      {
        name: 'IsTickable',
        signature: 'virtual bool IsTickable() const override',
        summary: 'Returns false to pause ticking when the subsystem has no active work (saving CPU every frame).',
        params: [],
        blueprint: 'C++ only',
        gotcha: 'Return !IsTemplate() && ActiveBullets.Num() > 0 to completely skip Tick() overhead when idle.',
        snippetTitle: 'Skip subsystem Tick whenever no active projectiles exist',
        snippet: `bool UBulletManagerSubsystem::IsTickable() const
{
    return !IsTemplate() && ActiveBullets.Num() > 0;
}`,
      },
    ],
    related: ['UWorldSubsystem', 'UGameInstanceSubsystem', 'UWorld'],
  },
  {
    name: 'UTimelineComponent',
    category: 'Lighting, Sky & Subsystems',
    categoryId: 'world-lighting-subsystems',
    accent: 'amber',
    module: 'Engine',
    buildCs: 'Engine',
    include: 'Components/TimelineComponent.h',
    kind: 'UActorComponent class',
    inherits: ['UActorComponent', 'UObject'],
    children: [],
    oneLiner: 'Curve-driven playback component for smooth doors, elevators, camera blends, material dissolves, and UI/gameplay animations in C++ or Blueprints.',
    overview: 'UTimelineComponent evaluates one or more UCurveFloat, UCurveVector, or UCurveLinearColor assets over time with Play, Reverse, PlayFromStart, Stop, and Looping controls — firing delegates every tick and when finished. It is the C++ equivalent of the beloved Blueprint Timeline node.',
    whenToUse: 'Use UTimelineComponent for opening/closing doors, smoothly lerping platforms, recoil recovery curves, or driving material dissolve parameters over a UCurveFloat.',
    properties: [
      { name: 'TheTimeline', type: 'FTimeline', desc: 'Internal timeline state storing tracks, playback position, play rate, and delegates.' },
    ],
    lifecycle: [
      { name: 'PlayFromStart() / Reverse()', desc: 'Starts curve evaluation forward or backward and ticks bound float/vector callbacks.' },
    ],
    functions: [
      {
        name: 'AddInterpFloat',
        signature: 'void AddInterpFloat(UCurveFloat* FloatCurve, FOnTimelineFloat InterpFunc, FName PropertyName = NAME_None, FName TrackName = NAME_None)',
        summary: 'Binds a UCurveFloat asset to a callback function that receives the interpolated float value every tick.',
        params: [
          ['FloatCurve', 'The UCurveFloat asset defining the motion curve (e.g. 0→1 ease-in-out).'],
          ['InterpFunc', 'FOnTimelineFloat delegate bound to a UFUNCTION(float Value) handler.'],
          ['PropertyName', 'Optional property name.'],
          ['TrackName', 'Optional track identifier.'],
        ],
        blueprint: 'Timeline Node (Float Track)',
        gotcha: 'The callback bound via BindUFunction() MUST be marked with UFUNCTION(), otherwise Unreal silently fails to invoke it!',
        snippetTitle: 'Smoothly open and close a sliding sci-fi door using UTimelineComponent in C++',
        snippet: `void ASlidingDoor::BeginPlay()
{
    Super::BeginPlay();
    if (DoorCurve)
    {
        FOnTimelineFloat ProgressDelegate;
        ProgressDelegate.BindUFunction(this, FName("HandleDoorProgress"));
        DoorTimeline->AddInterpFloat(DoorCurve, ProgressDelegate);
    }
}

void ASlidingDoor::ToggleDoor(bool bOpen)
{
    if (bOpen) DoorTimeline->Play();
    else DoorTimeline->Reverse();
}

void ASlidingDoor::HandleDoorProgress(float Alpha)
{
    DoorMesh->SetRelativeLocation(FMath::Lerp(ClosedLoc, OpenLoc, Alpha));
}`,
      },
      {
        name: 'PlayFromStart',
        signature: 'void PlayFromStart()',
        summary: 'Resets playback position to 0.0 and plays the timeline forward.',
        params: [],
        blueprint: 'Play from Start',
        gotcha: 'Use Play() instead of PlayFromStart() on toggleable doors so reversing mid-open resumes smoothly from the current angle.',
        snippetTitle: 'Trigger a one-shot dissolve effect from the beginning',
        snippet: `DissolveTimeline->PlayFromStart();`,
      },
      {
        name: 'Reverse',
        signature: 'void Reverse()',
        summary: 'Plays the timeline backward from its current playback position down to 0.0.',
        params: [],
        blueprint: 'Reverse',
        gotcha: 'Works seamlessly even if called mid-Play(), preventing jarring snaps.',
        snippetTitle: 'Reverse a bridge extension when the player steps off the pressure plate',
        snippet: `BridgeTimeline->Reverse();`,
      },
      {
        name: 'SetTimelineFinishedFunc',
        signature: 'void SetTimelineFinishedFunc(FOnTimelineEvent NewTimelineFinishedFunc)',
        summary: 'Binds a callback invoked when the timeline finishes playing forward or reversing back to 0.',
        params: [
          ['NewTimelineFinishedFunc', 'FOnTimelineEvent delegate bound to a UFUNCTION() handler.'],
        ],
        blueprint: 'Finished (Timeline exec pin)',
        gotcha: 'Fires both when Play() reaches the end AND when Reverse() reaches 0 — check GetPlaybackPosition() if you need to distinguish them.',
        snippetTitle: 'Destroy a dissolved enemy actor once its dissolve timeline finishes',
        snippet: `FOnTimelineEvent Finished;
Finished.BindUFunction(this, FName("OnDissolveFinished"));
DissolveTimeline->SetTimelineFinishedFunc(Finished);`,
      },
    ],
    related: ['UCurveFloat', 'UActorComponent', 'UMaterialInstanceDynamic'],
  },
];
