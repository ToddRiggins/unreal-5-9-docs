// Wave 5 — UMG Layout, Lists & Input Widgets (8 classes)
export const UMG_WIDGETS_EXTRA = [
  {
    "name": "UHorizontalBox",
    "category": "UMG Layout, Lists & Input Widgets",
    "categoryId": "umg-widgets-extra",
    "accent": "teal",
    "module": "UMG",
    "buildCs": "UMG",
    "include": "Components/HorizontalBox.h",
    "kind": "UPanelWidget class",
    "inherits": [
      "UPanelWidget",
      "UWidget",
      "UVisual",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Horizontal row layout container that arranges child widgets side-by-side with configurable padding, alignment, and Auto/Fill sizing.",
    "overview": "UHorizontalBox lays out its child widgets sequentially from left to right (or right-to-left in RTL locales). Each child gets a UHorizontalBoxSlot controlling whether it wraps to its natural size (ESlateSizeRule::Automatic) or stretches to share remaining space (ESlateSizeRule::Fill), making it the go-to container for action bars, HUD stat rows, and button strips.",
    "whenToUse": "Use UHorizontalBox for HUD icon+text rows, hotbars, tab strips, and dialog button bars.",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "AddChildToHorizontalBox",
        "signature": "UHorizontalBoxSlot* AddChildToHorizontalBox(UWidget* Content)",
        "summary": "Appends a child widget to the right end of the horizontal row and returns its typed UHorizontalBoxSlot for padding/alignment setup.",
        "params": [
          [
            "Content",
            "Widget instance to add."
          ]
        ],
        "blueprint": "Add Child to Horizontal Box",
        "gotcha": "Always configure Slot->SetPadding(...) and Slot->SetSize(FSlateChildSize(ESlateSizeRule::Fill)) right after adding so dynamic buttons space out evenly.",
        "snippetTitle": "Populate a hotbar row dynamically with evenly spaced ability slots",
        "snippet": "HotbarBox->ClearChildren();\nfor (UAbilitySlotWidget* SlotWidget : AbilitySlots)\n{\n    if (UHorizontalBoxSlot* BoxSlot = HotbarBox->AddChildToHorizontalBox(SlotWidget))\n    {\n        BoxSlot->SetPadding(FMargin(4.f, 0.f));\n        BoxSlot->SetSize(FSlateChildSize(ESlateSizeRule::Fill));\n        BoxSlot->SetVerticalAlignment(VAlign_Center);\n    }\n}"
      },
      {
        "name": "ClearChildren",
        "signature": "virtual void ClearChildren()",
        "summary": "Removes all child widgets from the horizontal box.",
        "params": [],
        "blueprint": "Clear Children",
        "gotcha": "Avoid clearing and recreating dozens of widgets every frame—update existing child widgets or rebuild only when data changes.",
        "snippetTitle": "Reset a status-effect icon strip when buffs change",
        "snippet": "BuffIconsRow->ClearChildren();"
      },
      {
        "name": "GetChildrenCount",
        "signature": "int32 GetChildrenCount() const",
        "summary": "Returns the number of child widgets currently inside the horizontal box.",
        "params": [],
        "blueprint": "Get Children Count",
        "gotcha": "Check GetChildrenCount() before calling GetChildAt(Index) to avoid out-of-range nullptr results.",
        "snippetTitle": "Hide the buff bar completely when no buffs are active",
        "snippet": "BuffIconsRow->SetVisibility(BuffIconsRow->GetChildrenCount() > 0 ? ESlateVisibility::SelfHitTestInvisible : ESlateVisibility::Collapsed);"
      },
      {
        "name": "GetChildAt",
        "signature": "UWidget* GetChildAt(int32 Index) const",
        "summary": "Returns the child widget at the specified zero-based slot index.",
        "params": [
          [
            "Index",
            "Zero-based child index."
          ]
        ],
        "blueprint": "Get Child At",
        "gotcha": "Cast the returned UWidget* to your custom widget class before calling subclass methods.",
        "snippetTitle": "Highlight the active hotbar slot by index",
        "snippet": "if (UAbilitySlotWidget* Active = Cast<UAbilitySlotWidget>(HotbarBox->GetChildAt(SelectedIndex)))\n{\n    Active->SetHighlighted(true);\n}"
      }
    ]
  },
  {
    "name": "UOverlay",
    "category": "UMG Layout, Lists & Input Widgets",
    "categoryId": "umg-widgets-extra",
    "accent": "teal",
    "module": "UMG",
    "buildCs": "UMG",
    "include": "Components/Overlay.h",
    "kind": "UPanelWidget class",
    "inherits": [
      "UPanelWidget",
      "UWidget",
      "UVisual",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Z-stacked layout container that layers multiple child widgets directly on top of one another—essential for icon badges, cooldown sweeps, and framed cards.",
    "overview": "UOverlay stacks all of its children in the exact same rectangular space, drawing later children on top of earlier ones. Unlike UCanvasPanel (which uses manual pixel anchors), UOverlay sizes cleanly to its content and aligns each layer via UOverlaySlot—perfect for layering a rarity glow, item icon, cooldown radial sweep, and stack-count badge.",
    "whenToUse": "Use UOverlay whenever widgets need to overlap cleanly (item icons + stack numbers, portraits + frames, HUD modals over dimmed backdrops).",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "AddChildToOverlay",
        "signature": "UOverlaySlot* AddChildToOverlay(UWidget* Content)",
        "summary": "Layers a new widget on top of existing children and returns its UOverlaySlot for alignment and padding.",
        "params": [
          [
            "Content",
            "Widget to stack on top."
          ]
        ],
        "blueprint": "Add Child to Overlay",
        "gotcha": "Set HAlign_Fill and VAlign_Fill on background/glow layers, and HAlign_Right + VAlign_Bottom on corner badges like ammo or stack counts.",
        "snippetTitle": "Stack a notification badge onto the top-right corner of a button overlay",
        "snippet": "if (UOverlaySlot* BadgeSlot = IconOverlay->AddChildToOverlay(UnreadBadgeWidget))\n{\n    BadgeSlot->SetHorizontalAlignment(HAlign_Right);\n    BadgeSlot->SetVerticalAlignment(VAlign_Top);\n    BadgeSlot->SetPadding(FMargin(0.f, 4.f, 4.f, 0.f));\n}"
      },
      {
        "name": "RemoveChild",
        "signature": "bool RemoveChild(UWidget* Content)",
        "summary": "Removes a specific layered child widget from the overlay.",
        "params": [
          [
            "Content",
            "Child widget pointer to remove."
          ]
        ],
        "blueprint": "Remove Child",
        "gotcha": "Returns false if the widget is not a direct child of this overlay.",
        "snippetTitle": "Dismiss a temporary modal popup layered over the HUD",
        "snippet": "if (ActiveModal)\n{\n    RootOverlay->RemoveChild(ActiveModal);\n    ActiveModal = nullptr;\n}"
      },
      {
        "name": "ClearChildren",
        "signature": "virtual void ClearChildren()",
        "summary": "Removes every layered child from the overlay.",
        "params": [],
        "blueprint": "Clear Children",
        "gotcha": "Set decorative overlays to ESlateVisibility::SelfHitTestInvisible so they don't accidentally swallow mouse clicks meant for widgets underneath.",
        "snippetTitle": "Clear all stacked HUD toast banners",
        "snippet": "ToastOverlay->ClearChildren();"
      },
      {
        "name": "HasAnyChildren",
        "signature": "bool HasAnyChildren() const",
        "summary": "Returns true if at least one child widget is currently stacked inside the overlay.",
        "params": [],
        "blueprint": "Has Any Children",
        "gotcha": "Fast check to decide whether an input-blocking modal backdrop should stay visible.",
        "snippetTitle": "Toggle modal backdrop visibility based on active popups",
        "snippet": "ModalBackdrop->SetVisibility(ModalOverlay->HasAnyChildren() ? ESlateVisibility::Visible : ESlateVisibility::Collapsed);"
      }
    ]
  },
  {
    "name": "UImage",
    "category": "UMG Layout, Lists & Input Widgets",
    "categoryId": "umg-widgets-extra",
    "accent": "teal",
    "module": "UMG",
    "buildCs": "UMG",
    "include": "Components/Image.h",
    "kind": "UWidget class",
    "inherits": [
      "UWidget",
      "UVisual",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Core UMG visual widget for displaying textures, UI materials, animated cooldown shaders, reticles, and solid-color tints.",
    "overview": "UImage draws an FSlateBrush backed by a UTexture2D, UMaterialInterface (UI domain), or dynamic UMaterialInstanceDynamic. It is the workhorse of every Unreal HUD—powering item icons, radial cooldown meters, minimaps, crosshairs, and animated glitch/scanline overlays.",
    "whenToUse": "Use UImage for any icon, portrait, minimap render target, reticle, or shader-driven HUD graphic.",
    "properties": [
      {
        "name": "Brush",
        "type": "FSlateBrush",
        "desc": "Slate brush storing the texture/material resource, draw mode (Image/Box/Border), and image size."
      },
      {
        "name": "ColorAndOpacity",
        "type": "FLinearColor",
        "desc": "Tint and alpha multiplier applied to the rendered image."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "SetBrushFromTexture",
        "signature": "virtual void SetBrushFromTexture(UTexture2D* Texture, bool bMatchSize = false)",
        "summary": "Assigns a loaded UTexture2D to the image brush, optionally resizing the brush to match the texture's pixel dimensions.",
        "params": [
          [
            "Texture",
            "UTexture2D to display."
          ],
          [
            "bMatchSize",
            "If true, sets Brush.ImageSize to the texture's width/height."
          ]
        ],
        "blueprint": "Set Brush from Texture",
        "gotcha": "For large icon libraries, prefer SetBrushFromSoftTexture(TSoftObjectPtr<UTexture2D>) so icons stream asynchronously instead of hitching when opening an inventory.",
        "snippetTitle": "Display an equipped weapon's icon on the HUD",
        "snippet": "if (WeaponIconImage && WeaponData)\n{\n    WeaponIconImage->SetBrushFromSoftTexture(WeaponData->IconTexture, false);\n}"
      },
      {
        "name": "GetDynamicMaterial",
        "signature": "UMaterialInstanceDynamic* GetDynamicMaterial()",
        "summary": "Returns (or lazily creates) a UMaterialInstanceDynamic for the UI Material currently assigned to this UImage.",
        "params": [],
        "blueprint": "Get Dynamic Material",
        "gotcha": "Returns nullptr if the brush uses a plain UTexture2D instead of a Material! Make sure your Material's Material Domain is set to User Interface.",
        "snippetTitle": "Drive a radial cooldown shader parameter on a UImage",
        "snippet": "if (UMaterialInstanceDynamic* CooldownMID = CooldownOverlayImage->GetDynamicMaterial())\n{\n    CooldownMID->SetScalarParameterValue(FName(\"Percent\"), RemainingRatio);\n}"
      },
      {
        "name": "SetColorAndOpacity",
        "signature": "void SetColorAndOpacity(FLinearColor InColorAndOpacity)",
        "summary": "Updates the image's linear RGB tint and opacity without modifying its brush resource.",
        "params": [
          [
            "InColorAndOpacity",
            "New tint and alpha value."
          ]
        ],
        "blueprint": "Set Color and Opacity",
        "gotcha": "Updating ColorAndOpacity is super cheap—prefer it over swapping materials for simple hover/disabled/damage flashes.",
        "snippetTitle": "Dim an ability icon while it is on cooldown",
        "snippet": "AbilityIcon->SetColorAndOpacity(bOnCooldown ? FLinearColor(0.35f, 0.35f, 0.35f, 0.8f) : FLinearColor::White);"
      },
      {
        "name": "SetBrushFromMaterial",
        "signature": "virtual void SetBrushFromMaterial(UMaterialInterface* Material)",
        "summary": "Replaces the image's brush resource with a UI Material (such as a live RenderTarget material for a minimap or 3D portrait).",
        "params": [
          [
            "Material",
            "UI-domain material or dynamic material instance."
          ]
        ],
        "blueprint": "Set Brush from Material",
        "gotcha": "Remember to preserve desired ImageSize if the brush was previously empty.",
        "snippetTitle": "Bind a live minimap RenderTarget material to a HUD UImage",
        "snippet": "MinimapImage->SetBrushFromMaterial(MinimapDynamicMaterial);"
      }
    ]
  },
  {
    "name": "UScrollBox",
    "category": "UMG Layout, Lists & Input Widgets",
    "categoryId": "umg-widgets-extra",
    "accent": "teal",
    "module": "UMG",
    "buildCs": "UMG",
    "include": "Components/ScrollBox.h",
    "kind": "UPanelWidget class",
    "inherits": [
      "UPanelWidget",
      "UWidget",
      "UVisual",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Scrollable vertical or horizontal container with mouse-wheel, touch drag, and gamepad focus auto-scrolling for quests, chat logs, and settings lists.",
    "overview": "UScrollBox wraps an arbitrary list of child widgets inside a smooth scrollable viewport with optional scrollbars, inertial touch scrolling, and automatic scroll-into-view when navigating with a gamepad or keyboard.",
    "whenToUse": "Use UScrollBox for small-to-medium scrollable lists (under ~100 items) like settings menus, quest descriptions, chat histories, and crafting recipes; use UListView for virtualized lists with hundreds of rows.",
    "properties": [
      {
        "name": "Orientation",
        "type": "TEnumAsByte<EOrientation>",
        "desc": "Orient_Vertical or Orient_Horizontal scroll direction."
      },
      {
        "name": "ScrollBarVisibility",
        "type": "ESlateVisibility",
        "desc": "Controls whether the scrollbar is always visible, auto-hidden, or collapsed."
      },
      {
        "name": "bAnimateWheelScrolling",
        "type": "bool",
        "desc": "Enables smooth eased interpolation on mouse-wheel ticks."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "ScrollToEnd",
        "signature": "void ScrollToEnd()",
        "summary": "Scrolls immediately to the bottom (or right end) of the scroll box—ideal for chat logs and combat feeds.",
        "params": [],
        "blueprint": "Scroll to End",
        "gotcha": "If you just added a new child widget on the same frame, layout hasn't measured it yet—ScrollToEnd() handles deferred scroll cleanly in UE 5.",
        "snippetTitle": "Append a chat line and auto-scroll the chat log to the newest message",
        "snippet": "ChatScrollBox->AddChild(NewChatLineWidget);\nChatScrollBox->ScrollToEnd();"
      },
      {
        "name": "ScrollWidgetIntoView",
        "signature": "void ScrollWidgetIntoView(UWidget* WidgetToFind, bool AnimateScroll = true, EDescendantScrollDestination ScrollDestination = EDescendantScrollDestination::IntoView, float Padding = 0)",
        "summary": "Smoothly scrolls until a specific descendant widget is visible inside the viewport.",
        "params": [
          [
            "WidgetToFind",
            "Child or nested descendant widget to reveal."
          ],
          [
            "AnimateScroll",
            "True for smooth animation, false to snap."
          ],
          [
            "ScrollDestination",
            "IntoView, TopOrLeft, Center, or BottomOrRight."
          ],
          [
            "Padding",
            "Extra pixel margin around the revealed widget."
          ]
        ],
        "blueprint": "Scroll Widget Into View",
        "gotcha": "Essential for gamepad menus so the currently focused row stays centered as the player presses D-pad Up/Down.",
        "snippetTitle": "Center the newly selected quest row in a gamepad-driven ScrollBox",
        "snippet": "QuestScrollBox->ScrollWidgetIntoView(FocusedQuestRow, true, EDescendantScrollDestination::Center, 12.f);"
      },
      {
        "name": "SetScrollOffset",
        "signature": "void SetScrollOffset(float NewScrollOffset)",
        "summary": "Jumps directly to a pixel scroll offset from the top/start of the content.",
        "params": [
          [
            "NewScrollOffset",
            "Offset in Slate units (0.0 = top)."
          ]
        ],
        "blueprint": "Set Scroll Offset",
        "gotcha": "Call ScrollToStart() (equivalent to offset 0) when switching tabs so the new tab doesn't start scrolled halfway down.",
        "snippetTitle": "Reset scroll position to the top when changing shop categories",
        "snippet": "ShopItemsScrollBox->ScrollToStart();"
      },
      {
        "name": "GetScrollOffsetOfEnd",
        "signature": "float GetScrollOffsetOfEnd() const",
        "summary": "Returns the maximum scroll offset in Slate units, useful for checking whether the user is already near the bottom.",
        "params": [],
        "blueprint": "Get Scroll Offset of End",
        "gotcha": "Check GetScrollOffset() >= GetScrollOffsetOfEnd() - 24.f before auto-scrolling a chat box so you don't yank the scroll bar away while the player is reading older messages.",
        "snippetTitle": "Auto-scroll chat only if the player was already at the bottom",
        "snippet": "const bool bWasAtBottom = ChatScrollBox->GetScrollOffset() >= (ChatScrollBox->GetScrollOffsetOfEnd() - 24.f);\nChatScrollBox->AddChild(NewLine);\nif (bWasAtBottom)\n{\n    ChatScrollBox->ScrollToEnd();\n}"
      }
    ]
  },
  {
    "name": "UWidgetSwitcher",
    "category": "UMG Layout, Lists & Input Widgets",
    "categoryId": "umg-widgets-extra",
    "accent": "teal",
    "module": "UMG",
    "buildCs": "UMG",
    "include": "Components/WidgetSwitcher.h",
    "kind": "UPanelWidget class",
    "inherits": [
      "UPanelWidget",
      "UWidget",
      "UVisual",
      "UObject"
    ],
    "children": [
      "UCommonAnimatedSwitcher"
    ],
    "oneLiner": "Tabbed page container that keeps multiple sub-screens mounted and displays only one active child at a time.",
    "overview": "UWidgetSwitcher acts like a card deck or tab view: you add several panel widgets (Inventory, Map, Skills, Settings) as children and switch cleanly between them by index or widget pointer without destroying/recreating widgets or manually toggling visibility flags on every sibling.",
    "whenToUse": "Use UWidgetSwitcher for tabbed pause menus, multi-step character creators, settings pages, or state-driven HUD panels (Loading / Lobby / In-Game).",
    "properties": [
      {
        "name": "ActiveWidgetIndex",
        "type": "int32",
        "desc": "Zero-based index of the currently visible child page."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "SetActiveWidgetIndex",
        "signature": "virtual void SetActiveWidgetIndex(int32 Index)",
        "summary": "Switches immediately to the child widget at the specified zero-based index.",
        "params": [
          [
            "Index",
            "Index in [0, GetNumWidgets() - 1]."
          ]
        ],
        "blueprint": "Set Active Widget Index",
        "gotcha": "Prefer SetActiveWidget(TargetWidgetPtr) over hardcoded magic indices when tabs might be reordered in the UMG Designer!",
        "snippetTitle": "Switch pause-menu tabs when the player presses LB/RB",
        "snippet": "const int32 Count = MenuSwitcher->GetNumWidgets();\nconst int32 NextIdx = (MenuSwitcher->GetActiveWidgetIndex() + 1) % FMath::Max(1, Count);\nMenuSwitcher->SetActiveWidgetIndex(NextIdx);"
      },
      {
        "name": "SetActiveWidget",
        "signature": "virtual void SetActiveWidget(UWidget* Widget)",
        "summary": "Activates a specific child widget by pointer—safer and more readable than numeric indices.",
        "params": [
          [
            "Widget",
            "Direct child widget of this UWidgetSwitcher."
          ]
        ],
        "blueprint": "Set Active Widget",
        "gotcha": "If Widget is not a direct child of the switcher, the call does nothing.",
        "snippetTitle": "Open the Graphics Settings page directly by widget pointer",
        "snippet": "SettingsSwitcher->SetActiveWidget(GraphicsSettingsPanel);"
      },
      {
        "name": "GetActiveWidget",
        "signature": "UWidget* GetActiveWidget() const",
        "summary": "Returns the currently displayed child widget, or nullptr if the switcher has no children.",
        "params": [],
        "blueprint": "Get Active Widget",
        "gotcha": "Great for routing context-sensitive footer prompts or checking which menu screen is open.",
        "snippetTitle": "Check whether the Inventory tab is currently open",
        "snippet": "const bool bInInventory = (PauseMenuSwitcher->GetActiveWidget() == InventoryTabWidget);"
      },
      {
        "name": "GetNumWidgets",
        "signature": "int32 GetNumWidgets() const",
        "summary": "Returns the total number of pages registered in the switcher.",
        "params": [],
        "blueprint": "Get Num Widgets",
        "gotcha": "Always guard modulo/clamping math against GetNumWidgets() == 0.",
        "snippetTitle": "Clamp tab navigation safely across available menu pages",
        "snippet": "const int32 MaxIdx = FMath::Max(0, MenuSwitcher->GetNumWidgets() - 1);\nMenuSwitcher->SetActiveWidgetIndex(FMath::Clamp(RequestedIndex, 0, MaxIdx));"
      }
    ]
  },
  {
    "name": "USlider",
    "category": "UMG Layout, Lists & Input Widgets",
    "categoryId": "umg-widgets-extra",
    "accent": "teal",
    "module": "UMG",
    "buildCs": "UMG",
    "include": "Components/Slider.h",
    "kind": "UWidget class",
    "inherits": [
      "UWidget",
      "UVisual",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Draggable range slider widget for audio volume, mouse sensitivity, FOV, brightness, and character-creator morph sliders.",
    "overview": "USlider lets players drag a thumb handle (or step with a gamepad/keyboard via StepSize) between MinValue and MaxValue, broadcasting OnValueChanged continuously and OnMouseCaptureEnd / OnControllerCaptureEnd when the user releases the handle.",
    "whenToUse": "Use USlider for any continuous numeric setting in options menus, photo mode, or character customization screens.",
    "properties": [
      {
        "name": "Value",
        "type": "float",
        "desc": "Current slider value clamped between MinValue and MaxValue."
      },
      {
        "name": "MinValue",
        "type": "float",
        "desc": "Minimum numeric value (default 0.0)."
      },
      {
        "name": "MaxValue",
        "type": "float",
        "desc": "Maximum numeric value (default 1.0)."
      },
      {
        "name": "StepSize",
        "type": "float",
        "desc": "Increment applied when nudging the slider with a gamepad or arrow keys."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "SetValue",
        "signature": "void SetValue(float InValue)",
        "summary": "Sets the slider's current value programmatically (e.g., when loading saved GameUserSettings).",
        "params": [
          [
            "InValue",
            "Value clamped between MinValue and MaxValue."
          ]
        ],
        "blueprint": "Set Value",
        "gotcha": "SetValue() does NOT fire OnValueChanged—update any paired numeric text label manually after calling SetValue().",
        "snippetTitle": "Initialize a Master Volume slider from saved user settings",
        "snippet": "MasterVolumeSlider->SetMinValue(0.f);\nMasterVolumeSlider->SetMaxValue(1.f);\nMasterVolumeSlider->SetValue(SavedMasterVolume);\nMasterVolumeSlider->OnValueChanged.AddDynamic(this, &UAudioSettingsWidget::HandleMasterVolumeChanged);"
      },
      {
        "name": "GetValue",
        "signature": "float GetValue() const",
        "summary": "Returns the slider's current float value.",
        "params": [],
        "blueprint": "Get Value",
        "gotcha": "Persist heavy disk saves (like writing GameUserSettings.ini) in OnMouseCaptureEnd / OnControllerCaptureEnd rather than inside OnValueChanged which fires every frame while dragging!",
        "snippetTitle": "Read and save the final FOV value when the player releases the slider",
        "snippet": "void UVideoSettingsWidget::HandleFovCaptureEnd()\n{\n    UserSettings->SetFieldOfView(FovSlider->GetValue());\n    UserSettings->SaveSettings();\n}"
      },
      {
        "name": "SetMinValue",
        "signature": "void SetMinValue(float InValue)",
        "summary": "Sets the lower bound of the slider range at runtime.",
        "params": [
          [
            "InValue",
            "Minimum allowed float value."
          ]
        ],
        "blueprint": "Set Min Value",
        "gotcha": "Set both MinValue and MaxValue before calling SetValue() so your initial value isn't prematurely clamped to [0, 1].",
        "snippetTitle": "Configure a Field of View slider from 70° to 110°",
        "snippet": "FovSlider->SetMinValue(70.f);\nFovSlider->SetMaxValue(110.f);\nFovSlider->SetStepSize(1.f);\nFovSlider->SetValue(90.f);"
      },
      {
        "name": "SetLocked",
        "signature": "void SetLocked(bool InValue)",
        "summary": "Locks or unlocks user interaction on the slider thumb without collapsing the widget.",
        "params": [
          [
            "InValue",
            "True to prevent dragging."
          ]
        ],
        "blueprint": "Set Locked",
        "gotcha": "Useful when a parent toggle (like 'Auto Exposure') disables manual brightness/gamma sliders.",
        "snippetTitle": "Lock the manual gamma slider while HDR auto-calibration is active",
        "snippet": "GammaSlider->SetLocked(bUseAutoHDR);"
      }
    ]
  },
  {
    "name": "UWidgetComponent",
    "category": "UMG Layout, Lists & Input Widgets",
    "categoryId": "umg-widgets-extra",
    "accent": "teal",
    "module": "UMG",
    "buildCs": "UMG",
    "include": "Components/WidgetComponent.h",
    "kind": "UMeshComponent class",
    "inherits": [
      "UMeshComponent",
      "UPrimitiveComponent",
      "USceneComponent",
      "UActorComponent",
      "UObject"
    ],
    "children": [],
    "oneLiner": "3D scene component that renders any UUserWidget in world space (diegetic screens, VR terminals) or screen space (floating enemy health bars & interaction prompts).",
    "overview": "UWidgetComponent mounts a live UUserWidget onto an Actor in the 3D world. In EWidgetSpace::World mode, it renders the UI onto a 3D quad with lighting/depth (great for computer terminals, cockpit displays, and VR panels). In EWidgetSpace::Screen mode, it projects crisp, camera-facing 2D UI above an actor's head (floating health bars, nameplates, and loot prompts).",
    "whenToUse": "Use UWidgetComponent for floating enemy health bars, interact prompts, diegetic sci-fi screens, and VR/3D in-world UI.",
    "properties": [
      {
        "name": "Space",
        "type": "EWidgetSpace",
        "desc": "World (3D quad in the scene) or Screen (crisp 2D billboard projected over the actor)."
      },
      {
        "name": "WidgetClass",
        "type": "TSubclassOf<UUserWidget>",
        "desc": "UUserWidget subclass instantiated automatically when the component initializes."
      },
      {
        "name": "DrawSize",
        "type": "FIntPoint",
        "desc": "Render resolution in pixels for World-space widgets (e.g., 512x128)."
      }
    ],
    "lifecycle": [
      {
        "name": "InitWidget()",
        "desc": "Creates the UUserWidget instance if it hasn't been constructed yet."
      }
    ],
    "functions": [
      {
        "name": "GetUserWidgetObject",
        "signature": "UUserWidget* GetUserWidgetObject() const",
        "summary": "Returns the live UUserWidget instance owned by this component so you can bind health, ammo, or terminal text.",
        "params": [],
        "blueprint": "Get User Widget Object",
        "gotcha": "During BeginPlay(), call InitWidget() first if GetUserWidgetObject() returns nullptr, or configure it after Super::BeginPlay().",
        "snippetTitle": "Update a floating enemy health bar widget from C++",
        "snippet": "HealthBarComp->InitWidget();\nif (UEnemyHealthBarWidget* Bar = Cast<UEnemyHealthBarWidget>(HealthBarComp->GetUserWidgetObject()))\n{\n    Bar->SetHealthPercent(CurrentHealth / MaxHealth);\n}"
      },
      {
        "name": "SetWidgetSpace",
        "signature": "void SetWidgetSpace(EWidgetSpace NewSpace)",
        "summary": "Switches between EWidgetSpace::World (3D quad) and EWidgetSpace::Screen (camera-facing 2D overlay).",
        "params": [
          [
            "NewSpace",
            "EWidgetSpace::World or EWidgetSpace::Screen."
          ]
        ],
        "blueprint": "Set Widget Space",
        "gotcha": "Use EWidgetSpace::Screen for crisp floating nameplates/health bars so text never blurs or pixelates at distance, and set bDrawAtDesiredSize = true.",
        "snippetTitle": "Configure a floating nameplate component in an actor constructor",
        "snippet": "NameplateComp = CreateDefaultSubobject<UWidgetComponent>(TEXT(\"Nameplate\"));\nNameplateComp->SetupAttachment(RootComponent);\nNameplateComp->SetWidgetSpace(EWidgetSpace::Screen);\nNameplateComp->SetDrawAtDesiredSize(true);"
      },
      {
        "name": "SetDrawSize",
        "signature": "void SetDrawSize(FVector2D Size)",
        "summary": "Sets the pixel dimensions of the underlying render target for World-space UI panels.",
        "params": [
          [
            "Size",
            "Width and height in pixels."
          ]
        ],
        "blueprint": "Set Draw Size",
        "gotcha": "Keep World-space DrawSize tight (e.g., 512x256) and set RedrawTime > 0 (or bManuallyRedraw = true) on dozens of in-world screens to avoid heavy Slate redraw overhead!",
        "snippetTitle": "Size an in-world sci-fi computer terminal screen",
        "snippet": "TerminalScreenComp->SetWidgetSpace(EWidgetSpace::World);\nTerminalScreenComp->SetDrawSize(FVector2D(1024.f, 512.f));"
      },
      {
        "name": "RequestRedraw",
        "signature": "virtual void RequestRedraw()",
        "summary": "Marks a manually-redrawn World-space widget dirty so it updates its render target on the next frame.",
        "params": [],
        "blueprint": "Request Redraw",
        "gotcha": "Setting bManuallyRedraw = true and calling RequestRedraw() only when displayed text changes makes static in-world signage virtually free on GPU.",
        "snippetTitle": "Redraw a diegetic ammo counter only when ammo changes",
        "snippet": "AmmoCounterWidgetComp->bManuallyRedraw = true;\n// When weapon fires:\nAmmoWidget->SetAmmoCount(CurrentAmmo);\nAmmoCounterWidgetComp->RequestRedraw();"
      }
    ]
  },
  {
    "name": "UCommonInputSubsystem",
    "category": "UMG Layout, Lists & Input Widgets",
    "categoryId": "umg-widgets-extra",
    "accent": "teal",
    "module": "CommonInput",
    "buildCs": "CommonInput",
    "include": "CommonInputSubsystem.h",
    "kind": "ULocalPlayerSubsystem class",
    "inherits": [
      "ULocalPlayerSubsystem",
      "USubsystem",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Per-player subsystem that detects Mouse/Keyboard vs. Gamepad vs. Touch input in real time so UI button prompts and cursors swap seamlessly.",
    "overview": "UCommonInputSubsystem (part of the CommonUI plugin) monitors every local player's active input device (ECommonInputType: MouseAndKeyboard, Gamepad, Touch) and specific gamepad hardware (Xbox, DualSense, Switch). Whenever the player touches a controller stick or moves the mouse, it broadcasts OnInputMethodChangedNative so HUD icons, cursor visibility, and navigation prompts switch instantly.",
    "whenToUse": "Use UCommonInputSubsystem in any multi-platform or PC+Gamepad game to swap keycap/controller button prompts and manage cursor visibility automatically.",
    "properties": [],
    "lifecycle": [
      {
        "name": "OnInputMethodChangedNative",
        "desc": "Multicast delegate broadcast whenever the player switches between Mouse/Keyboard, Gamepad, or Touch."
      }
    ],
    "functions": [
      {
        "name": "Get",
        "signature": "static UCommonInputSubsystem* Get(const ULocalPlayer* LocalPlayer)",
        "summary": "Retrieves the UCommonInputSubsystem instance for a given LocalPlayer.",
        "params": [
          [
            "LocalPlayer",
            "Target ULocalPlayer (from PC->GetLocalPlayer())."
          ]
        ],
        "blueprint": "Get Common Input Subsystem",
        "gotcha": "Always null-check both LocalPlayer and the returned subsystem, especially during early initialization or on dedicated servers where no LocalPlayer exists.",
        "snippetTitle": "Check whether the local player is currently using a gamepad",
        "snippet": "if (UCommonInputSubsystem* InputSub = UCommonInputSubsystem::Get(GetOwningLocalPlayer()))\n{\n    const bool bUsingGamepad = (InputSub->GetCurrentInputType() == ECommonInputType::Gamepad);\n    SetAimAssistEnabled(bUsingGamepad);\n}"
      },
      {
        "name": "GetCurrentInputType",
        "signature": "ECommonInputType GetCurrentInputType() const",
        "summary": "Returns the player's currently active input type (MouseAndKeyboard, Gamepad, or Touch).",
        "params": [],
        "blueprint": "Get Current Input Type",
        "gotcha": "Combine this with OnInputMethodChangedNative instead of polling every frame in Tick.",
        "snippetTitle": "Listen for live Mouse/Keyboard <-> Gamepad switches in a HUD widget",
        "snippet": "if (UCommonInputSubsystem* InputSub = UCommonInputSubsystem::Get(GetOwningLocalPlayer()))\n{\n    InputSub->OnInputMethodChangedNative.AddUObject(this, &UMyHUDWidget::OnInputMethodChanged);\n    OnInputMethodChanged(InputSub->GetCurrentInputType());\n}"
      },
      {
        "name": "GetCurrentGamepadName",
        "signature": "const FName GetCurrentGamepadName() const",
        "summary": "Returns the detected gamepad platform name (e.g., Generic, XSX, PS5, Switch) for showing exact controller button glyphs.",
        "params": [],
        "blueprint": "Get Current Gamepad Name",
        "gotcha": "Matches the Platform names configured in your CommonInputBaseControllerData assets.",
        "snippetTitle": "Log which controller glyph set is currently active",
        "snippet": "const FName GamepadName = InputSub->GetCurrentGamepadName();\nUE_LOG(LogTemp, Log, TEXT(\"Active gamepad profile: %s\"), *GamepadName.ToString());"
      },
      {
        "name": "IsInputMethodActive",
        "signature": "bool IsInputMethodActive(ECommonInputType InputMethod) const",
        "summary": "Convenience check returning true if the specified ECommonInputType is currently active.",
        "params": [
          [
            "InputMethod",
            "Input type to test (MouseAndKeyboard, Gamepad, Touch)."
          ]
        ],
        "blueprint": "Is Input Method Active",
        "gotcha": "Clean way to toggle mouse-only hover hints or touch virtual joysticks.",
        "snippetTitle": "Show touch virtual controls only when Touch input is active",
        "snippet": "const bool bTouch = InputSub->IsInputMethodActive(ECommonInputType::Touch);\nTouchControlsOverlay->SetVisibility(bTouch ? ESlateVisibility::SelfHitTestInvisible : ESlateVisibility::Collapsed);"
      }
    ]
  }
];
