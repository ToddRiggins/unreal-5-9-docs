### UMG View Models and In-World Widgets (Experimental)

With Unreal Engine 5.9, we improve view model support and in-world widgets in UMG. View models declared on a parent widget class are now available to child Widget Blueprints, so a binding is written once and inherited rather than repeated down the hierarchy.

Improvements include:

- Shared View-Model Context: Unrelated widgets can share a single view-model context.

- Bind Widget Toggles: BindWidget and BindWidgetOptional can be toggled directly on Blueprint widget variables.

- In-World Widget Compositing: In-world widget components output depth and velocity and carry separate world size, resolution, and layout size, so a widget rendered in the scene composites with the rest of the frame instead of sitting flat on top of it.
