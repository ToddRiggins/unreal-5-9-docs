---
title: "Mobile & XR (OpenXR) Development"
description: "Configure, optimize, and package Unreal Engine 5.9 projects for Android, iOS, and VR/AR headsets using Mobile Rendering modes, touch input, and OpenXR."
section: build
order: 6
level: Intermediate
tags: [mobile, android, ios, xr, vr, ar, openxr, vulkan, metal, packaging, optimization]
updated: "2026-12-26"
official:
  - title: "Mobile Rendering and Shading Modes"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/mobile-rendering-and-shading-modes-for-unreal-engine?application_version=5.9"
  - title: "Android Quick Start"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/android-quick-start?application_version=5.9"
  - title: "Making Interactive XR Experiences"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/making-interactive-xr-experiences-in-unreal-engine?application_version=5.9"
  - title: "OpenXR Stereo Layers Quick Start"
    url: "https://dev.epicgames.com/documentation/en-us/unreal-engine/openxr-stereo-layers-quick-start-in-unreal-engine?application_version=5.9"
---

Shipping on phones, tablets, or standalone VR/AR headsets puts you under much tighter thermal, memory, and frame-time budgets than desktop PCs. Unreal Engine 5.9 supports **Android** and **iOS** through its dedicated Mobile Rendering paths, and targets modern VR/AR headsets through the unified **OpenXR** standard.

---

## Part 1: Mobile Development (Android & iOS)

### Mobile Rendering Paths & Feature Levels

Mobile devices do not run the full desktop SM6 Lumen/Nanite pipeline by default. Instead, you choose between two mobile shading modes in **Project Settings → Engine → Rendering → Mobile**:

| Mode | Graphics APIs | Strengths | Best for |
| --- | --- | --- | --- |
| **Mobile Forward Shading** (default) | Vulkan, OpenGL ES 3.1, Metal | Low bandwidth, supports hardware **MSAA**, lowest battery/thermal draw | Stylized games, competitive action, broad device support, standalone XR |
| **Mobile Deferred Shading** | Vulkan, Metal (modern GPUs) | Supports multiple dynamic point/spot lights, decals, and richer PBR lighting | High-end flagship phones and tablets with complex dynamic lighting |

:::tip Preview mobile visuals right in the editor
Click **Settings → Preview Rendering Level → Android Vulkan** (or **Android ES 3.1** / **iOS Metal**) in the Level Viewport toolbar to compile mobile shaders and catch unsupported material nodes before deploying to a device.
:::

### Android & iOS Toolchain Setup

| Platform | Required tools | Key Project Settings | Output artifact |
| --- | --- | --- | --- |
| **Android** | Android Studio, Android SDK, NDK, JDK (configure paths or run `Engine/Extras/Android/SetupAndroid`) | **Platforms → Android**: Package Name (`com.studio.game`), Minimum/Target SDK, **Support Vulkan** / **OpenGL ES3.1**, Signing Keystore (`.keystore`) | **`.apk`** (direct sideload/test) or **`.aab`** (Google Play Store) |
| **iOS** | macOS with Xcode, Apple Developer Account, Provisioning Profile & Signing Certificate | **Platforms → iOS**: Bundle Identifier, Mobile Provision, Certificate, Metal shader version | **`.ipa`** (TestFlight / App Store) |

### Touch Input & Virtual Joysticks

- **Touch Interface Setup:** Under **Project Settings → Engine → Input → Mobile**, assign a **Default Touch Interface** (or set it to `None` for tap/swipe games) to show on-screen dual thumbsticks automatically on touch devices.
- **Enhanced Input for Touch:** Bind **Touch** triggers in your `UInputMappingContext` for gestures, or combine UMG buttons with `AddMappingContext` so UI controls and touch gestures route cleanly through the same `UInputAction` callbacks (see [Enhanced Input in 5.9](doc:gameplay/enhanced-input)).
- **Always Show Touch Interface** can be toggled temporarily to test touch controls with your mouse in Play In Editor.

### Mobile Performance & Device Profiles

- **Device Profiles (`Config/DefaultDeviceProfiles.ini`):** Override CVars per GPU/device tier (e.g., `Android_High`, `Android_Mid`, `Android_Low`, `iPhone15`) to scale `r.MobileContentScaleFactor`, shadow cascades, and post-processing automatically.
- **Texture & Material discipline:** Use **ASTC** texture compression for Android/iOS, keep mobile material instruction counts low, prefer **Baked / Stationary** lighting or lightweight directional cascades, and avoid expensive scene-color translucency passes on low-tier GPUs.
- **Profile on real hardware:** Desktop PIE never reflects mobile tile-based GPU bandwidth. Always capture an **Unreal Insights** trace from a connected phone (see [Profiling with Unreal Insights](doc:build/profiling-insights)).

---

## Part 2: XR (VR & AR) with OpenXR

Unreal Engine 5.9 uses **OpenXR** as the single cross-vendor standard for PC VR (SteamVR, Meta Quest Link, Windows Mixed Reality, Varjo) and standalone Android XR headsets (Meta Quest, Pico, Vive XR, Magic Leap).

### Enabling OpenXR & Creating a VR Pawn

:::steps
1. Open **Edit → Plugins**, enable **OpenXR** (plus **OpenXREyeTracker** or **OpenXRHandTracking** if your target headset supports them), and restart the editor.
2. Create a Pawn Blueprint (`BP_VRPawn`) with this component hierarchy:
   - `DefaultSceneRoot` (Scene Component — represents the floor-level tracking space)
     - `Camera` (`UCameraComponent` — automatically tracks the HMD pose)
     - `MotionControllerLeft` (`UMotionControllerComponent`, **Motion Source** = `Left`)
     - `MotionControllerRight` (`UMotionControllerComponent`, **Motion Source** = `Right`)
3. On **Event BeginPlay**, call **Set Tracking Origin** to **Stage** (room-scale floor tracking) or **Local** (seated eye-level).
4. Use **VR Preview** in the Play toolbar dropdown to test directly in a connected PC headset.
:::

```blueprint
{
  "id": "vr-pawn-init",
  "graph": "Event Graph",
  "title": "Initialize OpenXR tracking origin and Enhanced Input on a VR Pawn",
  "caption": "On BeginPlay, verify an HMD is active, set the OpenXR tracking origin to Stage (floor-level), and register the VR Enhanced Input Mapping Context.",
  "gapX": 62,
  "rowGap": 46,
  "nodes": [
    {"id":"ev","type":"event","title":"Event BeginPlay","col":0,"row":0,"outputs":["exec"]},
    {"id":"ishmd","type":"pure","title":"Is Head Mounted Display Enabled","col":0,"row":1,"outputs":["bool:Return Value"]},
    {"id":"br","type":"flow","title":"Branch","col":1,"row":0,"inputs":["exec","bool:Condition"],"outputs":["exec:True","exec:False"]},
    {"id":"origin","type":"function","title":"Set Tracking Origin","col":2,"row":0,"inputs":["exec","enum:Origin=Stage"],"outputs":["exec"]},
    {"id":"pc","type":"pure","title":"Get Player Controller","col":2,"row":1,"inputs":["int:Player Index=0"],"outputs":["object:Return Value"]},
    {"id":"sub","type":"pure","title":"Get Enhanced Input Local Player Subsystem","col":3,"row":1,"inputs":["object:Target"],"outputs":["object:Return Value"]},
    {"id":"addimc","type":"function","title":"Add Mapping Context","col":3,"row":0,"inputs":["exec","object:Target","object:Mapping Context=IMC_VR","int:Priority=0"],"outputs":["exec"]}
  ],
  "links": [
    "ev -> br",
    "ishmd.returnvalue -> br.condition",
    "br.true -> origin",
    "origin -> addimc",
    "pc.returnvalue -> sub.target",
    "sub.returnvalue -> addimc.target"
  ]
}
```

### OpenXR Input with Enhanced Input

OpenXR maps controller buttons, thumbsticks, grip triggers, and haptics through **Enhanced Input**:
- Create `UInputAction` assets for `IA_Grab_Left`, `IA_Grab_Right`, `IA_Teleport`, and `IA_Turn`.
- In your `UInputMappingContext`, bind them to standard cross-vendor keys (e.g., **Oculus Touch (L) Grip Axis**, **Valve Index (L) Grip Axis**, **HTC Vive (L) Grip**)—OpenXR translates the active profile at runtime so one mapping context works across headsets.
- Use **Play Haptic Effect** on the `APlayerController` (specifying `EControllerHand::Left` or `Right`) for tactile grab and collision feedback.

### Stereo Rendering & Frame-Rate Discipline

VR renders two views at high refresh rates (**72 Hz, 90 Hz, or 120 Hz**). Missing frame rate causes reprojection stutter and motion sickness. Enable these core settings in **Project Settings → Engine → Rendering → VR**:

| Setting | Recommendation | Why |
| --- | --- | --- |
| **Instanced Stereo** | **Enabled** (PC VR) | Renders left and right eye draw calls in a single instanced pass, cutting CPU draw-call overhead |
| **Mobile Multi-View** | **Enabled** (Standalone Android XR) | Hardware multiview equivalent of Instanced Stereo for mobile Vulkan headsets |
| **Forward Shading + MSAA** | **Enabled** (2x or 4x MSAA) | Eliminates temporal ghosting/blur on crisp edges and slashes GPU cost compared to deferred TAA |
| **Stereo Layers (`UStereoLayerComponent`)** | Use for HUDs & legible text | Composited directly by the OpenXR runtime at native resolution without double-sampling distortion |
| **Comfort defaults** | Teleportation + snap turning (`30°–45°`) as default; smooth locomotion + vignette as opt-in | Prevents simulator sickness for new VR players |

:::warning Avoid world-space camera hijacks in XR
Never force-rotate or shake the player's HMD camera directly—disconnecting visual rotation from the player's inner ear causes instant discomfort. Use brief comfort vignettes, haptic pulses, or subtle world-space cues instead.
:::

## Related Guides

- [Packaging, Cooking & Shipping](doc:build/packaging) — Build configurations, cooking, signing, and distribution checklists.
- [Enhanced Input in 5.9](doc:gameplay/enhanced-input) — Mapping contexts for touch, gamepad, and OpenXR controllers.
- [Profiling with Unreal Insights](doc:build/profiling-insights) — Measuring CPU/GPU frame budgets on target hardware.
- [Packaging for WebAssembly](doc:build/web-export) — Shipping 5.9 projects to the browser alongside mobile and desktop.
