// Wave 7 — Slate Core & UMG Layout Polish (9 classes)
export const SLATE_CORE_WIDGETS = [
  {
    "name": "SWidget",
    "category": "Slate Core & UMG Layout Polish",
    "categoryId": "slate-core-widgets",
    "accent": "teal",
    "module": "SlateCore",
    "buildCs": "SlateCore",
    "include": "Widgets/SWidget.h",
    "kind": "C++ class",
    "inherits": [
      "FSlateControlledConstruction"
    ],
    "children": [
      "SCompoundWidget",
      "SLeafWidget",
      "SPanel"
    ],
    "oneLiner": "Abstract C++ root base class for every UI element in Unreal's Slate framework, underlying both the Unreal Editor and all UMG runtime widgets.",
    "overview": "Every UMG UWidget wraps an underlying Slate SWidget via TakeWidget(). Understanding SWidget is essential when you need custom editor tools, ultra-low-overhead HUD rendering, direct keyboard focus routing, or custom Slate paint and input handling.",
    "whenToUse": "Use SWidget pointers (TSharedRef<SWidget> / TSharedPtr<SWidget>) when building Slate editor extensions, custom UMG wrappers, or setting viewport focus directly.",
    "properties": [],
    "lifecycle": [
      {
        "name": "OnPaint(...)",
        "desc": "Draws geometry, brushes, and child widgets into the Slate draw element list."
      },
      {
        "name": "ComputeDesiredSize(float)",
        "desc": "Returns the preferred 2D layout size of the widget before parent slot arrangement."
      }
    ],
    "functions": [
      {
        "name": "SetVisibility",
        "signature": "virtual void SetVisibility(TAttribute<EVisibility> InVisibility)",
        "summary": "Controls whether the Slate widget is visible, collapsed, hidden, or hit-test invisible.",
        "params": [
          [
            "InVisibility",
            "Static EVisibility value or dynamic attribute delegate."
          ]
        ],
        "blueprint": "Set Visibility (via UWidget)",
        "gotcha": "Use EVisibility::SelfHitTestInvisible for overlay containers so mouse clicks pass through empty areas to buttons underneath.",
        "snippetTitle": "Toggle a Slate widget's visibility dynamically",
        "snippet": "MySlateWidget->SetVisibility(bShowOverlay ? EVisibility::SelfHitTestInvisible : EVisibility::Collapsed);"
      },
      {
        "name": "SetEnabled",
        "signature": "void SetEnabled(TAttribute<bool> InEnabledState)",
        "summary": "Enables or disables user interaction on this Slate widget and its children.",
        "params": [
          [
            "InEnabledState",
            "Boolean or TAttribute<bool> controlling interactive state."
          ]
        ],
        "blueprint": "Set Is Enabled (via UWidget)",
        "gotcha": "Prefer passing a boolean directly when state changes infrequently rather than polling a lambda every frame.",
        "snippetTitle": "Disable a Slate control while an async save runs",
        "snippet": "ConfirmButton->SetEnabled(!bIsSaving);"
      },
      {
        "name": "GetCachedGeometry",
        "signature": "const FGeometry& GetCachedGeometry() const",
        "summary": "Returns the last painted screen-space and local-space geometry for hit testing and coordinate conversion.",
        "params": [],
        "blueprint": "Get Cached Geometry (via UWidget)",
        "gotcha": "GetCachedGeometry() is zeroed until after the widget's first layout pass; do not read its size immediately inside Construct().",
        "snippetTitle": "Read a Slate widget's rendered local size",
        "snippet": "const FVector2D LocalSize = MySlateWidget->GetCachedGeometry().GetLocalSize();"
      },
      {
        "name": "Invalidate",
        "signature": "void Invalidate(EInvalidateWidgetReason InvalidateReason)",
        "summary": "Notifies Slate's invalidation cache that this widget needs a layout, paint, or volatility refresh.",
        "params": [
          [
            "InvalidateReason",
            "Flags such as EInvalidateWidgetReason::Paint or EInvalidateWidgetReason::Layout."
          ]
        ],
        "blueprint": "Invalidate Layout and Volatility (via UWidget)",
        "gotcha": "Use EInvalidateWidgetReason::Paint instead of Layout whenever only colors or shader parameters change—it avoids expensive tree re-layout.",
        "snippetTitle": "Request a paint-only refresh on a custom Slate radar widget",
        "snippet": "RadarWidget->Invalidate(EInvalidateWidgetReason::Paint);"
      }
    ]
  },
  {
    "name": "SLeafWidget",
    "category": "Slate Core & UMG Layout Polish",
    "categoryId": "slate-core-widgets",
    "accent": "teal",
    "module": "SlateCore",
    "buildCs": "SlateCore",
    "include": "Widgets/SLeafWidget.h",
    "kind": "SWidget class",
    "inherits": [
      "SWidget"
    ],
    "children": [
      "STextBlock",
      "SImage",
      "SSpacer"
    ],
    "oneLiner": "Base class for childless Slate widgets that draw custom visuals directly via OnPaint without managing child slots.",
    "overview": "SLeafWidget is the cleanest base class for custom 2D HUD graphics like minimaps, health arcs, compasses, custom crosshairs, or node-graph wires. Because it has no child widgets, you only implement OnPaint() and ComputeDesiredSize().",
    "whenToUse": "Subclass SLeafWidget whenever you need custom high-performance 2D Slate rendering that you can also wrap inside a UMG UWidget.",
    "properties": [],
    "lifecycle": [
      {
        "name": "OnPaint(...)",
        "desc": "Emits FSlateDrawElement calls (lines, boxes, splines, text) directly to the GPU batcher."
      },
      {
        "name": "ComputeDesiredSize(float)",
        "desc": "Returns the widget's preferred pixel dimensions."
      }
    ],
    "functions": [
      {
        "name": "OnPaint",
        "signature": "virtual int32 OnPaint(const FPaintArgs& Args, const FGeometry& AllottedGeometry, const FSlateRect& MyCullingRect, FSlateWindowElementList& OutDrawElements, int32 LayerId, const FWidgetStyle& InWidgetStyle, bool bParentEnabled) const override",
        "summary": "Draws custom 2D shapes, lines, or brushes directly into Slate's batched render list.",
        "params": [
          [
            "AllottedGeometry",
            "Allocated size and transform for this widget."
          ],
          [
            "OutDrawElements",
            "Batch list receiving FSlateDrawElement::MakeLines / MakeBox calls."
          ],
          [
            "LayerId",
            "Current Z-order layer index; return the highest layer used."
          ]
        ],
        "blueprint": "C++ only (expose via a UWidget wrapper)",
        "gotcha": "Never allocate heavy objects or load assets inside OnPaint()—it runs every frame on the game thread.",
        "snippetTitle": "Draw a crisp custom crosshair using FSlateDrawElement::MakeLines",
        "snippet": "int32 SCustomCrosshair::OnPaint(const FPaintArgs& Args, const FGeometry& AllottedGeometry, const FSlateRect& MyCullingRect, FSlateWindowElementList& OutDrawElements, int32 LayerId, const FWidgetStyle& InWidgetStyle, bool bParentEnabled) const\n{\n    const FVector2D Center = AllottedGeometry.GetLocalSize() * 0.5f;\n    const TArray<FVector2D> Horiz = { Center - FVector2D(10.f, 0.f), Center + FVector2D(10.f, 0.f) };\n    FSlateDrawElement::MakeLines(OutDrawElements, LayerId, AllottedGeometry.ToPaintGeometry(), Horiz, ESlateDrawEffect::None, FLinearColor::White, true, 2.0f);\n    return LayerId;\n}"
      },
      {
        "name": "ComputeDesiredSize",
        "signature": "virtual FVector2D ComputeDesiredSize(float LayoutScaleMultiplier) const override",
        "summary": "Returns the intrinsic preferred width and height of the leaf widget in Slate units.",
        "params": [
          [
            "LayoutScaleMultiplier",
            "Current DPI scale multiplier."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Return unscaled Slate units (e.g. 128x128), not pre-multiplied DPI pixels—Slate applies DPI scaling automatically.",
        "snippetTitle": "Return a fixed 64x64 desired size for a custom reticle widget",
        "snippet": "FVector2D SCustomCrosshair::ComputeDesiredSize(float) const\n{\n    return FVector2D(64.0f, 64.0f);\n}"
      },
      {
        "name": "GetChildren",
        "signature": "virtual FChildren* GetChildren() override",
        "summary": "Returns FNoChildren::GetNoChildrenInstance() since leaf widgets never own child widgets.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "If you later decide your widget needs child widgets, switch the parent class from SLeafWidget to SCompoundWidget.",
        "snippetTitle": "Verify a leaf widget reports zero children",
        "snippet": "check(MyLeafWidget->GetChildren()->Num() == 0);"
      },
      {
        "name": "OnArrangeChildren",
        "signature": "virtual void OnArrangeChildren(const FGeometry& AllottedGeometry, FArrangedChildren& ArrangedChildren) const override",
        "summary": "No-op override inherited from SWidget because leaf widgets have no child slots to arrange.",
        "params": [
          [
            "AllottedGeometry",
            "Parent-assigned geometry."
          ],
          [
            "ArrangedChildren",
            "Output list of arranged child geometries."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "You never need to override OnArrangeChildren on an SLeafWidget.",
        "snippetTitle": "Declare a minimal SLeafWidget subclass",
        "snippet": "class SCustomCrosshair : public SLeafWidget\n{\npublic:\n    SLATE_BEGIN_ARGS(SCustomCrosshair) {}\n    SLATE_END_ARGS()\n    void Construct(const FArguments& InArgs) {}\n    virtual int32 OnPaint(const FPaintArgs&, const FGeometry&, const FSlateRect&, FSlateWindowElementList&, int32, const FWidgetStyle&, bool) const override;\n    virtual FVector2D ComputeDesiredSize(float) const override;\n};"
      }
    ]
  },
  {
    "name": "SPanel",
    "category": "Slate Core & UMG Layout Polish",
    "categoryId": "slate-core-widgets",
    "accent": "teal",
    "module": "SlateCore",
    "buildCs": "SlateCore",
    "include": "Widgets/SPanel.h",
    "kind": "SWidget class",
    "inherits": [
      "SWidget"
    ],
    "children": [
      "SOverlay",
      "SBoxPanel",
      "SGridPanel",
      "SWrapBox"
    ],
    "oneLiner": "Base class for multi-child Slate layout containers that position and size arbitrary numbers of child slots.",
    "overview": "SPanel is the foundation of all multi-child layout widgets in Slate—including SOverlay, SVerticalBox, SHorizontalBox, and SGridPanel. Subclass SPanel when you need custom layout geometry like a radial weapon wheel, curved diegetic HUD bar, or masonry grid.",
    "whenToUse": "Subclass SPanel when standard box, grid, and overlay containers cannot express your custom child-arrangement math.",
    "properties": [],
    "lifecycle": [
      {
        "name": "OnArrangeChildren(...)",
        "desc": "Computes exact position and size for every child slot inside AllottedGeometry."
      },
      {
        "name": "PaintArrangedChildren(...)",
        "desc": "Paints each arranged child in order and returns the highest LayerId."
      }
    ],
    "functions": [
      {
        "name": "OnArrangeChildren",
        "signature": "virtual void OnArrangeChildren(const FGeometry& AllottedGeometry, FArrangedChildren& ArrangedChildren) const override",
        "summary": "Calculates each child widget's local offset and size within the panel's allotted geometry.",
        "params": [
          [
            "AllottedGeometry",
            "Total space allocated to this panel."
          ],
          [
            "ArrangedChildren",
            "Output list populated with ArrangedChildren.AddWidget()."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Skip children with EVisibility::Collapsed when laying out slots so hidden items do not leave empty gaps.",
        "snippetTitle": "Arrange children evenly around a radial weapon wheel",
        "snippet": "void SRadialWheelPanel::OnArrangeChildren(const FGeometry& AllottedGeometry, FArrangedChildren& ArrangedChildren) const\n{\n    const int32 Count = Children.Num();\n    const FVector2D Center = AllottedGeometry.GetLocalSize() * 0.5f;\n    for (int32 i = 0; i < Count; ++i)\n    {\n        const float Angle = (2.f * PI * i) / FMath::Max(Count, 1);\n        const FVector2D Pos = Center + FVector2D(FMath::Cos(Angle), FMath::Sin(Angle)) * Radius;\n        ArrangedChildren.AddWidget(AllottedGeometry.MakeChild(Children[i].GetWidget(), Pos - FVector2D(32.f), FVector2D(64.f)));\n    }\n}"
      },
      {
        "name": "GetChildren",
        "signature": "virtual FChildren* GetChildren() override",
        "summary": "Exposes the panel's TPanelChildren<FSlot> storage to Slate's layout, hit-testing, and paint passes.",
        "params": [],
        "blueprint": "C++ only",
        "gotcha": "Initialize TPanelChildren<FSlot> with Children(this) in your panel's constructor so parent pointers stay valid.",
        "snippetTitle": "Expose TPanelChildren in a custom SPanel",
        "snippet": "virtual FChildren* GetChildren() override { return &Children; }"
      },
      {
        "name": "PaintArrangedChildren",
        "signature": "int32 PaintArrangedChildren(const FPaintArgs& Args, const FArrangedChildren& ArrangedChildren, const FGeometry& AllottedGeometry, const FSlateRect& MyCullingRect, FSlateWindowElementList& OutDrawElements, int32 LayerId, const FWidgetStyle& InWidgetStyle, bool bParentEnabled) const",
        "summary": "Helper that paints every child returned by OnArrangeChildren while respecting clipping and enabled state.",
        "params": [
          [
            "ArrangedChildren",
            "Children arranged for the current frame."
          ],
          [
            "OutDrawElements",
            "Draw list to emit child elements into."
          ],
          [
            "LayerId",
            "Starting layer ID."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Use PaintArrangedChildren inside OnPaint instead of manually looping children so culling and hit-test grids stay synchronized.",
        "snippetTitle": "Paint arranged children inside a custom SPanel",
        "snippet": "FArrangedChildren Arranged(EVisibility::Visible);\nArrangeChildren(AllottedGeometry, Arranged);\nreturn PaintArrangedChildren(Args, Arranged, AllottedGeometry, MyCullingRect, OutDrawElements, LayerId, InWidgetStyle, bParentEnabled);"
      },
      {
        "name": "ComputeDesiredSize",
        "signature": "virtual FVector2D ComputeDesiredSize(float LayoutScaleMultiplier) const override",
        "summary": "Computes the combined bounding size requested by the panel and its visible children.",
        "params": [
          [
            "LayoutScaleMultiplier",
            "Current DPI scale multiplier."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Call Child.GetWidget()->GetDesiredSize() rather than ComputeDesiredSize() directly so Slate's cached prepass size is reused.",
        "snippetTitle": "Compute desired size for a fixed-radius radial panel",
        "snippet": "FVector2D SRadialWheelPanel::ComputeDesiredSize(float) const\n{\n    return FVector2D(Radius * 2.f + 64.f);\n}"
      }
    ]
  },
  {
    "name": "SOverlay",
    "category": "Slate Core & UMG Layout Polish",
    "categoryId": "slate-core-widgets",
    "accent": "teal",
    "module": "SlateCore",
    "buildCs": "SlateCore",
    "include": "Widgets/SOverlay.h",
    "kind": "SPanel class",
    "inherits": [
      "SPanel",
      "SWidget"
    ],
    "children": [],
    "oneLiner": "Multi-layer Slate panel that stacks child widgets directly on top of one another with independent alignment, padding, and Z-order.",
    "overview": "SOverlay is Slate's workhorse stacking container (the backing widget for UOverlay). Each slot can align horizontally and vertically with custom padding and an explicit ZOrder, making it ideal for layering backgrounds, icons, cooldown wipes, and badge text.",
    "whenToUse": "Use SOverlay in Slate C++ UI whenever you want to layer badges, borders, status icons, or modal backdrops over other widgets.",
    "properties": [],
    "lifecycle": [
      {
        "name": "AddSlot(int32 ZOrder = INDEX_NONE)",
        "desc": "Adds a new layered child slot at the specified Z-order."
      },
      {
        "name": "ClearChildren()",
        "desc": "Removes every stacked child slot from the overlay."
      }
    ],
    "functions": [
      {
        "name": "AddSlot",
        "signature": "FScopedWidgetSlotArguments AddSlot(int32 ZOrder = INDEX_NONE)",
        "summary": "Appends a new child widget layer to the overlay at an optional explicit Z-order.",
        "params": [
          [
            "ZOrder",
            "Optional integer Z-order; higher values draw on top."
          ]
        ],
        "blueprint": "Add Child to Overlay (via UOverlay)",
        "gotcha": "Passing an explicit ZOrder keeps modal dialogs or toast alerts on top even if lower layers are added dynamically later.",
        "snippetTitle": "Stack an icon and a bottom-right quantity badge in Slate",
        "snippet": "TSharedRef<SOverlay> ItemTile = SNew(SOverlay)\n+ SOverlay::Slot()\n[\n    SNew(SImage).Image(&IconBrush)\n]\n+ SOverlay::Slot()\n.HAlign(HAlign_Right)\n.VAlign(VAlign_Bottom)\n.Padding(4.f)\n[\n    SNew(STextBlock).Text(FText::AsNumber(StackCount))\n];"
      },
      {
        "name": "RemoveSlot",
        "signature": "bool RemoveSlot(TSharedRef<SWidget> Widget)",
        "summary": "Removes the slot containing the specified child widget from the overlay.",
        "params": [
          [
            "Widget",
            "Child widget reference to detach."
          ]
        ],
        "blueprint": "Remove Child (via UOverlay)",
        "gotcha": "RemoveSlot returns false if the widget was not currently a direct child of this overlay.",
        "snippetTitle": "Remove a temporary toast widget from a HUD overlay",
        "snippet": "HudOverlay->RemoveSlot(ActiveToastWidget.ToSharedRef());"
      },
      {
        "name": "ClearChildren",
        "signature": "void ClearChildren()",
        "summary": "Removes all child slots from the overlay immediately.",
        "params": [],
        "blueprint": "Clear Children (via UOverlay)",
        "gotcha": "Always release any external TSharedPtr references to removed children if you want them destroyed immediately.",
        "snippetTitle": "Clear all notification layers from a Slate overlay",
        "snippet": "NotificationOverlay->ClearChildren();"
      },
      {
        "name": "GetNumWidgets",
        "signature": "int32 GetNumWidgets() const",
        "summary": "Returns the total number of child widget slots currently stacked in the overlay.",
        "params": [],
        "blueprint": "Get Children Count (via UOverlay)",
        "gotcha": "This count includes collapsed children as well as visible ones.",
        "snippetTitle": "Check whether any modal popups are currently stacked",
        "snippet": "const bool bHasModal = (ModalOverlay->GetNumWidgets() > 0);"
      }
    ]
  },
  {
    "name": "SBox",
    "category": "Slate Core & UMG Layout Polish",
    "categoryId": "slate-core-widgets",
    "accent": "teal",
    "module": "Slate",
    "buildCs": "Slate",
    "include": "Widgets/Layout/SBox.h",
    "kind": "SPanel class",
    "inherits": [
      "SPanel",
      "SWidget"
    ],
    "children": [],
    "oneLiner": "Single-child Slate layout wrapper that enforces exact width/height overrides, min/max bounds, and aspect ratios.",
    "overview": "SBox (the Slate backing class for USizeBox) wraps one child widget and lets you constrain its dimensions—such as forcing a 48x48 icon slot, capping a tooltip's MaxDesiredWidth at 360px, or locking a 16:9 preview box.",
    "whenToUse": "Use SBox in Slate C++ whenever you need deterministic sizing, min/max constraints, or aspect-ratio locking around a child widget.",
    "properties": [],
    "lifecycle": [
      {
        "name": "SetWidthOverride / SetHeightOverride",
        "desc": "Forces an exact desired width or height in Slate units."
      },
      {
        "name": "SetContent(TSharedRef<SWidget>)",
        "desc": "Replaces the single child widget inside the box."
      }
    ],
    "functions": [
      {
        "name": "SetWidthOverride",
        "signature": "void SetWidthOverride(TAttribute<FOptionalSize> InWidthOverride)",
        "summary": "Forces the box's desired width to a fixed size (or clears it with FOptionalSize()).",
        "params": [
          [
            "InWidthOverride",
            "Desired width in Slate units or unset FOptionalSize()."
          ]
        ],
        "blueprint": "Set Width Override (via USizeBox)",
        "gotcha": "Pass FOptionalSize() with no arguments to clear a previously set override and restore automatic sizing.",
        "snippetTitle": "Create a fixed-width Slate button container",
        "snippet": "TSharedRef<SBox> SizedBtn = SNew(SBox)\n    .WidthOverride(220.f)\n    .HeightOverride(44.f)\n    [\n        SNew(SButton).Text(LOCTEXT(\"Play\", \"Play Match\"))\n    ];"
      },
      {
        "name": "SetMaxDesiredWidth",
        "signature": "void SetMaxDesiredWidth(TAttribute<FOptionalSize> InMaxDesiredWidth)",
        "summary": "Clamps the maximum width the child widget can request, ideal for wrapping multi-line tooltips.",
        "params": [
          [
            "InMaxDesiredWidth",
            "Upper width limit in Slate units."
          ]
        ],
        "blueprint": "Set Max Desired Width (via USizeBox)",
        "gotcha": "Combine MaxDesiredWidth on SBox with AutoWrapText(true) on STextBlock so long descriptions wrap cleanly.",
        "snippetTitle": "Cap a Slate tooltip box width to 340 Slate units",
        "snippet": "TooltipBox->SetMaxDesiredWidth(340.0f);"
      },
      {
        "name": "SetMinAspectRatio",
        "signature": "void SetMinAspectRatio(TAttribute<FOptionalSize> InMinAspectRatio)",
        "summary": "Enforces a minimum width-to-height aspect ratio on the wrapped child.",
        "params": [
          [
            "InMinAspectRatio",
            "Ratio such as 16.0f / 9.0f."
          ]
        ],
        "blueprint": "Set Min Aspect Ratio (via USizeBox)",
        "gotcha": "Set both MinAspectRatio and MaxAspectRatio to the same value to lock an exact aspect ratio.",
        "snippetTitle": "Lock a Slate minimap box to a 1:1 square aspect ratio",
        "snippet": "MinimapBox->SetMinAspectRatio(1.0f);\nMinimapBox->SetMaxAspectRatio(1.0f);"
      },
      {
        "name": "SetContent",
        "signature": "void SetContent(const TSharedRef<SWidget>& InContent)",
        "summary": "Swaps the child widget hosted inside this SBox.",
        "params": [
          [
            "InContent",
            "New child widget to display inside the box."
          ]
        ],
        "blueprint": "Set Content (via USizeBox)",
        "gotcha": "Use SNullWidget::NullWidget to empty the box without destroying the SBox itself.",
        "snippetTitle": "Swap the active preview widget inside an SBox",
        "snippet": "PreviewContainer->SetContent(NewPreviewWidget);"
      }
    ]
  },
  {
    "name": "STextBlock",
    "category": "Slate Core & UMG Layout Polish",
    "categoryId": "slate-core-widgets",
    "accent": "teal",
    "module": "Slate",
    "buildCs": "Slate",
    "include": "Widgets/Text/STextBlock.h",
    "kind": "SLeafWidget class",
    "inherits": [
      "SLeafWidget",
      "SWidget"
    ],
    "children": [],
    "oneLiner": "Core Slate text rendering widget supporting localized FText, custom fonts, shadows, color attributes, and automatic line wrapping.",
    "overview": "STextBlock is Slate's fundamental text display widget (backing UMG's UTextBlock). It renders crisp SDF/bitmap fonts with optional drop shadows, justification, overflow policies, and dynamic TAttribute<FText> bindings for live HUD or editor inspector labels.",
    "whenToUse": "Use STextBlock for all single-style labels, headings, toolbars, and readouts in Slate C++ UI.",
    "properties": [],
    "lifecycle": [
      {
        "name": "SetText(TAttribute<FText>)",
        "desc": "Updates the displayed localized text or binds a dynamic text getter."
      }
    ],
    "functions": [
      {
        "name": "SetText",
        "signature": "void SetText(TAttribute<FText> InText)",
        "summary": "Sets the localized text string displayed by the text block.",
        "params": [
          [
            "InText",
            "Static FText or dynamic attribute delegate."
          ]
        ],
        "blueprint": "Set Text (via UTextBlock)",
        "gotcha": "Push updated FText only when values change instead of binding a per-frame lambda for HUD counters.",
        "snippetTitle": "Update a Slate status label when a build finishes",
        "snippet": "StatusTextBlock->SetText(LOCTEXT(\"BuildReady\", \"Shader compile complete\"));"
      },
      {
        "name": "SetColorAndOpacity",
        "signature": "void SetColorAndOpacity(TAttribute<FSlateColor> InColorAndOpacity)",
        "summary": "Changes the foreground text color and alpha.",
        "params": [
          [
            "InColorAndOpacity",
            "FSlateColor or FLinearColor tint."
          ]
        ],
        "blueprint": "Set Color and Opacity (via UTextBlock)",
        "gotcha": "Use FSlateColor::UseForeground() in editor tools so your text automatically respects light and dark editor themes.",
        "snippetTitle": "Highlight a warning label in amber",
        "snippet": "WarningText->SetColorAndOpacity(FLinearColor(0.96f, 0.62f, 0.04f, 1.0f));"
      },
      {
        "name": "SetFont",
        "signature": "void SetFont(TAttribute<FSlateFontInfo> InFont)",
        "summary": "Assigns the font family, typeface, and point size used to render the text.",
        "params": [
          [
            "InFont",
            "FSlateFontInfo structure from FCoreStyle or a UFont asset."
          ]
        ],
        "blueprint": "Set Font (via UTextBlock)",
        "gotcha": "Use FCoreStyle::GetDefaultFontStyle(\"Bold\", 14) in editor plugins for consistent typography without custom font assets.",
        "snippetTitle": "Build a bold Slate heading with automatic wrapping",
        "snippet": "TSharedRef<STextBlock> Title = SNew(STextBlock)\n    .Text(LOCTEXT(\"Header\", \"Weapon Loadout\"))\n    .Font(FCoreStyle::GetDefaultFontStyle(\"Bold\", 16))\n    .AutoWrapText(true);"
      },
      {
        "name": "SetAutoWrapText",
        "signature": "void SetAutoWrapText(TAttribute<bool> InAutoWrapText)",
        "summary": "Enables automatic word wrapping based on the parent container's allotted width.",
        "params": [
          [
            "InAutoWrapText",
            "True to wrap lines automatically."
          ]
        ],
        "blueprint": "Set Auto Wrap Text (via UTextBlock)",
        "gotcha": "AutoWrapText requires a constrained parent width (such as an SBox or FillWidth slot); inside an unconstrained SHorizontalBox AutoWidth slot it will stay on one line.",
        "snippetTitle": "Enable automatic line wrapping on a description label",
        "snippet": "DescriptionLabel->SetAutoWrapText(true);"
      }
    ]
  },
  {
    "name": "SButton",
    "category": "Slate Core & UMG Layout Polish",
    "categoryId": "slate-core-widgets",
    "accent": "teal",
    "module": "Slate",
    "buildCs": "Slate",
    "include": "Widgets/Input/SButton.h",
    "kind": "SBorder class",
    "inherits": [
      "SBorder",
      "SCompoundWidget",
      "SWidget"
    ],
    "children": [],
    "oneLiner": "Interactive Slate button widget handling mouse clicks, gamepad focus activation, hover states, and custom nested child content.",
    "overview": "SButton is Slate's primary clickable control (backing UMG's UButton). It supports simple text labels or arbitrary nested child widgets (like icons + badges), fires OnClicked / OnPressed / OnReleased delegates, and integrates cleanly with Slate's keyboard and gamepad focus navigation.",
    "whenToUse": "Use SButton in Slate editor tools, debug menus, and custom Slate-backed game widgets.",
    "properties": [],
    "lifecycle": [
      {
        "name": "OnClicked",
        "desc": "FOnClicked delegate returning FReply::Handled() when the user activates the button."
      }
    ],
    "functions": [
      {
        "name": "Construct (OnClicked)",
        "signature": "SLATE_EVENT(FOnClicked, OnClicked)",
        "summary": "Binds the callback invoked when the button is clicked or activated via keyboard/gamepad.",
        "params": [
          [
            "OnClicked",
            "Delegate returning FReply::Handled()."
          ]
        ],
        "blueprint": "On Clicked (via UButton)",
        "gotcha": "Always return FReply::Handled() from your OnClicked handler so the click does not bubble through to underlying widgets.",
        "snippetTitle": "Create a Slate button with a click handler",
        "snippet": "SNew(SButton)\n    .Text(LOCTEXT(\"RebuildNav\", \"Rebuild Navigation\"))\n    .OnClicked_Lambda([this]()\n    {\n        TriggerNavRebuild();\n        return FReply::Handled();\n    })"
      },
      {
        "name": "SetButtonStyle",
        "signature": "void SetButtonStyle(const FButtonStyle* ButtonStyle)",
        "summary": "Swaps the normal, hovered, pressed, and disabled brush styling for the button.",
        "params": [
          [
            "ButtonStyle",
            "Pointer to a persistent FButtonStyle (for example from FAppStyle)."
          ]
        ],
        "blueprint": "Set Style (via UButton)",
        "gotcha": "SButton stores a raw pointer to FButtonStyle—never pass the address of a temporary stack struct.",
        "snippetTitle": "Apply Unreal's primary button style in an editor panel",
        "snippet": "ActionButton->SetButtonStyle(&FAppStyle::Get().GetWidgetStyle<FButtonStyle>(\"PrimaryButton\"));"
      },
      {
        "name": "SetClickMethod",
        "signature": "void SetClickMethod(EButtonClickMethod::Type InClickMethod)",
        "summary": "Controls whether the click fires on DownAndUp, MouseDown, or MouseUp.",
        "params": [
          [
            "InClickMethod",
            "Click activation mode."
          ]
        ],
        "blueprint": "Set Click Method (via UButton)",
        "gotcha": "Use EButtonClickMethod::PreciseClick inside scrollable lists so dragging to scroll does not accidentally trigger a button click.",
        "snippetTitle": "Use PreciseClick on buttons inside a scroll box",
        "snippet": "ListItemButton->SetClickMethod(EButtonClickMethod::PreciseClick);"
      },
      {
        "name": "IsPressed",
        "signature": "virtual bool IsPressed() const",
        "summary": "Returns true while the user is actively holding down the button.",
        "params": [],
        "blueprint": "Is Pressed (via UButton)",
        "gotcha": "Combine IsPressed() with IsHovered() when building custom visual feedback or sound cues.",
        "snippetTitle": "Check whether a Slate button is currently held down",
        "snippet": "if (FireTestButton->IsPressed())\n{\n    DrawPressedFeedback();\n}"
      }
    ]
  },
  {
    "name": "UGridPanel",
    "category": "Slate Core & UMG Layout Polish",
    "categoryId": "slate-core-widgets",
    "accent": "teal",
    "module": "UMG",
    "buildCs": "UMG",
    "include": "Components/GridPanel.h",
    "kind": "UPanelWidget class",
    "inherits": [
      "UPanelWidget",
      "UWidget",
      "UVisual",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Flexible UMG table layout container that places child widgets at explicit Row/Column coordinates with row and column spanning.",
    "overview": "UGridPanel lets you arrange UMG widgets into a structured 2D grid where individual cells can span multiple rows or columns and define custom column/row fill ratios. Unlike UUniformGridPanel, cells can vary in width and height, making it great for scoreboards, skill trees, and asymmetric HUD panels.",
    "whenToUse": "Use UGridPanel for scoreboards, crafting matrices, skill trees, or settings tables where columns need independent widths or multi-cell spans.",
    "properties": [],
    "lifecycle": [
      {
        "name": "AddChildToGrid(UWidget*, int32 Row, int32 Column)",
        "desc": "Adds a widget into a specific row and column and returns its UGridSlot for span and alignment tuning."
      }
    ],
    "functions": [
      {
        "name": "AddChildToGrid",
        "signature": "UGridSlot* AddChildToGrid(UWidget* Content, int32 InRow = 0, int32 InColumn = 0)",
        "summary": "Inserts a child widget at the specified zero-based row and column and returns its UGridSlot.",
        "params": [
          [
            "Content",
            "Child UWidget to place in the grid."
          ],
          [
            "InRow",
            "Zero-based row index."
          ],
          [
            "InColumn",
            "Zero-based column index."
          ]
        ],
        "blueprint": "Add Child to Grid",
        "gotcha": "Always configure SetHorizontalAlignment, SetVerticalAlignment, and SetColumnSpan on the returned UGridSlot rather than on the child widget.",
        "snippetTitle": "Populate a 2-column keybinding table in UGridPanel",
        "snippet": "if (UGridSlot* LabelSlot = KeybindGrid->AddChildToGrid(ActionLabel, RowIndex, 0))\n{\n    LabelSlot->SetVerticalAlignment(VAlign_Center);\n    LabelSlot->SetPadding(FMargin(0.f, 4.f, 16.f, 4.f));\n}\nKeybindGrid->AddChildToGrid(KeyButton, RowIndex, 1);"
      },
      {
        "name": "SetColumnFill",
        "signature": "void SetColumnFill(int32 ColumnIndex, float Coefficient)",
        "summary": "Assigns a proportional stretch weight to a column so it expands to fill remaining horizontal space.",
        "params": [
          [
            "ColumnIndex",
            "Zero-based column index."
          ],
          [
            "Coefficient",
            "Relative fill weight (0.0 means auto-size to content)."
          ]
        ],
        "blueprint": "Set Column Fill",
        "gotcha": "Set Coefficient > 0 on the main description column so short labels stay compact while the main column stretches cleanly.",
        "snippetTitle": "Give column 0 two-thirds and column 1 one-third of a scoreboard width",
        "snippet": "ScoreboardGrid->SetColumnFill(0, 2.0f);\nScoreboardGrid->SetColumnFill(1, 1.0f);"
      },
      {
        "name": "SetRowFill",
        "signature": "void SetRowFill(int32 RowIndex, float Coefficient)",
        "summary": "Assigns a proportional vertical stretch weight to a specific grid row.",
        "params": [
          [
            "RowIndex",
            "Zero-based row index."
          ],
          [
            "Coefficient",
            "Relative vertical fill weight."
          ]
        ],
        "blueprint": "Set Row Fill",
        "gotcha": "Leave RowFill unset (0) for standard scrollable tables so rows size naturally to their text height.",
        "snippetTitle": "Stretch the middle content row of a full-screen layout grid",
        "snippet": "MainLayoutGrid->SetRowFill(1, 1.0f);"
      },
      {
        "name": "ClearChildren",
        "signature": "virtual void ClearChildren()",
        "summary": "Removes all child widgets from the grid panel.",
        "params": [],
        "blueprint": "Clear Children",
        "gotcha": "Call ClearChildren() before rebuilding a dynamic scoreboard grid so old rows do not overlap new ones.",
        "snippetTitle": "Rebuild a match scoreboard grid cleanly",
        "snippet": "ScoreboardGrid->ClearChildren();\nfor (int32 i = 0; i < Players.Num(); ++i)\n{\n    AddScoreboardRow(i, Players[i]);\n}"
      }
    ]
  },
  {
    "name": "UWidgetTree",
    "category": "Slate Core & UMG Layout Polish",
    "categoryId": "slate-core-widgets",
    "accent": "teal",
    "module": "UMG",
    "buildCs": "UMG",
    "include": "Blueprint/WidgetTree.h",
    "kind": "UObject class",
    "inherits": [
      "UObject"
    ],
    "children": [],
    "oneLiner": "Hierarchy owner inside every UUserWidget that creates, stores, searches, and traverses all child UMG widgets.",
    "overview": "Every UUserWidget owns a WidgetTree pointer that holds its RootWidget and creates runtime child widgets cleanly with the proper Outer chain. Whenever you spawn UMG widgets dynamically in C++ inside a UserWidget—or need to walk every child widget to apply a theme or collect buttons—UWidgetTree is the right API.",
    "whenToUse": "Use UWidgetTree::ConstructWidget() when building dynamic UI sub-widgets in C++, and ForEachWidget() when traversing a widget hierarchy.",
    "properties": [],
    "lifecycle": [
      {
        "name": "ConstructWidget<T>(...)",
        "desc": "Instantiates a new child UWidget owned by this WidgetTree."
      },
      {
        "name": "ForEachWidget(TFunctionRef<void(UWidget*)>)",
        "desc": "Walks every widget in the hierarchy depth-first."
      }
    ],
    "functions": [
      {
        "name": "ConstructWidget",
        "signature": "template <typename WidgetT> WidgetT* ConstructWidget(TSubclassOf<UWidget> WidgetClass = WidgetT::StaticClass(), FName WidgetName = NAME_None)",
        "summary": "Creates a new UWidget owned by this WidgetTree so it participates cleanly in UMG serialization and Garbage Collection.",
        "params": [
          [
            "WidgetClass",
            "Class of widget to instantiate."
          ],
          [
            "WidgetName",
            "Optional unique name for the widget."
          ]
        ],
        "blueprint": "Construct Object from Class (C++ preferred via WidgetTree)",
        "gotcha": "Inside a UUserWidget, use WidgetTree->ConstructWidget<UTextBlock>() for primitive UMG widgets (TextBlock, Image, Button) instead of CreateWidget(), which is meant for UUserWidget subclasses.",
        "snippetTitle": "Dynamically create a UTextBlock and add it to a VerticalBox",
        "snippet": "if (UTextBlock* Line = WidgetTree->ConstructWidget<UTextBlock>(UTextBlock::StaticClass()))\n{\n    Line->SetText(FText::FromString(CombatLogEntry));\n    CombatLogBox->AddChildToVerticalBox(Line);\n}"
      },
      {
        "name": "ForEachWidget",
        "signature": "void ForEachWidget(TFunctionRef<void(UWidget*)> Predicate) const",
        "summary": "Iterates over every widget in the UUserWidget's hierarchy.",
        "params": [
          [
            "Predicate",
            "Lambda invoked once for each UWidget in the tree."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "ForEachWidget visits direct children of this UUserWidget's tree—it does not recurse into nested UUserWidget sub-trees unless you invoke their WidgetTree too.",
        "snippetTitle": "Collect every UButton inside a menu widget for focus styling",
        "snippet": "TArray<UButton*> MenuButtons;\nWidgetTree->ForEachWidget([&MenuButtons](UWidget* Widget)\n{\n    if (UButton* Btn = Cast<UButton>(Widget))\n    {\n        MenuButtons.Add(Btn);\n    }\n});"
      },
      {
        "name": "FindWidget",
        "signature": "UWidget* FindWidget(const FName& Name) const",
        "summary": "Searches the widget tree for a child widget with the exact designer name.",
        "params": [
          [
            "Name",
            "FName assigned to the widget in the UMG Designer."
          ]
        ],
        "blueprint": "C++ only",
        "gotcha": "Prefer UPROPERTY(meta=(BindWidget)) for compile-time safety; use FindWidget() only for dynamic or optional designer slots.",
        "snippetTitle": "Look up an optional named icon widget at runtime",
        "snippet": "if (UImage* OptionalBadge = Cast<UImage>(WidgetTree->FindWidget(FName(TEXT(\"NewBadgeIcon\")))))\n{\n    OptionalBadge->SetVisibility(ESlateVisibility::Visible);\n}"
      },
      {
        "name": "RemoveWidget",
        "signature": "bool RemoveWidget(UWidget* Widget)",
        "summary": "Detaches a widget from its parent panel and removes it from the tree.",
        "params": [
          [
            "Widget",
            "Child widget to remove."
          ]
        ],
        "blueprint": "Remove from Parent (on child)",
        "gotcha": "If you are removing all children of a panel, calling Panel->ClearChildren() is cleaner and faster than removing one by one.",
        "snippetTitle": "Remove a dynamically constructed status chip from the widget tree",
        "snippet": "if (ActiveStatusChip)\n{\n    WidgetTree->RemoveWidget(ActiveStatusChip);\n    ActiveStatusChip = nullptr;\n}"
      }
    ]
  }
];
