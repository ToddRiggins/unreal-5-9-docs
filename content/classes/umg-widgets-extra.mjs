// Wave 5+ — UMG Layout, Lists & Input Widgets (14 classes)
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
  },
  {
    "name": "UCanvasPanelSlot",
    "category": "UMG Layout, Lists & Input Widgets",
    "categoryId": "umg-widgets-extra",
    "accent": "teal",
    "module": "UMG",
    "buildCs": "UMG",
    "include": "Components/CanvasPanelSlot.h",
    "kind": "UPanelSlot class",
    "inherits": [
      "UPanelSlot",
      "UVisual",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Layout slot for any widget inside a UCanvasPanel—controls Anchors, Alignment, Position, Size, AutoSize, and ZOrder.",
    "overview": "In UMG, widgets do not store their own screen coordinates—their parent panel's Slot does. Whenever you place a widget inside a UCanvasPanel, Unreal creates a UCanvasPanelSlot that defines where the widget pins to the viewport (Anchors), which point on the widget sits at that pin (Alignment), its pixel offset (Position), dimensions (Size), and draw order (ZOrder).",
    "whenToUse": "Use UCanvasPanelSlot whenever you need to reposition, resize, re-anchor, or change the Z-order of a HUD element inside a UCanvasPanel at runtime.",
    "properties": [
      {
        "name": "LayoutData",
        "type": "FAnchorData",
        "desc": "Combined offsets, anchors, and alignment struct for the slot."
      },
      {
        "name": "bAutoSize",
        "type": "bool",
        "desc": "When true, the slot sizes itself automatically to the child widget's desired size."
      },
      {
        "name": "ZOrder",
        "type": "int32",
        "desc": "Higher values render on top of sibling widgets in the same UCanvasPanel."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "SetAnchors",
        "signature": "void SetAnchors(FAnchors InAnchors)",
        "summary": "Sets the minimum and maximum normalized anchor points (0..1) relative to the parent Canvas Panel.",
        "params": [
          [
            "InAnchors",
            "Normalized anchor range: FAnchors(0.5f, 0.5f) pins to center; FAnchors(1.f, 0.f) pins to top-right."
          ]
        ],
        "blueprint": "Set Anchors",
        "gotcha": "If Min and Max anchors differ (stretch anchor), Position/Size act as Left/Top/Right/Bottom margin offsets instead of X/Y/Width/Height.",
        "snippetTitle": "Pin a score card to the top-right corner of the screen",
        "snippet": "if (UCanvasPanelSlot* CardSlot = Cast<UCanvasPanelSlot>(ScoreCardBorder->Slot))\n{\n    CardSlot->SetAnchors(FAnchors(1.f, 0.f));\n    CardSlot->SetAlignment(FVector2D(1.f, 0.f));\n    CardSlot->SetPosition(FVector2D(-24.f, 24.f));\n    CardSlot->SetAutoSize(true);\n}"
      },
      {
        "name": "SetAlignment",
        "signature": "void SetAlignment(FVector2D InAlignment)",
        "summary": "Sets the pivot point on the widget (0,0 = top-left, 0.5,0.5 = center, 1,0 = top-right) that lines up with its Position.",
        "params": [
          [
            "InAlignment",
            "Normalized pivot vector on the child widget."
          ]
        ],
        "blueprint": "Set Alignment",
        "gotcha": "Centering a modal requires BOTH Anchors(0.5, 0.5) AND Alignment(0.5, 0.5)—forgetting Alignment shifts the modal down and to the right.",
        "snippetTitle": "Center a pause menu card perfectly in the viewport",
        "snippet": "if (UCanvasPanelSlot* ModalSlot = Cast<UCanvasPanelSlot>(PauseCard->Slot))\n{\n    ModalSlot->SetAnchors(FAnchors(0.5f, 0.5f));\n    ModalSlot->SetAlignment(FVector2D(0.5f, 0.5f));\n    ModalSlot->SetPosition(FVector2D::ZeroVector);\n}"
      },
      {
        "name": "SetPosition",
        "signature": "void SetPosition(FVector2D InPosition)",
        "summary": "Moves the widget's pixel offset relative to its anchor point.",
        "params": [
          [
            "InPosition",
            "X/Y offset in Slate units (DPI-scaled pixels)."
          ]
        ],
        "blueprint": "Set Position",
        "gotcha": "For frequent per-frame animations (like floating damage numbers), prefer SetRenderTranslation() on the widget instead of mutating Canvas Slot layout every tick.",
        "snippetTitle": "Slide a notification banner into place at the top center",
        "snippet": "if (UCanvasPanelSlot* BannerSlot = Cast<UCanvasPanelSlot>(BannerWidget->Slot))\n{\n    BannerSlot->SetPosition(FVector2D(0.f, 32.f));\n}"
      },
      {
        "name": "SetZOrder",
        "signature": "void SetZOrder(int32 InZOrder)",
        "summary": "Changes the draw layer order of this widget relative to sibling widgets in the same Canvas Panel.",
        "params": [
          [
            "InZOrder",
            "Integer draw priority; higher renders in front."
          ]
        ],
        "blueprint": "Set ZOrder",
        "gotcha": "ZOrder only compares siblings inside the same UCanvasPanel—it does not cross into other panels or separate viewport widgets.",
        "snippetTitle": "Bring a Game Over overlay above all HUD panels",
        "snippet": "if (UCanvasPanelSlot* OverlaySlot = Cast<UCanvasPanelSlot>(GameOverOverlay->Slot))\n{\n    OverlaySlot->SetZOrder(100);\n}"
      }
    ]
  },
  {
    "name": "UBorder",
    "category": "UMG Layout, Lists & Input Widgets",
    "categoryId": "umg-widgets-extra",
    "accent": "teal",
    "module": "UMG",
    "buildCs": "UMG",
    "include": "Components/Border.h",
    "kind": "UContentWidget class",
    "inherits": [
      "UContentWidget",
      "UPanelWidget",
      "UWidget",
      "UVisual",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Single-child styled container that draws a tinted background brush and inner padding around HUD cards, banners, and modal panels.",
    "overview": "UBorder wraps one child widget (often a UVerticalBox or UHorizontalBox) and paints a configurable FSlateBrush background behind it—solid color, rounded box, 9-slice frame, or texture—along with inner padding and content tinting. It is the workhorse building block for dark translucent HUD cards, full-screen dimmed modal backdrops, and highlighted selection frames.",
    "whenToUse": "Use UBorder whenever you need a styled card background, inner padding around a box layout, or a full-screen translucent backdrop behind a pause or game-over menu.",
    "properties": [
      {
        "name": "BrushColor",
        "type": "FLinearColor",
        "desc": "Tint color multiplied onto the background brush."
      },
      {
        "name": "Padding",
        "type": "FMargin",
        "desc": "Inner spacing between the border edge and its child widget."
      },
      {
        "name": "ContentColorAndOpacity",
        "type": "FLinearColor",
        "desc": "Color and alpha multiplier applied to the child widget inside the border."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "SetBrushColor",
        "signature": "void SetBrushColor(FLinearColor InBrushColor)",
        "summary": "Updates the background tint color of the border at runtime.",
        "params": [
          [
            "InBrushColor",
            "Linear RGBA color for the background brush."
          ]
        ],
        "blueprint": "Set Brush Color",
        "gotcha": "SetBrushColor multiplies against the Background brush's own tint—if the brush image is black or alpha 0, changing BrushColor won't make it visible.",
        "snippetTitle": "Flash the score card border gold when the player clears a Tetris (4 lines)",
        "snippet": "ScoreCardBorder->SetBrushColor(bIsTetrisClear\n    ? FLinearColor(0.95f, 0.72f, 0.12f, 0.92f)\n    : FLinearColor(0.06f, 0.08f, 0.14f, 0.85f));"
      },
      {
        "name": "SetPadding",
        "signature": "void SetPadding(FMargin InPadding)",
        "summary": "Sets the inner margin between the border's background edges and its child widget.",
        "params": [
          [
            "InPadding",
            "FMargin(Uniform), FMargin(Horiz, Vert), or FMargin(Left, Top, Right, Bottom)."
          ]
        ],
        "blueprint": "Set Padding",
        "gotcha": "Padding lives on the UBorder itself, whereas outer spacing from siblings lives on the UBorder's parent Slot.",
        "snippetTitle": "Apply clean 20px horizontal and 16px vertical card padding",
        "snippet": "HudCardBorder->SetPadding(FMargin(20.f, 16.f));"
      },
      {
        "name": "SetContentColorAndOpacity",
        "signature": "void SetContentColorAndOpacity(FLinearColor InContentColorAndOpacity)",
        "summary": "Tints or fades the child content inside the border without altering the border background itself.",
        "params": [
          [
            "InContentColorAndOpacity",
            "Linear RGBA multiplier applied to child widgets."
          ]
        ],
        "blueprint": "Set Content Color and Opacity",
        "gotcha": "To fade both the border and its children together, call SetRenderOpacity() on the UBorder instead.",
        "snippetTitle": "Dim HUD text slightly while the game is paused",
        "snippet": "HudCardBorder->SetContentColorAndOpacity(bPaused\n    ? FLinearColor(1.f, 1.f, 1.f, 0.45f)\n    : FLinearColor::White);"
      },
      {
        "name": "SetBrushFromTexture",
        "signature": "void SetBrushFromTexture(UTexture2D* Texture)",
        "summary": "Assigns a Texture2D as the border's background image at runtime.",
        "params": [
          [
            "Texture",
            "Texture asset to render behind the child widget."
          ]
        ],
        "blueprint": "Set Brush from Texture",
        "gotcha": "For rounded corners without stretching artifacts, configure a Rounded Box or 9-slice Box draw-as mode in the FSlateBrush.",
        "snippetTitle": "Swap a framed panel's background texture based on game mode",
        "snippet": "if (ModeFrameTexture)\n{\n    PanelBorder->SetBrushFromTexture(ModeFrameTexture);\n}"
      }
    ]
  },
  {
    "name": "USizeBox",
    "category": "UMG Layout, Lists & Input Widgets",
    "categoryId": "umg-widgets-extra",
    "accent": "teal",
    "module": "UMG",
    "buildCs": "UMG",
    "include": "Components/SizeBox.h",
    "kind": "UContentWidget class",
    "inherits": [
      "UContentWidget",
      "UPanelWidget",
      "UWidget",
      "UVisual",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Single-child layout wrapper that enforces exact, minimum, or maximum width and height on its child widget.",
    "overview": "Because UMG boxes (`UVerticalBox`, `UHorizontalBox`) normally size children to fit their text or stretch to fill leftover space, `USizeBox` is how you lock down exact dimensions—like a 140×140 Next Piece preview square, a uniform 240×48 menu button, or a minimum-width score column that never jitters when numbers grow from 90 to 10,000.",
    "whenToUse": "Wrap any widget in a USizeBox when you need a fixed pixel width/height, a minimum size to prevent layout jitter, or a maximum width cap.",
    "properties": [
      {
        "name": "WidthOverride",
        "type": "float",
        "desc": "Exact desired width in Slate units when bOverride_WidthOverride is enabled."
      },
      {
        "name": "HeightOverride",
        "type": "float",
        "desc": "Exact desired height in Slate units when bOverride_HeightOverride is enabled."
      },
      {
        "name": "MinDesiredWidth",
        "type": "float",
        "desc": "Lower bound on width so short labels never collapse a column."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "SetWidthOverride",
        "signature": "void SetWidthOverride(float InWidthOverride)",
        "summary": "Enables and sets an exact desired width for the Size Box and its child.",
        "params": [
          [
            "InWidthOverride",
            "Width in Slate units (DPI-scaled pixels)."
          ]
        ],
        "blueprint": "Set Width Override",
        "gotcha": "If the parent panel's slot is set to Fill or Stretch alignment, the parent may still expand the Size Box beyond WidthOverride—use Auto sizing and Left/Center/Right alignment to honor exact dimensions.",
        "snippetTitle": "Lock a Next Piece preview container to a crisp 144×144 square",
        "snippet": "PreviewSizeBox->SetWidthOverride(144.f);\nPreviewSizeBox->SetHeightOverride(144.f);"
      },
      {
        "name": "SetHeightOverride",
        "signature": "void SetHeightOverride(float InHeightOverride)",
        "summary": "Enables and sets an exact desired height for the Size Box and its child.",
        "params": [
          [
            "InHeightOverride",
            "Height in Slate units."
          ]
        ],
        "blueprint": "Set Height Override",
        "gotcha": "Combine with VAlign_Center on a child UTextBlock inside a UButton to get uniform, clean 48px-tall menu buttons.",
        "snippetTitle": "Enforce uniform 48px height on a menu button wrapper",
        "snippet": "PlayButtonSizeBox->SetHeightOverride(48.f);"
      },
      {
        "name": "SetMinDesiredWidth",
        "signature": "void SetMinDesiredWidth(float InMinDesiredWidth)",
        "summary": "Sets a minimum width floor so dynamic text (like scores or timers) never causes sibling UI to shift.",
        "params": [
          [
            "InMinDesiredWidth",
            "Minimum width in Slate units."
          ]
        ],
        "blueprint": "Set Min Desired Width",
        "gotcha": "Great for score readouts: the card starts wide enough for 6-digit scores and only expands if the number exceeds the floor.",
        "snippetTitle": "Prevent the HUD card from resizing as the score climbs",
        "snippet": "ScorePanelSizeBox->SetMinDesiredWidth(220.f);"
      },
      {
        "name": "ClearWidthOverride",
        "signature": "void ClearWidthOverride()",
        "summary": "Removes the forced width override so the child returns to its natural desired width.",
        "params": [],
        "blueprint": "Clear Width Override",
        "gotcha": "Calling ClearWidthOverride() resets bOverride_WidthOverride to false rather than setting width to 0.",
        "snippetTitle": "Let a localized button expand naturally for longer language strings",
        "snippet": "ConfirmButtonSizeBox->ClearWidthOverride();"
      }
    ]
  },
  {
    "name": "USpacer",
    "category": "UMG Layout, Lists & Input Widgets",
    "categoryId": "umg-widgets-extra",
    "accent": "teal",
    "module": "UMG",
    "buildCs": "UMG",
    "include": "Components/Spacer.h",
    "kind": "UWidget class",
    "inherits": [
      "UWidget",
      "UVisual",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Ultra-lightweight invisible widget that inserts fixed or flexible empty space between siblings in box layouts.",
    "overview": "USpacer renders nothing and takes zero draw calls—its sole job is occupying layout space inside a `UVerticalBox` or `UHorizontalBox`. Give it a fixed `Size` (like `0 × 16`) for clean vertical breathing room between HUD sections, or set its slot size rule to `Fill` to push a right-aligned value all the way to the opposite edge of a row (just like CSS flexbox `justify-content: space-between`).",
    "whenToUse": "Use USpacer inside UVerticalBox and UHorizontalBox layouts to create clean gaps or push left/right labels to opposite edges without nesting extra Canvas Panels.",
    "properties": [
      {
        "name": "Size",
        "type": "FVector2D",
        "desc": "Fixed X/Y space reserved by the spacer when its parent slot uses Auto sizing."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "SetSize",
        "signature": "void SetSize(FVector2D InSize)",
        "summary": "Sets the fixed width and height of the invisible spacer in Slate units.",
        "params": [
          [
            "InSize",
            "Desired X/Y dimensions of the empty gap."
          ]
        ],
        "blueprint": "Set Size",
        "gotcha": "In a UVerticalBox, only the Y value matters for Auto spacing; in a UHorizontalBox, only X matters—unless you set the slot to Fill, which ignores Size and eats remaining space.",
        "snippetTitle": "Add a 20px vertical gap between the score readout and Next Piece preview",
        "snippet": "SectionSpacer->SetSize(FVector2D(0.f, 20.f));"
      },
      {
        "name": "SetVisibility",
        "signature": "virtual void SetVisibility(ESlateVisibility InVisibility)",
        "summary": "Shows or collapses the spacer; Collapsed removes its reserved space completely.",
        "params": [
          [
            "InVisibility",
            "Collapsed removes the gap; Hidden keeps the gap; SelfHitTestInvisible is normal."
          ]
        ],
        "blueprint": "Set Visibility",
        "gotcha": "Always keep Spacers set to HitTestInvisible or SelfHitTestInvisible (never Visible) so they never accidentally block mouse clicks.",
        "snippetTitle": "Collapse a spacer when the optional bonus panel below it is hidden",
        "snippet": "BonusSpacer->SetVisibility(bShowBonus ? ESlateVisibility::HitTestInvisible : ESlateVisibility::Collapsed);"
      },
      {
        "name": "GetDesiredSize",
        "signature": "FVector2D GetDesiredSize() const",
        "summary": "Returns the computed layout size of the spacer after the current Slate layout pass.",
        "params": [],
        "blueprint": "Get Desired Size",
        "gotcha": "Desired size is only valid after Slate has run at least one layout pre-pass (not immediately inside NativeConstruct).",
        "snippetTitle": "Inspect the spacer's current reserved gap in Slate units",
        "snippet": "const FVector2D CurrentGap = SectionSpacer->GetDesiredSize();"
      }
    ]
  },
  {
    "name": "UUniformGridPanel",
    "category": "UMG Layout, Lists & Input Widgets",
    "categoryId": "umg-widgets-extra",
    "accent": "teal",
    "module": "UMG",
    "buildCs": "UMG",
    "include": "Components/UniformGridPanel.h",
    "kind": "UPanelWidget class",
    "inherits": [
      "UPanelWidget",
      "UWidget",
      "UVisual",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Grid layout container where every row and column automatically shares the exact same cell size—ideal for Tetris previews, inventories, and tile boards.",
    "overview": "Unlike `UGridPanel` (where each row and column can have a different size), `UUniformGridPanel` guarantees that every cell has identical width and height, with uniform padding between cells. It is the cleanest, fastest way to build a 4×4 Tetris Next Piece preview grid, a backpack inventory matrix, or a level-select tile screen in UMG.",
    "whenToUse": "Use UUniformGridPanel whenever every cell in your grid should be identically sized—such as a 4×4 Tetromino preview, an inventory grid, or a character-select roster.",
    "properties": [
      {
        "name": "SlotPadding",
        "type": "FMargin",
        "desc": "Uniform margin applied around every cell in the grid."
      },
      {
        "name": "MinDesiredSlotWidth",
        "type": "float",
        "desc": "Minimum width for every column cell."
      },
      {
        "name": "MinDesiredSlotHeight",
        "type": "float",
        "desc": "Minimum height for every row cell."
      }
    ],
    "lifecycle": [],
    "functions": [
      {
        "name": "AddChildToUniformGrid",
        "signature": "UUniformGridSlot* AddChildToUniformGrid(UWidget* Content, int32 InRow = 0, int32 InColumn = 0)",
        "summary": "Places a child widget at the specified zero-based (Row, Column) coordinate and returns its UUniformGridSlot.",
        "params": [
          [
            "Content",
            "Child widget to place in the cell."
          ],
          [
            "InRow",
            "Zero-based row index (top to bottom)."
          ],
          [
            "InColumn",
            "Zero-based column index (left to right)."
          ]
        ],
        "blueprint": "Add Child to Uniform Grid",
        "gotcha": "Set both HorizontalAlignment(HAlign_Fill) and VerticalAlignment(VAlign_Fill) on the returned slot so UImage cells fill their square completely.",
        "snippetTitle": "Build a 4×4 Next Piece preview grid of UImage tiles in NativeConstruct",
        "snippet": "NextPieceGrid->ClearChildren();\nPreviewCells.Reset();\nfor (int32 Row = 0; Row < 4; ++Row)\n{\n    for (int32 Col = 0; Col < 4; ++Col)\n    {\n        UImage* Cell = WidgetTree->ConstructWidget<UImage>(UImage::StaticClass());\n        if (UUniformGridSlot* GridSlot = NextPieceGrid->AddChildToUniformGrid(Cell, Row, Col))\n        {\n            GridSlot->SetHorizontalAlignment(HAlign_Fill);\n            GridSlot->SetVerticalAlignment(VAlign_Fill);\n        }\n        PreviewCells.Add(Cell);\n    }\n}"
      },
      {
        "name": "SetSlotPadding",
        "signature": "void SetSlotPadding(FMargin InSlotPadding)",
        "summary": "Sets the uniform gap margin applied around every cell in the grid.",
        "params": [
          [
            "InSlotPadding",
            "Margin in Slate units between adjacent grid cells."
          ]
        ],
        "blueprint": "Set Slot Padding",
        "gotcha": "A 2px SlotPadding creates crisp 4px gutters between adjacent colored tiles without needing per-cell borders.",
        "snippetTitle": "Add crisp 2px gutters between Tetris preview tiles",
        "snippet": "NextPieceGrid->SetSlotPadding(FMargin(2.f));"
      },
      {
        "name": "SetMinDesiredSlotWidth",
        "signature": "void SetMinDesiredSlotWidth(float InMinDesiredSlotWidth)",
        "summary": "Sets the minimum pixel width enforced on every column in the uniform grid.",
        "params": [
          [
            "InMinDesiredSlotWidth",
            "Minimum cell width in Slate units."
          ]
        ],
        "blueprint": "Set Min Desired Slot Width",
        "gotcha": "Set both MinDesiredSlotWidth and MinDesiredSlotHeight to the same value (e.g. 28.f) to keep preview tiles perfectly square.",
        "snippetTitle": "Keep every Next Piece preview cell at least 28×28 Slate units",
        "snippet": "NextPieceGrid->SetMinDesiredSlotWidth(28.f);\nNextPieceGrid->SetMinDesiredSlotHeight(28.f);"
      },
      {
        "name": "SetMinDesiredSlotHeight",
        "signature": "void SetMinDesiredSlotHeight(float InMinDesiredSlotHeight)",
        "summary": "Sets the minimum pixel height enforced on every row in the uniform grid.",
        "params": [
          [
            "InMinDesiredSlotHeight",
            "Minimum cell height in Slate units."
          ]
        ],
        "blueprint": "Set Min Desired Slot Height",
        "gotcha": "Always pair with SetMinDesiredSlotWidth when displaying square icons or puzzle blocks.",
        "snippetTitle": "Resize inventory grid cells for compact vs. large UI scale",
        "snippet": "InventoryGrid->SetMinDesiredSlotHeight(bCompactMode ? 48.f : 64.f);"
      }
    ]
  },
  {
    "name": "UWidgetBlueprintLibrary",
    "category": "UMG Layout, Lists & Input Widgets",
    "categoryId": "umg-widgets-extra",
    "accent": "teal",
    "module": "UMG",
    "buildCs": "UMG",
    "include": "Blueprint/WidgetBlueprintLibrary.h",
    "kind": "UBlueprintFunctionLibrary class",
    "inherits": [
      "UBlueprintFunctionLibrary",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Static UMG utility library for switching UI/Game input modes, querying active viewport widgets, and restoring keyboard focus.",
    "overview": "UWidgetBlueprintLibrary exposes static helper functions shared by both Blueprints and C++ for common UMG plumbing—especially switching cleanly between `UI Only`, `Game Only`, and `Game And UI` input modes, locating active `UUserWidget` instances by class, and resetting focus back to the game viewport so keyboard controls never get stuck on a clicked button.",
    "whenToUse": "Use UWidgetBlueprintLibrary whenever you open/close menus, switch between mouse-driven UI and gameplay controls, or need to find existing viewport widgets cleanly.",
    "properties": [],
    "lifecycle": [],
    "functions": [
      {
        "name": "SetInputMode_UIOnlyEx",
        "signature": "static void SetInputMode_UIOnlyEx(APlayerController* PlayerController, UWidget* InWidgetToFocus = nullptr, EMouseLockMode InMouseLockMode = EMouseLockMode::DoNotLock, bool bFlushInput = false)",
        "summary": "Routes all keyboard and mouse input exclusively to UMG UI widgets (ideal for Title, Pause, and Game Over menus).",
        "params": [
          [
            "PlayerController",
            "Target local player controller."
          ],
          [
            "InWidgetToFocus",
            "Optional widget (such as a Play/Resume button) to receive immediate focus."
          ],
          [
            "InMouseLockMode",
            "Mouse viewport lock behavior."
          ],
          [
            "bFlushInput",
            "If true, clears any held gameplay keys so movement doesn't stick."
          ]
        ],
        "blueprint": "Set Input Mode UI Only",
        "gotcha": "Remember to also call PlayerController->SetShowMouseCursor(true) so the player can see their cursor, and note that Enhanced Input actions won't fire in pure UIOnly mode (override NativeOnKeyDown on your menu widget if you want Esc to unpause).",
        "snippetTitle": "Switch to mouse-driven UI mode when opening the Pause or Game Over menu",
        "snippet": "UWidgetBlueprintLibrary::SetInputMode_UIOnlyEx(this, MenuWidget->GetPrimaryButton(), EMouseLockMode::DoNotLock, true);\nSetShowMouseCursor(true);"
      },
      {
        "name": "SetInputMode_GameOnly",
        "signature": "static void SetInputMode_GameOnly(APlayerController* PlayerController, bool bFlushInput = false)",
        "summary": "Returns full keyboard and mouse control to gameplay and clears UI widget focus.",
        "params": [
          [
            "PlayerController",
            "Target local player controller."
          ],
          [
            "bFlushInput",
            "If true, flushes buffered keys during the transition."
          ]
        ],
        "blueprint": "Set Input Mode Game Only",
        "gotcha": "Always pair with SetShowMouseCursor(false) and SetFocusToGameViewport() if a button was just clicked so arrow keys/WASD work immediately without requiring an extra viewport click!",
        "snippetTitle": "Return crisp keyboard control to Tetris gameplay when Play or Resume is clicked",
        "snippet": "UWidgetBlueprintLibrary::SetInputMode_GameOnly(this, true);\nUWidgetBlueprintLibrary::SetFocusToGameViewport();\nSetShowMouseCursor(false);"
      },
      {
        "name": "SetInputMode_GameAndUIEx",
        "signature": "static void SetInputMode_GameAndUIEx(APlayerController* PlayerController, UWidget* InWidgetToFocus = nullptr, EMouseLockMode InMouseLockMode = EMouseLockMode::DoNotLock, bool bHideCursorDuringCapture = true, bool bFlushInput = false)",
        "summary": "Allows both gameplay input (such as Enhanced Input Pause/Move keys) and clickable UMG buttons to work simultaneously.",
        "params": [
          [
            "PlayerController",
            "Target local player controller."
          ],
          [
            "InWidgetToFocus",
            "Optional widget to focus initially."
          ],
          [
            "InMouseLockMode",
            "Mouse viewport lock behavior."
          ],
          [
            "bHideCursorDuringCapture",
            "Whether dragging hides the cursor."
          ],
          [
            "bFlushInput",
            "Whether to clear held keys."
          ]
        ],
        "blueprint": "Set Input Mode Game And UI",
        "gotcha": "Ideal for pause overlays where you want BOTH clicking Resume with the mouse AND pressing Esc/P via Enhanced Input to unpause!",
        "snippetTitle": "Keep Esc/P pause toggle working while the pause menu buttons are clickable",
        "snippet": "UWidgetBlueprintLibrary::SetInputMode_GameAndUIEx(this, MenuWidget, EMouseLockMode::DoNotLock, false);\nSetShowMouseCursor(true);"
      },
      {
        "name": "GetAllWidgetsOfClass",
        "signature": "static void GetAllWidgetsOfClass(UObject* WorldContextObject, TArray<UUserWidget*>& FoundWidgets, TSubclassOf<UUserWidget> WidgetClass, bool TopLevelOnly = true)",
        "summary": "Finds all active UUserWidget instances of a given class in the current world.",
        "params": [
          [
            "WorldContextObject",
            "Any UObject in the world (such as this)."
          ],
          [
            "FoundWidgets",
            "Output array populated with matching widgets."
          ],
          [
            "WidgetClass",
            "Widget class to search for."
          ],
          [
            "TopLevelOnly",
            "True to search only viewport-root widgets (faster)."
          ]
        ],
        "blueprint": "Get All Widgets Of Class",
        "gotcha": "Don't call this every Tick—cache your widget pointers on your PlayerController or HUD instead, and use GetAllWidgetsOfClass only for debugging or one-off cleanup.",
        "snippetTitle": "Remove any stale pause menus before restarting a match",
        "snippet": "TArray<UUserWidget*> Menus;\nUWidgetBlueprintLibrary::GetAllWidgetsOfClass(this, Menus, UTetrisMenuWidget::StaticClass(), true);\nfor (UUserWidget* Menu : Menus)\n{\n    Menu->RemoveFromParent();\n}"
      }
    ]
  }
];
