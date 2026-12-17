### Markerless Motion Capture, More Accurate From A Single Video

Markerless Motion Capture, the free MetaHuman Animator plugin on Fab, turns video from a single camera into full-body animation, with no suits or markers. In Unreal Engine 5.9, we’ve made improvements so the animation is more accurate. A new tilt correction fixes the camera angle so the performer stands upright, as they did in real life, particularly against texture-less backgrounds. The plugin’s performer skeleton now uses the SMPL-FN representation, staying closer to what was captured, with better-aligned finger joints, so motion transfers more cleanly onto MetaHumans and other characters like the Game Animation Sample UEFN skeleton. The result is animation from everyday video that needs less clean-up before it’s usable.

Key features:

- Tilt correction. A new model corrects the camera pitch and roll estimated from the image, so performers no longer appear to lean when the background has little texture and camera estimation fails. It is controlled by Enable Tilt Correction on the MetaHuman Performance asset, applies to mono footage, and is on by default.

- SMPL-FN performer skeleton. When you process onto the performer, the plugin now outputs an SMPL-FN skeleton in place of an SMPL-X body. It stays closer to the captured motion, has better-aligned finger joints, and retargets more cleanly onto MetaHumans and other characters. The default retargeter is RTG_SMPLFN_MH.

- Preview on UEFN characters. Selecting MHA_UEFN_preview as the Visualization Object on the Performance asset shows the motion on the Fortnite skeleton without a custom retarget.

Markerless Motion Capture is in Beta. It supports one performer, a static camera, and Windows only.
