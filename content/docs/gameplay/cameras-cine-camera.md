---
title: "Cameras & Cine Camera"
description: "Master cameras in Unreal Engine 5.9: UCameraComponent, USpringArmComponent, APlayerCameraManager view targets and blends, Camera Modifiers, Camera Shakes, and UCineCameraComponent."
section: gameplay
order: 10
level: Intermediate
tags: [camera, spring-arm, player-camera-manager, camera-shake, cine-camera, dof, blueprint, cpp]
updated: "2026-12-26"
official:
  - title: "Using Cameras in Unreal Engine"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/using-cameras-in-unreal-engine?application_version=5.9"
  - title: "Using Lens Distortion in a Cine Camera Actor"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/using-lens-distortion-in-a-cine-camera-actor-in-unreal-engine?application_version=5.9"
---

Every player sees your game through a camera pipeline managed by **`APlayerCameraManager`**. Whether you are building a snappy third-person action camera with collision avoidance, blending smoothly to a security monitor, adding recoil shakes, or framing a shallow-depth-of-field cinematic shot with **`UCineCameraComponent`**, understanding how these pieces layer together makes camera work predictable and bug-free.

## The Camera Stack at a Glance

Each local `APlayerController` owns one **`APlayerCameraManager`**. Every frame, the manager computes the final viewpoint (`FMinimalViewInfo`) in order:

1. **View Target (`ViewTarget.Target`)** — Usually the possessed `APawn`, or any `AActor` you pass to `SetViewTargetWithBlend()`. The actor's active `UCameraComponent` (or `CalcCamera()`) supplies the base transform, FOV, and post-process settings.
2. **Blend** — If transitioning between two View Targets, `APlayerCameraManager` interpolates location, rotation, and FOV using your chosen blend function.
3. **Camera Modifiers (`UCameraModifier`)** — Procedural layers (aim-down-sights FOV zoom, wall lean, camera shakes, recoil kick) applied on top of the view target.
4. **Camera Fade & Color Scale** — Full-screen fade-to-black/color handled natively by `StartCameraFade()`.

## Third-Person & First-Person Setup (`USpringArmComponent` + `UCameraComponent`)

For third-person characters, mount your `UCameraComponent` at the end of a **`USpringArmComponent`** (Camera Boom) rather than parenting the camera directly to the capsule. The Spring Arm automatically sweeps a sphere probe toward the camera and pulls it inward when a wall gets in the way.

### Key `USpringArmComponent` Settings

| Property | Recommended starting value | What it does |
| --- | --- | --- |
| `TargetArmLength` | `300.0` – `400.0` cm | Distance behind the character |
| `bUsePawnControlRotation` | `true` (on Spring Arm), `false` (on Camera) | Rotates the boom from the Controller's look input while keeping the camera aligned with the boom |
| `bDoCollisionTest` | `true` | Runs a probe sweep on `ProbeChannel` (default `ECC_Camera`) so the camera doesn't clip through walls |
| `ProbeSize` | `12.0` cm | Radius of the collision sphere; prevents near-plane wall peeking |
| `bEnableCameraLag` | `true` (optional) | Smoothly trails behind character movement (`CameraLagSpeed = 8–12`) |
| `bEnableCameraRotationLag` | `false` for fast shooters, `true` for cinematic feel | Smooths camera orbit rotation |
| `SocketOffset` | `(0, 55, 65)` | Over-the-shoulder framing without shifting the collision pivot |

:::tabs
:::tab C++
```cpp
// Inside AMyCharacter constructor
CameraBoom = CreateDefaultSubobject<USpringArmComponent>(TEXT("CameraBoom"));
CameraBoom->SetupAttachment(RootComponent);
CameraBoom->TargetArmLength = 350.f;
CameraBoom->SocketOffset = FVector(0.f, 55.f, 65.f);
CameraBoom->bUsePawnControlRotation = true;
CameraBoom->bEnableCameraLag = true;
CameraBoom->CameraLagSpeed = 10.f;

FollowCamera = CreateDefaultSubobject<UCameraComponent>(TEXT("FollowCamera"));
FollowCamera->SetupAttachment(CameraBoom, USpringArmComponent::SocketName);
FollowCamera->bUsePawnControlRotation = false;
```
:::
:::tab Blueprint
1. In your Character Blueprint's **Components** panel, add a **SpringArm** component attached to the Capsule (or Mesh head socket).
2. Add a **Camera** component as a child of the **SpringArm** (it automatically attaches to the `SpringEndpoint` socket).
3. Select the **SpringArm** and enable **Use Pawn Control Rotation**. Select the **Camera** and ensure **Use Pawn Control Rotation** is **off**.
4. In **Class Defaults**, disable **Use Controller Rotation Yaw** and enable **Orient Rotation to Movement** on the Character Movement component for classic third-person orbit movement.
:::
:::

## Blending Between Cameras (`SetViewTargetWithBlend`)

To cut or smoothly glide from the player's camera to a fixed level camera, an interaction close-up, or a vehicle, call **`SetViewTargetWithBlend`** on the `APlayerController`.

| Parameter | Purpose |
| --- | --- |
| `NewViewTarget` | Any `AActor` containing an active `UCameraComponent` (such as an `ACameraActor` or `ACineCameraActor`) |
| `BlendTime` | Transition duration in seconds (`0.0` = instant cut) |
| `BlendFunc` | `VTBlend_Linear`, `VTBlend_Cubic`, `VTBlend_EaseIn`, `VTBlend_EaseOut`, or `VTBlend_EaseInOut` |
| `BlendExp` | Exponent controlling ease steepness (typically `2.0` – `4.0` for `EaseInOut`) |
| `bLockOutgoing` | If `true`, freezes the outgoing camera's last frame during the blend instead of continuing to follow a moving pawn |

```blueprint
{
  "id": "camera-blend-and-shake",
  "graph": "Event Graph",
  "title": "Blend to a security camera and trigger a camera shake",
  "caption": "Smoothly blend the local Player Controller to a target Camera Actor using Ease In Out, then play a Camera Shake on the Player Camera Manager.",
  "gapX": 62,
  "rowGap": 46,
  "nodes": [
    {"id":"ev","type":"event","title":"Event Focus Terminal","col":0,"row":0,"outputs":["exec","actor:Terminal Camera"]},
    {"id":"pc","type":"pure","title":"Get Player Controller","col":0,"row":1,"inputs":["int:Player Index=0"],"outputs":["object:Return Value"]},
    {"id":"blend","type":"function","title":"Set View Target with Blend","col":1,"row":0,"inputs":["exec","object:Target","actor:New View Target","float:Blend Time=0.75","enum:Blend Func=EaseInOut","float:Blend Exp=2.5"],"outputs":["exec"]},
    {"id":"pcm","type":"pure","title":"Get Player Camera Manager","col":1,"row":1,"inputs":["int:Player Index=0"],"outputs":["object:Return Value"]},
    {"id":"shake","type":"function","title":"Start Camera Shake","col":2,"row":0,"inputs":["exec","object:Target","class:Shake Class=CS_Impact","float:Scale=1.0"],"outputs":["exec"]}
  ],
  "links": [
    "ev -> blend",
    "pc.returnvalue -> blend.target",
    "ev.terminalcamera -> blend.newviewtarget",
    "blend -> shake",
    "pcm.returnvalue -> shake.target"
  ]
}
```

### Camera Fades and Pitch Limits
`APlayerCameraManager` also gives you built-in screen fades and pitch clamps without touching UMG:
- **`StartCameraFade(FromAlpha, ToAlpha, Duration, Color, bShouldFadeAudio, bHoldWhenFinished)`** — Fade to black (`0.0 → 1.0`) before teleporting or loading a level, then fade back (`1.0 → 0.0`).
- **`ViewPitchMin` / `ViewPitchMax`** — Clamp how far up/down the player can look (e.g., `-75.0` to `+75.0` degrees) in your custom `APlayerCameraManager` subclass.

## Camera Shakes & Camera Modifiers

### Camera Shakes (`UCameraShakeBase`)
Create a Blueprint subclass of **`CameraShakeBase`** (not the deprecated Matinee shake) and pick a **Root Shake Pattern**:
- **Perlin Noise Camera Shake Pattern:** Organic, continuous shake for footsteps, engine rumble, earthquakes, or explosions (configure X/Y/Z location & pitch/yaw/roll amplitude and frequency, plus Blend In / Blend Out times).
- **Wave Oscillator Camera Shake Pattern:** Predictable sine-wave bobbing for head-bob, boat sway, or recoil kicks.
- **Spatial shakes:** Attach a **`UCameraShakeSourceComponent`** to an explosion or heavy machine actor and call `Start()` so nearby players feel a stronger shake that falls off smoothly with distance.

### Custom Camera Modifiers (`UCameraModifier`)
For persistent procedural adjustments—such as smoothly zooming FOV when aiming down sights or tilting the camera during a wall-run—subclass `UCameraModifier`, override `ModifyCamera()`, and register it with `PlayerCameraManager->AddNewCameraModifier()`:

```cpp
void UADSCameraModifier::ModifyCamera(float DeltaTime, FVector ViewLocation, FRotator ViewRotation,
    float FOV, FVector& NewViewLocation, FRotator& NewViewRotation, float& NewFOV)
{
    Super::ModifyCamera(DeltaTime, ViewLocation, ViewRotation, FOV, NewViewLocation, NewViewRotation, NewFOV);
    NewFOV = FMath::Lerp(FOV, TargetADSFOV, Alpha); // Alpha automatically blends via AlphaInTime/AlphaOutTime
}
```

## Cine Camera (`ACineCameraActor` & `UCineCameraComponent`)

When you want realistic film lenses, shallow Depth of Field, or Sequencer cinematography, use **`ACineCameraActor`** (or attach a **`UCineCameraComponent`** to your own Actor).

| Cine Camera Section | Key Settings | Practical Effect |
| --- | --- | --- |
| **Filmback** | Sensor presets (e.g., **16:9 DSLR**, **Super 35mm**, **IMAX 70mm**) | Defines sensor width/height and aspect ratio (with optional letterbox cropping) |
| **Lens Settings** | Min/Max Focal Length, Min/Max F-Stop, Diaphragm Blade Count | Constrains zoom range and shapes bokeh highlights |
| **Current Focal Length** | `24mm` (wide), `50mm` (natural), `85mm` (portrait), `135mm+` (telephoto) | Controls Field of View using real photographic focal lengths |
| **Current Aperture** | `f/1.4` (shallow DoF) to `f/16` (deep focus) | Controls Depth of Field blur strength |
| **Focus Settings** | **Manual** (slider + eyedropper) or **Tracking** (pick an Actor + offset) | Keeps a moving character razor-sharp automatically; toggle **Draw Debug Focus Plane** to visualize the focal plane |
| **Lookat Tracking Settings** | **Enable Look at Tracking**, **Actor to Track**, **Look at Tracking Interp Speed** | Automatically aims the camera at a target Actor with smooth damping |

:::tip Use the Cinema Viewport & Pilot mode while framing
Click **Perspective → Pilot 'CineCameraActor'** in the Level Viewport to fly the camera directly with `WASD` + right-mouse, and switch the viewport layout to **Cinematic Viewport** to see rule-of-thirds guides, safe frames, and live focal length / f-stop readouts.
:::

## Related Guides

- [Gameplay Framework](doc:gameplay/framework) — How `APlayerController`, `APawn`, and `APlayerCameraManager` connect.
- [Enhanced Input in 5.9](doc:gameplay/enhanced-input) — Wiring mouse and gamepad Look actions to Controller rotation.
- [Sequencer & Cinematics](doc:animation/sequencer) — Animating Cine Cameras with Camera Cuts, rails, and cranes.
- [Lighting, Atmosphere & Post Process](doc:rendering/lighting-postprocess) — Exposure, bloom, and post-process volume priority vs. camera post-process settings.
