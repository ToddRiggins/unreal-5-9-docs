// Wave 3 — CommonUI, Slate & Widgets (6 classes)
export const COMMONUI_SLATE = [
  {
    "name": "UCommonActivatableWidget",
    "category": "CommonUI, Slate & Widgets",
    "categoryId": "commonui-slate",
    "accent": "teal",
    "module": "CommonUI",
    "buildCs": "CommonUI",
    "include": "CommonActivatableWidget.h",
    "kind": "UUserWidget subclass",
    "inherits": [
      "UCommonUserWidget",
      "UUserWidget",
      "UWidget",
      "UVisual",
      "UObject"
    ],
    "children": [],
    "oneLiner": "The cornerstone screen/modal widget in CommonUI — handles gamepad/mouse focus restoration, Back-button dismissal, input mode routing, and widget stack layering automatically.",
    "overview": "UCommonActivatableWidget replaces hand-rolled menu visibility toggles with a clean Activated/Deactivated lifecycle. Push it onto a UCommonActivatableWidgetStack (Pause Menu -> Settings -> Confirm Dialog) and CommonUI automatically focuses the right button for gamepad users, routes input to the top screen, and restores focus when popped. Add \"CommonUI\" to Build.cs.",
    "whenToUse": "Use UCommonActivatableWidget for every full-screen menu, modal dialog, inventory tab, or pause overlay in cross-platform (PC + Console/Gamepad) games.",
    "properties": [
      {
        "name": "bIsBackHandler",
        "type": "bool",
        "desc": "When true, pressing Escape / Circle / B automatically invokes NativeOnHandleBackAction() to close this screen."
      },
      {
        "name": "bAutoRestoreFocus",
        "type": "bool",
        "desc": "Remembers and restores the last focused child widget when returning to this screen."
      }
    ],
    "lifecycle": [
      {
        "name": "NativeOnActivated() / NativeOnDeactivated()",
        "desc": "C++ hooks fired when the screen becomes the active top layer or is pushed down/closed."
      },
      {
        "name": "NativeGetDesiredFocusTarget()",
        "desc": "Override to return the default button that should receive gamepad focus when this menu opens."
      }
    ],
    "functions": [
      {
        "name": "ActivateWidget",
        "signature": "void ActivateWidget()",
        "summary": "Activates this screen widget, applying its desired input config, focusing its target widget, and firing NativeOnActivated().",
        "params": [],
        "blueprint": "Activate Widget",
        "gotcha": "When pushing onto a UCommonActivatableWidgetStack via AddWidget(), the stack calls ActivateWidget() automatically.",
        "snippetTitle": "Push and activate a Pause Menu onto a CommonUI widget stack",
        "snippet": "UCommonActivatableWidget* PauseScreen = MenuStack->AddWidget(PauseMenuClass);"
      },
      {
        "name": "DeactivateWidget",
        "signature": "void DeactivateWidget()",
        "summary": "Deactivates this screen, returning focus and input routing cleanly to the underlying screen on the stack (or back to gameplay).",
        "params": [],
        "blueprint": "Deactivate Widget",
        "gotcha": "Never call RemoveFromParent() directly on a stacked CommonActivatableWidget — call DeactivateWidget() so the stack restores focus to the previous screen!",
        "snippetTitle": "Close the current settings dialog cleanly when Resume is clicked",
        "snippet": "DeactivateWidget();"
      },
      {
        "name": "NativeGetDesiredFocusTarget",
        "signature": "virtual UWidget* NativeGetDesiredFocusTarget() const override",
        "summary": "Override this to return the default child button (such as ResumeButton) that CommonUI focuses when the screen activates.",
        "params": [],
        "blueprint": "BP_GetDesiredFocusTarget",
        "gotcha": "Returning nullptr causes gamepad navigation to feel \"stuck\" when a menu opens — always return your primary button!",
        "snippetTitle": "Return the default gamepad focus button for a Pause Menu",
        "snippet": "UWidget* UMyPauseMenuWidget::NativeGetDesiredFocusTarget() const\n{\n    return ResumeButton ? ResumeButton : Super::NativeGetDesiredFocusTarget();\n}"
      },
      {
        "name": "GetDesiredInputConfig",
        "signature": "virtual TOptional<FUIInputConfig> GetDesiredInputConfig() const override",
        "summary": "Override to specify whether this screen wants Menu-only input, Game-and-Menu input, or Game-only input (plus mouse capture behavior).",
        "params": [],
        "blueprint": "Get Desired Input Config",
        "gotcha": "This eliminates manual SetInputMode(FInputModeUIOnly) calls — CommonUI switches input modes automatically as screens push and pop.",
        "snippetTitle": "Configure a modal menu to use UI-only input with a visible cursor",
        "snippet": "TOptional<FUIInputConfig> UMyPauseMenuWidget::GetDesiredInputConfig() const\n{\n    return FUIInputConfig(ECommonInputMode::Menu, EMouseCaptureMode::NoCapture);\n}"
      }
    ]
  },
  {
    "name": "UCommonButtonBase",
    "category": "CommonUI, Slate & Widgets",
    "categoryId": "commonui-slate",
    "accent": "teal",
    "module": "CommonUI",
    "buildCs": "CommonUI",
    "include": "CommonButtonBase.h",
    "kind": "UCommonUserWidget subclass",
    "inherits": [
      "UCommonUserWidget",
      "UUserWidget",
      "UWidget",
      "UVisual",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Production-grade CommonUI button supporting shared Style assets, selected/toggled states, hold-to-confirm, gamepad action prompts, and sound overrides.",
    "overview": "Unlike raw UButton (which duplicates styling on every instance), UCommonButtonBase pulls colors, fonts, borders, and click/hover sounds from a reusable UCommonButtonStyle Data Asset. It also supports radio-button selection groups, Triggering Input Actions (like pressing X/Square to confirm), and hold-to-activate bars. Add \"CommonUI\" to Build.cs.",
    "whenToUse": "Use UCommonButtonBase for all menu, HUD, and inventory buttons in projects using CommonUI so styles stay consistent and gamepad/keyboard/mouse all work identically.",
    "properties": [
      {
        "name": "Style",
        "type": "TSubclassOf<UCommonButtonStyle>",
        "desc": "Reusable style asset controlling normal, hovered, pressed, disabled, and selected visuals + audio."
      },
      {
        "name": "bSelectable",
        "type": "bool",
        "desc": "Enables toggle/tab selection state on this button."
      }
    ],
    "lifecycle": [
      {
        "name": "NativeOnClicked() / NativeOnHovered() / NativeOnSelected()",
        "desc": "Clean C++ virtuals and multicast delegates for button interaction."
      }
    ],
    "functions": [
      {
        "name": "OnClicked",
        "signature": "FCommonButtonEvent& OnClicked()",
        "summary": "Returns the C++ multicast event fired when the button is clicked with mouse, gamepad Accept, or its bound input action.",
        "params": [],
        "blueprint": "On Button Base Clicked",
        "gotcha": "In C++, bind to Button->OnClicked().AddUObject(this, &UMyMenu::HandleStartClicked) rather than UButton's dynamic delegate.",
        "snippetTitle": "Bind a C++ click handler to a CommonUI button in NativeOnInitialized",
        "snippet": "void UMyMainMenu::NativeOnInitialized()\n{\n    Super::NativeOnInitialized();\n    PlayButton->OnClicked().AddUObject(this, &UMyMainMenu::HandlePlayClicked);\n}"
      },
      {
        "name": "SetStyle",
        "signature": "void SetStyle(TSubclassOf<UCommonButtonStyle> InStyle)",
        "summary": "Swaps the button's UCommonButtonStyle asset at runtime (for example, changing a normal button to a highlighted warning style).",
        "params": [
          [
            "InStyle",
            "Subclass of UCommonButtonStyle to apply."
          ]
        ],
        "blueprint": "Set Style",
        "gotcha": "Updating one UCommonButtonStyle asset automatically updates every button in your game that uses it.",
        "snippetTitle": "Swap a button to a highlighted danger style at runtime",
        "snippet": "DeleteSaveButton->SetStyle(DangerButtonStyleClass);"
      },
      {
        "name": "SetIsSelected",
        "signature": "void SetIsSelected(bool InSelected, bool bGiveClickFeedback = true)",
        "summary": "Sets the toggle/tab selected state of the button (when bSelectable is true).",
        "params": [
          [
            "InSelected",
            "True to select, false to deselect."
          ],
          [
            "bGiveClickFeedback",
            "Whether to play click audio/animation feedback."
          ]
        ],
        "blueprint": "Set Is Selected",
        "gotcha": "Pair multiple selectable buttons with a UCommonButtonGroupBase to get automatic single-selection radio/tab behavior.",
        "snippetTitle": "Mark the active graphics tab button as selected without playing a sound",
        "snippet": "GraphicsTabButton->SetIsSelected(true, /*bGiveClickFeedback=*/false);"
      },
      {
        "name": "SetIsInteractionEnabled",
        "signature": "void SetIsInteractionEnabled(bool bInIsInteractionEnabled)",
        "summary": "Enables or disables clicking/focusing on this button while optionally keeping it visually focusable for tooltips.",
        "params": [
          [
            "bInIsInteractionEnabled",
            "False to disable clicking while applying the Disabled style."
          ]
        ],
        "blueprint": "Set Is Interaction Enabled",
        "gotcha": "Prefer SetIsInteractionEnabled(false) over SetIsEnabled(false) when you still want gamepad users to hover a locked skill button and read why it is locked.",
        "snippetTitle": "Disable a Craft button when the player lacks materials",
        "snippet": "CraftButton->SetIsInteractionEnabled(bHasEnoughMaterials);"
      }
    ]
  },
  {
    "name": "UCommonUIActionRouterBase",
    "category": "CommonUI, Slate & Widgets",
    "categoryId": "commonui-slate",
    "accent": "teal",
    "module": "CommonUI",
    "buildCs": "CommonUI",
    "include": "Input/CommonUIActionRouterBase.h",
    "kind": "ULocalPlayerSubsystem class",
    "inherits": [
      "ULocalPlayerSubsystem",
      "USubsystem",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Local-player subsystem that routes UI input actions, manages CommonUI input modes (Menu vs Game), and displays context-sensitive gamepad/key prompts.",
    "overview": "UCommonUIActionRouterBase sits beneath CommonUI and tracks the active tree of UCommonActivatableWidget screens. Whenever a widget activates or deactivates, the router recomputes the active UI input mode, binds/unbinds Enhanced Input or DataTable UI actions, and updates bound action bars. Add \"CommonUI\" to Build.cs.",
    "whenToUse": "Query UCommonUIActionRouterBase when you need to inspect the active UI input mode, register custom UI action bindings in C++, or listen for input-config transitions.",
    "properties": [
      {
        "name": "ActiveInputConfig",
        "type": "FUIInputConfig",
        "desc": "The currently active UI input mode and mouse capture configuration."
      }
    ],
    "lifecycle": [
      {
        "name": "UCommonUIActionRouterBase::Get(const UWidget& ContextWidget)",
        "desc": "Static helper returning the owning LocalPlayer's action router."
      }
    ],
    "functions": [
      {
        "name": "Get",
        "signature": "static UCommonUIActionRouterBase* Get(const UWidget& ContextWidget)",
        "summary": "Retrieves the UCommonUIActionRouterBase subsystem for the LocalPlayer that owns ContextWidget.",
        "params": [
          [
            "ContextWidget",
            "Any UWidget belonging to the local player."
          ]
        ],
        "blueprint": "C++ CommonUI Router",
        "gotcha": "Always null-check the result in editor preview or dedicated server builds where no LocalPlayer exists.",
        "snippetTitle": "Check whether CommonUI is currently in Menu input mode",
        "snippet": "if (UCommonUIActionRouterBase* Router = UCommonUIActionRouterBase::Get(*this))\n{\n    const bool bInMenu = Router->GetActiveInputMode() == ECommonInputMode::Menu;\n}"
      },
      {
        "name": "GetActiveInputMode",
        "signature": "ECommonInputMode GetActiveInputMode() const",
        "summary": "Returns the current effective input mode (Game, Menu, or All) managed by CommonUI.",
        "params": [],
        "blueprint": "C++ CommonUI Router",
        "gotcha": "Avoid fighting the Action Router with manual PlayerController::SetInputMode() calls — let your UCommonActivatableWidget::GetDesiredInputConfig() drive it.",
        "snippetTitle": "Skip gameplay camera zoom while CommonUI is routing Menu input",
        "snippet": "if (UCommonUIActionRouterBase* Router = ULocalPlayer::GetSubsystem<UCommonUIActionRouterBase>(PC->GetLocalPlayer()))\n{\n    if (Router->GetActiveInputMode() == ECommonInputMode::Menu) { return; }\n}"
      },
      {
        "name": "RegisterUIActionBinding",
        "signature": "FUIActionBindingHandle RegisterUIActionBinding(const UWidget& Widget, const FBindUIActionArgs& BindActionArgs)",
        "summary": "Registers a context-sensitive UI action (like \"Compare Item\" or \"Sort Inventory\") scoped to Widget's active lifetime.",
        "params": [
          [
            "Widget",
            "The widget owning this action binding."
          ],
          [
            "BindActionArgs",
            "Action DataTable row or Enhanced InputAction plus the callback delegate."
          ]
        ],
        "blueprint": "Register UI Action Binding",
        "gotcha": "Store the returned FUIActionBindingHandle and call Handle.Unregister() if you need to remove the action early.",
        "snippetTitle": "Bind a \"Sort Inventory\" UI action that appears on the bottom action bar",
        "snippet": "FBindUIActionArgs Args(SortInventoryActionRow, /*bDisplayInActionBar=*/true, FSimpleDelegate::CreateUObject(this, &UInventoryScreen::SortItems));\nSortActionHandle = RegisterUIActionBinding(Args);"
      },
      {
        "name": "SetActiveUIInputConfig",
        "signature": "void SetActiveUIInputConfig(const FUIInputConfig& NewConfig, const UObject* InConfigSource = nullptr)",
        "summary": "Explicitly overrides the active UI input config when no activatable widget owns the current state (such as returning to pure gameplay).",
        "params": [
          [
            "NewConfig",
            "Desired FUIInputConfig (Game, Menu, or All + mouse capture mode)."
          ],
          [
            "InConfigSource",
            "Optional source object for debugging who changed the config."
          ]
        ],
        "blueprint": "C++ CommonUI Router",
        "gotcha": "Prefer overriding GetDesiredInputConfig() on your UCommonActivatableWidget whenever a screen is open.",
        "snippetTitle": "Restore pure Game input with captured mouse when all menus close",
        "snippet": "Router->SetActiveUIInputConfig(FUIInputConfig(ECommonInputMode::Game, EMouseCaptureMode::CapturePermanently));"
      }
    ]
  },
  {
    "name": "UCanvasPanel",
    "category": "CommonUI, Slate & Widgets",
    "categoryId": "commonui-slate",
    "accent": "teal",
    "module": "UMG",
    "buildCs": "UMG",
    "include": "Components/CanvasPanel.h",
    "kind": "UPanelWidget class",
    "inherits": [
      "UPanelWidget",
      "UWidget",
      "UVisual",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Absolute-positioned UMG layout panel with anchors, offsets, alignment, and Z-order — ideal for HUD overlays, minimaps, and floating damage numbers.",
    "overview": "UCanvasPanel lets child widgets live at arbitrary anchored screen coordinates via UCanvasPanelSlot. While you should prefer UVerticalBox/UHorizontalBox/UOverlay for structured menus, UCanvasPanel is indispensable for HUD layers where elements pin to corners or track projected 3D world positions. Add \"UMG\" to Build.cs.",
    "whenToUse": "Use UCanvasPanel as your top-level HUD root or for dynamic screen-space markers (waypoints, floating health bars, damage numbers, draggable inventory windows).",
    "properties": [
      {
        "name": "Slots",
        "type": "TArray<TObjectPtr<UPanelSlot>>",
        "desc": "Child UCanvasPanelSlot entries holding Anchors, Offsets, Alignment, AutoSize, and ZOrder."
      }
    ],
    "lifecycle": [
      {
        "name": "AddChildToCanvas(UWidget* Content)",
        "desc": "Appends a child widget and returns its typed UCanvasPanelSlot* for immediate positioning."
      }
    ],
    "functions": [
      {
        "name": "AddChildToCanvas",
        "signature": "UCanvasPanelSlot* AddChildToCanvas(UWidget* Content)",
        "summary": "Adds a dynamically created child widget to the Canvas Panel and returns its UCanvasPanelSlot so you can set position, size, and anchors.",
        "params": [
          [
            "Content",
            "Child UWidget created via CreateWidget() or WidgetTree->ConstructWidget()."
          ]
        ],
        "blueprint": "Add Child to Canvas",
        "gotcha": "Always check the returned UCanvasPanelSlot* before calling SetPosition() or SetAutoSize(true).",
        "snippetTitle": "Spawn a floating damage number at a projected screen coordinate",
        "snippet": "if (UDamageNumberWidget* DmgWidget = CreateWidget<UDamageNumberWidget>(GetOwningPlayer(), DamageNumberClass))\n{\n    if (UCanvasPanelSlot* Slot = HudCanvas->AddChildToCanvas(DmgWidget))\n    {\n        Slot->SetAutoSize(true);\n        Slot->SetAlignment(FVector2D(0.5f, 0.5f));\n        Slot->SetPosition(ScreenPos);\n    }\n}"
      },
      {
        "name": "ClearChildren",
        "signature": "virtual void ClearChildren()",
        "summary": "Removes all child widgets from the Canvas Panel at once.",
        "params": [],
        "blueprint": "Clear Children",
        "gotcha": "Use ClearChildren() when refreshing a radar or quest-marker overlay rather than manually tracking every child widget.",
        "snippetTitle": "Clear all dynamic waypoint icons when changing maps",
        "snippet": "WaypointCanvas->ClearChildren();"
      },
      {
        "name": "RemoveChild",
        "signature": "bool RemoveChild(UWidget* Content)",
        "summary": "Removes a specific child widget from the Canvas Panel.",
        "params": [
          [
            "Content",
            "The child widget to remove."
          ]
        ],
        "blueprint": "Remove Child",
        "gotcha": "You can also call Content->RemoveFromParent() directly on the child widget.",
        "snippetTitle": "Remove a quest marker widget once the objective completes",
        "snippet": "WaypointCanvas->RemoveChild(CompletedMarkerWidget);"
      },
      {
        "name": "GetChildrenCount",
        "signature": "int32 GetChildrenCount() const",
        "summary": "Returns the number of active child widgets currently parented to this Canvas Panel.",
        "params": [],
        "blueprint": "Get Children Count",
        "gotcha": "Avoid nesting many Canvas Panels inside scrolling lists — each Canvas Panel adds layout overhead compared to UOverlay or UVerticalBox.",
        "snippetTitle": "Cap simultaneous floating damage numbers on the HUD",
        "snippet": "if (DamageCanvas->GetChildrenCount() < 32)\n{\n    SpawnDamageNumber(Amount, WorldPos);\n}"
      }
    ]
  },
  {
    "name": "UVerticalBox",
    "category": "CommonUI, Slate & Widgets",
    "categoryId": "commonui-slate",
    "accent": "teal",
    "module": "UMG",
    "buildCs": "UMG",
    "include": "Components/VerticalBox.h",
    "kind": "UPanelWidget class",
    "inherits": [
      "UPanelWidget",
      "UWidget",
      "UVisual",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Auto-layout UMG container that stacks child widgets vertically with padding, horizontal/vertical alignment, and Auto vs Fill sizing.",
    "overview": "UVerticalBox is the workhorse layout panel for menus, quest trackers, settings rows, kill feeds, and dialogue choices. Add child widgets dynamically with AddChildToVerticalBox() and configure spacing via UVerticalBoxSlot without hardcoding pixel Y offsets. Add \"UMG\" to Build.cs.",
    "whenToUse": "Use UVerticalBox whenever UI items stack top-to-bottom (main menus, objective lists, chat logs, tooltip stat lines). For hundreds of scrollable rows, consider UListView/UTileView instead.",
    "properties": [
      {
        "name": "Slots",
        "type": "TArray<TObjectPtr<UPanelSlot>>",
        "desc": "UVerticalBoxSlot entries storing Padding, Size (Auto/Fill), and Horizontal/Vertical Alignment."
      }
    ],
    "lifecycle": [
      {
        "name": "AddChildToVerticalBox(UWidget* Content)",
        "desc": "Appends a widget to the bottom of the stack and returns its UVerticalBoxSlot*."
      }
    ],
    "functions": [
      {
        "name": "AddChildToVerticalBox",
        "signature": "UVerticalBoxSlot* AddChildToVerticalBox(UWidget* Content)",
        "summary": "Appends a child widget to the vertical stack and returns its UVerticalBoxSlot for setting padding, alignment, and fill rules.",
        "params": [
          [
            "Content",
            "Child UWidget to append."
          ]
        ],
        "blueprint": "Add Child to Vertical Box",
        "gotcha": "Set Slot->SetPadding(FMargin(0.f, 0.f, 0.f, 8.f)) on the returned slot for crisp, uniform vertical spacing between rows.",
        "snippetTitle": "Populate a quest objective list dynamically in C++",
        "snippet": "ObjectiveListBox->ClearChildren();\nfor (const FQuestObjective& Obj : ActiveObjectives)\n{\n    if (UObjectiveRowWidget* Row = CreateWidget<UObjectiveRowWidget>(GetOwningPlayer(), ObjectiveRowClass))\n    {\n        Row->SetupObjective(Obj);\n        if (UVerticalBoxSlot* Slot = ObjectiveListBox->AddChildToVerticalBox(Row))\n        {\n            Slot->SetPadding(FMargin(0.f, 0.f, 0.f, 6.f));\n        }\n    }\n}"
      },
      {
        "name": "ClearChildren",
        "signature": "virtual void ClearChildren()",
        "summary": "Removes all stacked child widgets so you can rebuild a dynamic list cleanly.",
        "params": [],
        "blueprint": "Clear Children",
        "gotcha": "Avoid calling ClearChildren() + CreateWidget() every Tick — rebuild only when the underlying data changes.",
        "snippetTitle": "Clear an expired notification stack",
        "snippet": "NotificationStack->ClearChildren();"
      },
      {
        "name": "GetChildAt",
        "signature": "UWidget* GetChildAt(int32 Index) const",
        "summary": "Returns the child widget at a specific zero-based index in the vertical stack.",
        "params": [
          [
            "Index",
            "Zero-based slot index."
          ]
        ],
        "blueprint": "Get Child At",
        "gotcha": "Bounds-check Index against GetChildrenCount() before calling GetChildAt() to avoid nullptr returns.",
        "snippetTitle": "Remove the oldest entry from a 5-line kill feed",
        "snippet": "if (KillFeedBox->GetChildrenCount() >= 5)\n{\n    KillFeedBox->RemoveChildAt(0);\n}"
      },
      {
        "name": "HasAnyChildren",
        "signature": "bool HasAnyChildren() const",
        "summary": "Returns true if at least one child widget is currently inside the Vertical Box.",
        "params": [],
        "blueprint": "Has Any Children",
        "gotcha": "Useful for collapsing an entire HUD panel when no active quests or buffs remain.",
        "snippetTitle": "Auto-hide the Quest Tracker panel when empty",
        "snippet": "QuestTrackerPanel->SetVisibility(ObjectiveListBox->HasAnyChildren() ? ESlateVisibility::SelfHitTestInvisible : ESlateVisibility::Collapsed);"
      }
    ]
  },
  {
    "name": "SCompoundWidget",
    "category": "CommonUI, Slate & Widgets",
    "categoryId": "commonui-slate",
    "accent": "teal",
    "module": "SlateCore",
    "buildCs": "SlateCore",
    "include": "Widgets/SCompoundWidget.h",
    "kind": "C++ Slate class",
    "inherits": [
      "SWidget"
    ],
    "children": [],
    "oneLiner": "Base C++ class for custom Slate UI widgets — powers Unreal Editor tabs, custom UMG primitives, and ultra-fast declarative UI without UObject GC overhead.",
    "overview": "SCompoundWidget is a pure C++ Slate widget (no UObject prefix — uses the 'S' prefix) that composes child widgets inside a single ChildSlot using Slate's declarative SNew() syntax. Every custom Editor window, Details Panel customization, and high-performance custom UMG widget wraps an SCompoundWidget under the hood. Add \"Slate\" and \"SlateCore\" to Build.cs.",
    "whenToUse": "Subclass SCompoundWidget when building Unreal Editor plugin windows, Details customizations, ultra-lightweight loading screens (which run while UObjects are reloading), or custom UMG UWidget wrappers.",
    "properties": [
      {
        "name": "ChildSlot",
        "type": "FSimpleSlot",
        "desc": "The single root slot holding your composed SVerticalBox, SHorizontalBox, SBorder, or SOverlay tree."
      }
    ],
    "lifecycle": [
      {
        "name": "Construct(const FArguments& InArgs)",
        "desc": "Called by SNew(SMyWidget) to assemble the declarative Slate widget tree."
      },
      {
        "name": "OnPaint()",
        "desc": "Optional override for custom 2D vector drawing via FSlateDrawElement."
      }
    ],
    "functions": [
      {
        "name": "Construct",
        "signature": "void Construct(const FArguments& InArgs)",
        "summary": "Declares your Slate widget hierarchy inside ChildSlot using SLATE_BEGIN_ARGS / SNew / SAssignNew syntax.",
        "params": [
          [
            "InArgs",
            "Declarative arguments struct generated by SLATE_BEGIN_ARGS(SMyWidget)."
          ]
        ],
        "blueprint": "C++ Slate Only",
        "gotcha": "Slate widgets are managed by TSharedRef/TSharedPtr (NOT UPROPERTY garbage collection) — always create them with SNew(SMyWidget), never raw new!",
        "snippetTitle": "Build a minimal custom Slate widget with a title and button",
        "snippet": "void SMyToolPanel::Construct(const FArguments& InArgs)\n{\n    ChildSlot\n    [\n        SNew(SVerticalBox)\n        + SVerticalBox::Slot().AutoHeight().Padding(8.f)\n        [\n            SNew(STextBlock).Text(FText::FromString(TEXT(\"Asset Validator\")))\n        ]\n        + SVerticalBox::Slot().AutoHeight().Padding(8.f)\n        [\n            SNew(SButton).Text(FText::FromString(TEXT(\"Run Check\"))).OnClicked(this, &SMyToolPanel::OnRunClicked)\n        ]\n    ];\n}"
      },
      {
        "name": "SetColorAndOpacity",
        "signature": "void SetColorAndOpacity(TAttribute<FLinearColor> InColorAndOpacity)",
        "summary": "Sets a static color/opacity or binds a reactive TAttribute lambda that updates tint automatically.",
        "params": [
          [
            "InColorAndOpacity",
            "FLinearColor value or TAttribute<FLinearColor>::CreateLambda(...)."
          ]
        ],
        "blueprint": "C++ Slate Only",
        "gotcha": "Avoid expensive logic inside TAttribute lambdas because Slate evaluates them every frame; update state explicitly when data changes.",
        "snippetTitle": "Tint a Slate panel dynamically",
        "snippet": "MySlatePanel->SetColorAndOpacity(FLinearColor(1.f, 1.f, 1.f, 0.85f));"
      },
      {
        "name": "SetVisibility",
        "signature": "virtual void SetVisibility(TAttribute<EVisibility> InVisibility) override",
        "summary": "Controls layout and hit-test visibility (Visible, HitTestInvisible, SelfHitTestInvisible, Hidden, Collapsed).",
        "params": [
          [
            "InVisibility",
            "EVisibility enum value or reactive TAttribute<EVisibility>."
          ]
        ],
        "blueprint": "C++ Slate Only",
        "gotcha": "Use EVisibility::Collapsed (not Hidden) when you want a hidden widget to take up zero layout space.",
        "snippetTitle": "Collapse a debug overlay widget cleanly in Slate",
        "snippet": "DebugOverlay->SetVisibility(bShowDebug ? EVisibility::SelfHitTestInvisible : EVisibility::Collapsed);"
      },
      {
        "name": "GetForegroundColor",
        "signature": "virtual FSlateColor GetForegroundColor() const override",
        "summary": "Returns the inherited foreground color used by child text blocks and icons.",
        "params": [],
        "blueprint": "C++ Slate Only",
        "gotcha": "When wrapping an SCompoundWidget inside a UMG UWidget, always release your TSharedPtr<SMyWidget> inside ReleaseSlateResources() to prevent leaks!",
        "snippetTitle": "Cleanly release a Slate widget inside a UMG UWidget wrapper",
        "snippet": "void UMyCustomWidget::ReleaseSlateResources(bool bReleaseChildren)\n{\n    Super::ReleaseSlateResources(bReleaseChildren);\n    MySlateWidget.Reset();\n}"
      }
    ]
  }
];
