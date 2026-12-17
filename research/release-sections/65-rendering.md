### Rendering

Upgrade Notes:

- We encourage projects to adopt Megalights for ray traced shadows from lights.

- Any projects which relied on the following passes and are not able to upgrade to Lumen based passes should set the following cvars as needed: r.RayTracing.AmbientOcclusion.Supported r.RayTracing.Translucency.Supported r.RayTracing.Skylight.Supported Note that these legacy passes will be removed in future releases of the engine.
