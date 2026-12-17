### Mobile Rendering

New:

- Added support for disabling GPU compaction for virtual texture feedback (r.VT.FeedbackCompaction).

Fixes:

- Fixed quantization artifacts in the ETC texture compression shader by using full precision for the Linear to sRGB conversion.

- Fixed the editor viewport enabling screen percentage when the view family does not support it (e.g. mobile LDR or tonemap subpass in Game View).

- Fixed PSO precaching on mobile with the depth pre-pass enabled, and removed the UAV flag from the velocity target to enable lossless compression.

- Fixed spline mesh uniform buffers being created on the wrong thread, causing asserts in the OpenGL RHI.

- Fixed incorrect primitive WorldToLocal transforms and object bounds on mobile when GPUScene data is accessed through uniform buffers.

- Fixed the way discard instructions are emitted in GLES shaders, fixing a crash on Adreno GPUs.

Fixes:

- Fixed reflection capture over-brightening with a static skylight in the mobile deferred renderer.

- Fixed invisible TranslucentColoredTransmittance materials compiled as legacy with blendable GBuffer.

Fixes:

- Fixed specular highlights reaching extremely large values on the mobile renderer, by increasing the precision of the camera vector, NoL/VoL and the tangent-to-world transform.

Fixes:

- Fixed the Material Editor not generating shader source code for mobile platforms.

New:

- Optimized mobile eye-adaptation histogram accumulation, reducing shared memory from 32 KB to 256 bytes.
