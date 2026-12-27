// Wave 6 — Inventory, Drag-and-Drop & Interactive UI (8 classes)
export const UI_INVENTORY_WIDGETS = [
  {
    "name": "UTileView",
    "category": "Inventory, Drag-and-Drop & Interactive UI",
    "categoryId": "ui-inventory-widgets",
    "accent": "teal",
    "module": "UMG",
    "buildCs": "UMG",
    "include": "Components/TileView.h",
    "kind": "UWidget class",
    "inherits": [
      "UListView",
      "UListViewBase",
      "UWidget",
      "UVisual",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Virtualized 2D grid widget that recycles item slot widgets for high-performance RPG inventories, crafting grids, character rosters, and shop catalogs.",
    "overview": "UTileView extends UListView into a multi-column grid layout while keeping widget virtualization: even if an inventory holds 1,000 items, UTileView only instantiates enough entry widgets to fill the visible viewport and recycles them as the player scrolls. Each entry widget implements UUserObjectListEntry to bind to its backing UObject data item.",
    "whenToUse": "Use UTileView instead of UUniformGridPanel whenever you display a scrollable grid of items (inventories, loot chests, cosmetics, level selectors) with more than ~20 entries.",
    "properties": [
      {
        "name": "EntryWidth",
        "type": "float",
        "desc": "Fixed width in Slate units of each tile slot."
      },
      {
        "name": "EntryHeight",
        "type": "float",
        "desc": "Fixed height in Slate units of each tile slot."
      },
      {
        "name": "ListItems",
        "type": "TArray<TObjectPtr<UObject>>",
        "desc": "Backing data objects bound to recycled entry widgets."
      }
    ],
    "lifecycle": [
      {
        "name": "NativeOnListItemObjectSet(UObject* ListItemObject)",
        "desc": "Called on each recycled entry widget when it is assigned a new data item."
      }
    ],
    "functions": [
      {
        "name": "SetListItems",
        "signature": "template <typename ItemObjectT> void SetListItems(const TArray<ItemObjectT>& InListItems)",
        "summary": "Replaces the entire grid's backing data array and refreshes only the visible recycled tile widgets.",
        "params": [
          [
            "InListItems",
            "Array of UObject* data items (e.g. UInventoryItemObject*)."
          ]
        ],
        "blueprint": "Set List Items",
        "gotcha": "Never store visual state (like 'is highlighted') solely on the entry UUserWidget—because widgets are recycled on scroll, always drive visual state from the backing UObject.",
        "snippetTitle": "Populate an inventory UTileView with item data objects",
        "snippet": "void UInventoryScreen::RefreshGrid(const TArray<UInventoryItemObject*>& Items)\n{\n    if (InventoryTileView)\n    {\n        InventoryTileView->SetListItems(Items);\n    }\n}"
      },
      {
        "name": "SetEntryWidth",
        "signature": "void SetEntryWidth(float NewWidth)",
        "summary": "Resizes tile slot width dynamically (for example when switching between compact and large icon views).",
        "params": [
          [
            "NewWidth",
            "New slot width in Slate units."
          ]
        ],
        "blueprint": "Set Entry Width",
        "gotcha": "Pair SetEntryWidth() with SetEntryHeight() for square inventory slots.",
        "snippetTitle": "Toggle between compact 64px and large 96px inventory tiles",
        "snippet": "const float SlotSize = bCompactMode ? 64.0f : 96.0f;\nInventoryTileView->SetEntryWidth(SlotSize);\nInventoryTileView->SetEntryHeight(SlotSize);"
      },
      {
        "name": "AddItem",
        "signature": "void AddItem(UObject* Item)",
        "summary": "Appends a single UObject data item to the tile grid and schedules a lightweight list refresh.",
        "params": [
          [
            "Item",
            "Data UObject to add as a new tile."
          ]
        ],
        "blueprint": "Add Item",
        "gotcha": "Keep a UPROPERTY reference (or let UTileView's ListItems hold it) so newly created item UObjects are not garbage collected.",
        "snippetTitle": "Add a newly looted item to the inventory grid",
        "snippet": "UInventoryItemObject* NewItem = NewObject<UInventoryItemObject>(this);\nNewItem->InitFromItemDef(LootedItemDef, Quantity);\nInventoryTileView->AddItem(NewItem);"
      },
      {
        "name": "RegenerateAllEntries",
        "signature": "void RegenerateAllEntries()",
        "summary": "Forces all visible entry widgets to re-run OnListItemObjectSet—useful after sorting, filtering, or bulk-updating stack counts.",
        "params": [],
        "blueprint": "Regenerate All Entries",
        "gotcha": "Prefer RequestRefresh() when only updating existing item counts, and RegenerateAllEntries() when changing entry widget styling globally.",
        "snippetTitle": "Refresh visible inventory tiles after sorting by rarity",
        "snippet": "InventoryTileView->SetListItems(SortedItems);\nInventoryTileView->RequestRefresh();"
      }
    ]
  },
  {
    "name": "UDragDropOperation",
    "category": "Inventory, Drag-and-Drop & Interactive UI",
    "categoryId": "ui-inventory-widgets",
    "accent": "teal",
    "module": "UMG",
    "buildCs": "UMG",
    "include": "Blueprint/DragDropOperation.h",
    "kind": "UObject class",
    "inherits": [
      "UObject"
    ],
    "children": [],
    "oneLiner": "Payload container that travels with the cursor during UMG drag-and-drop, carrying your item data, dragged ghost widget, and drop/cancel callbacks.",
    "overview": "UDragDropOperation orchestrates UMG drag-and-drop across inventory slots, hotbars, equipment paper-dolls, and crafting benches. You create it inside NativeOnDragDetected(), attach a Payload UObject and DefaultDragVisual widget, and read it in the receiving slot's NativeOnDrop()—or handle world-drops in OnDragCancelled.",
    "whenToUse": "Use UDragDropOperation (or a custom subclass carrying SourceSlotIndex and StackCount) for every inventory drag, hotbar assignment, or skill-bar arrangement.",
    "properties": [
      {
        "name": "Payload",
        "type": "TObjectPtr<UObject>",
        "desc": "Data object being dragged (such as UInventoryItemObject or source slot reference)."
      },
      {
        "name": "DefaultDragVisual",
        "type": "TObjectPtr<UWidget>",
        "desc": "Floating ghost widget rendered under the mouse cursor while dragging."
      },
      {
        "name": "Pivot",
        "type": "EDragPivot",
        "desc": "Anchor offset of DefaultDragVisual relative to the cursor (e.g. CenterCenter or MouseDown)."
      },
      {
        "name": "Tag",
        "type": "FString",
        "desc": "Optional string tag identifying the drag operation category."
      }
    ],
    "lifecycle": [
      {
        "name": "NativeOnDragDetected(...)",
        "desc": "Source widget creates and returns the UDragDropOperation."
      },
      {
        "name": "NativeOnDrop(...)",
        "desc": "Target widget consumes the operation and returns true if handled."
      },
      {
        "name": "DragCancelled(const FPointerEvent& PointerEvent)",
        "desc": "Runs if released outside any accepting widget (e.g. drop item into the world)."
      }
    ],
    "functions": [
      {
        "name": "OnDrop",
        "signature": "FOnDragDropMulticast OnDrop",
        "summary": "Multicast delegate broadcast when a receiving widget accepts the drop inside NativeOnDrop.",
        "params": [],
        "blueprint": "Event On Drop (on UDragDropOperation)",
        "gotcha": "Remember to call UWidgetBlueprintLibrary::DetectDragIfPressed() inside NativeOnMouseButtonDown, otherwise NativeOnDragDetected never fires.",
        "snippetTitle": "Start an inventory item drag in NativeOnDragDetected",
        "snippet": "void UItemSlotWidget::NativeOnDragDetected(const FGeometry& InGeometry, const FPointerEvent& InMouseEvent, UDragDropOperation*& OutOperation)\n{\n    UItemDragDropOp* DragOp = NewObject<UItemDragDropOp>(this);\n    DragOp->Payload = CurrentItem;\n    DragOp->SourceSlotIndex = SlotIndex;\n    DragOp->DefaultDragVisual = CreateWidget<UUserWidget>(GetOwningPlayer(), DragVisualClass);\n    DragOp->Pivot = EDragPivot::CenterCenter;\n    OutOperation = DragOp;\n}"
      },
      {
        "name": "OnDragCancelled",
        "signature": "FOnDragDropMulticast OnDragCancelled",
        "summary": "Multicast delegate fired when the player releases the mouse over empty space or an invalid drop target—ideal for dropping an item onto the ground.",
        "params": [],
        "blueprint": "Event On Drag Cancelled",
        "gotcha": "Restore source slot opacity/visibility in OnDragCancelled so the item does not stay ghosted after a failed drag.",
        "snippetTitle": "Handle dropping an item onto another inventory slot",
        "snippet": "bool UItemSlotWidget::NativeOnDrop(const FGeometry& InGeometry, const FDragDropEvent& InDragDropEvent, UDragDropOperation* InOperation)\n{\n    if (UItemDragDropOp* DragOp = Cast<UItemDragDropOp>(InOperation))\n    {\n        InventoryComp->ServerSwapSlots(DragOp->SourceSlotIndex, SlotIndex);\n        return true;\n    }\n    return false;\n}"
      },
      {
        "name": "Drop",
        "signature": "virtual void Drop_Implementation(const FPointerEvent& PointerEvent)",
        "summary": "Virtual hook invoked by Slate when the drag finishes on a valid drop target.",
        "params": [
          [
            "PointerEvent",
            "Mouse/pointer event at the moment of release."
          ]
        ],
        "blueprint": "Override Drop",
        "gotcha": "Make DefaultDragVisual HitTestInvisible so the ghost widget under the cursor never blocks the target slot underneath from receiving NativeOnDrop!",
        "snippetTitle": "Ensure the drag ghost widget does not block drop targets",
        "snippet": "DragVisual->SetVisibility(ESlateVisibility::HitTestInvisible);\nDragOp->DefaultDragVisual = DragVisual;"
      },
      {
        "name": "Dragged",
        "signature": "virtual void Dragged_Implementation(const FPointerEvent& PointerEvent)",
        "summary": "Called continuously while the drag is in progress, allowing custom visual tilt, snapping, or cursor feedback.",
        "params": [
          [
            "PointerEvent",
            "Current pointer screen position and delta."
          ]
        ],
        "blueprint": "Override Dragged",
        "gotcha": "Keep Dragged_Implementation lightweight because it runs on every mouse-move event.",
        "snippetTitle": "Detect left-click drag start in NativeOnMouseButtonDown",
        "snippet": "FReply UItemSlotWidget::NativeOnMouseButtonDown(const FGeometry& InGeometry, const FPointerEvent& InMouseEvent)\n{\n    if (CurrentItem && InMouseEvent.IsMouseButtonDown(EKeys::LeftMouseButton))\n    {\n        return UWidgetBlueprintLibrary::DetectDragIfPressed(InMouseEvent, this, EKeys::LeftMouseButton).NativeReply;\n    }\n    return Super::NativeOnMouseButtonDown(InGeometry, InMouseEvent);\n}"
      }
    ]
  },
  {
    "name": "UUserObjectListEntry",
    "category": "Inventory, Drag-and-Drop & Interactive UI",
    "categoryId": "ui-inventory-widgets",
    "accent": "teal",
    "module": "UMG",
    "buildCs": "UMG",
    "include": "Blueprint/IUserObjectListEntry.h",
    "kind": "UInterface",
    "inherits": [
      "UUserListEntry",
      "UInterface",
      "UObject"
    ],
    "children": [],
    "oneLiner": "UMG interface implemented by entry widgets inside UListView, UTileView, and UTreeView to receive their recycled UObject data item.",
    "overview": "Every entry widget class assigned to a UListView or UTileView must implement IUserObjectListEntry. Whenever a recycled widget scrolls into view, the list calls NativeOnListItemObjectSet() with the new UObject* so the widget can update its icon, item name, stack badge, and selection highlight.",
    "whenToUse": "Inherit from IUserObjectListEntry on every C++ UUserWidget used as a row or tile inside UListView, UTileView, or UTreeView.",
    "properties": [],
    "lifecycle": [
      {
        "name": "NativeOnListItemObjectSet(UObject* ListItemObject)",
        "desc": "Binds the recycled widget to a new backing data object."
      },
      {
        "name": "NativeOnItemSelectionChanged(bool bIsSelected)",
        "desc": "Updates selection highlight visuals when selected or deselected."
      },
      {
        "name": "NativeOnEntryReleased()",
        "desc": "Unbinds delegates from the previous data object before the widget is pooled."
      }
    ],
    "functions": [
      {
        "name": "NativeOnListItemObjectSet",
        "signature": "virtual void NativeOnListItemObjectSet(UObject* ListItemObject) override",
        "summary": "Called by UListView/UTileView whenever this recycled widget is assigned a new data item to display.",
        "params": [
          [
            "ListItemObject",
            "Backing UObject data item from the list's ListItems array."
          ]
        ],
        "blueprint": "Event On List Item Object Set",
        "gotcha": "Always reset ALL visual fields (icon, badge, border color) in NativeOnListItemObjectSet, because recycled widgets still show data from whichever item occupied them previously.",
        "snippetTitle": "Bind an inventory tile widget to its UInventoryItemObject",
        "snippet": "void UItemTileWidget::NativeOnListItemObjectSet(UObject* ListItemObject)\n{\n    IUserObjectListEntry::NativeOnListItemObjectSet(ListItemObject);\n    if (UInventoryItemObject* Item = Cast<UInventoryItemObject>(ListItemObject))\n    {\n        ItemNameText->SetText(Item->DisplayName);\n        StackCountText->SetText(FText::AsNumber(Item->Quantity));\n        ItemIcon->SetBrushFromSoftTexture(Item->IconTexture);\n    }\n}"
      },
      {
        "name": "NativeOnItemSelectionChanged",
        "signature": "virtual void NativeOnItemSelectionChanged(bool bIsSelected) override",
        "summary": "Notifies the entry widget when its item becomes selected or deselected in the owning list or tile view.",
        "params": [
          [
            "bIsSelected",
            "True if this item is now selected."
          ]
        ],
        "blueprint": "Event On Item Selection Changed",
        "gotcha": "Use this callback to swap border brushes or play a subtle focus animation instead of tracking selection manually in OnClicked.",
        "snippetTitle": "Toggle a gold selection border on a tile entry",
        "snippet": "void UItemTileWidget::NativeOnItemSelectionChanged(bool bIsSelected)\n{\n    if (SelectionBorder)\n    {\n        SelectionBorder->SetBrushColor(bIsSelected ? FLinearColor(1.0f, 0.8f, 0.1f, 1.0f) : FLinearColor::Transparent);\n    }\n}"
      },
      {
        "name": "NativeOnEntryReleased",
        "signature": "virtual void NativeOnEntryReleased() override",
        "summary": "Runs when the widget scrolls out of view and returns to the entry pool; unbind any delegates subscribed to the previous data item here.",
        "params": [],
        "blueprint": "Event On Entry Released",
        "gotcha": "Forgetting to unbind data-model delegates in NativeOnEntryReleased causes ghost updates on recycled rows.",
        "snippetTitle": "Unbind item change delegates when a tile widget is recycled",
        "snippet": "void UItemTileWidget::NativeOnEntryReleased()\n{\n    if (BoundItem.IsValid())\n    {\n        BoundItem->OnQuantityChanged.RemoveAll(this);\n        BoundItem.Reset();\n    }\n}"
      },
      {
        "name": "GetListItem",
        "signature": "template <typename ItemObjectT = UObject> ItemObjectT* GetListItem() const",
        "summary": "Returns the UObject data item currently bound to this entry widget, cast to ItemObjectT.",
        "params": [],
        "blueprint": "Get List Item Object",
        "gotcha": "Returns nullptr if called before NativeOnListItemObjectSet or after NativeOnEntryReleased.",
        "snippetTitle": "Retrieve the bound item when the player clicks a Use button",
        "snippet": "if (UInventoryItemObject* Item = GetListItem<UInventoryItemObject>())\n{\n    OwningInventory->UseItem(Item->ItemId);\n}"
      }
    ]
  },
  {
    "name": "UWidgetAnimation",
    "category": "Inventory, Drag-and-Drop & Interactive UI",
    "categoryId": "ui-inventory-widgets",
    "accent": "teal",
    "module": "UMG",
    "buildCs": "UMG",
    "include": "Animation/WidgetAnimation.h",
    "kind": "UObject class",
    "inherits": [
      "UMovieSceneSequence",
      "UMovieSceneSignedObject",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Sequencer-backed UI timeline authored in the UMG Designer for menu transitions, damage flashes, hitmarkers, and quest toast pop-ins.",
    "overview": "UWidgetAnimation stores keyframed transforms, opacity, color tint, and material parameter tracks created inside the UMG Animations panel. In C++, bind directly to a Blueprint-authored animation using UPROPERTY(Transient, meta = (BindWidgetAnim)) and drive playback cleanly with UUserWidget::PlayAnimation(), PlayAnimationReverse(), and completion delegates.",
    "whenToUse": "Use UWidgetAnimation for polished UI transitions, hitmarkers, level-up banners, health-bar pulse warnings, and modal fade-ins.",
    "properties": [
      {
        "name": "MovieScene",
        "type": "TObjectPtr<UMovieScene>",
        "desc": "Underlying MovieScene asset holding keyframed widget property tracks."
      },
      {
        "name": "bLegacyFinishOnStop",
        "type": "bool",
        "desc": "Whether stopping the animation jumps to its end state."
      }
    ],
    "lifecycle": [
      {
        "name": "PlayAnimation(UWidgetAnimation* InAnimation, ...)",
        "desc": "Starts playback via UUserWidget and returns a UUMGSequencePlayer."
      }
    ],
    "functions": [
      {
        "name": "GetEndTime",
        "signature": "float GetEndTime() const",
        "summary": "Returns the total duration of the widget animation in seconds.",
        "params": [],
        "blueprint": "Get End Time",
        "gotcha": "Mark C++ bound animation pointers with UPROPERTY(Transient, meta = (BindWidgetAnim))—omitting Transient causes serialization warnings!",
        "snippetTitle": "Bind and play a UMG Designer animation from C++",
        "snippet": "// In header:\n// UPROPERTY(Transient, meta = (BindWidgetAnim))\n// TObjectPtr<UWidgetAnimation> FadeInAnim;\n\nif (FadeInAnim)\n{\n    PlayAnimation(FadeInAnim, 0.0f, 1, EUMGSequencePlayMode::Forward, 1.0f);\n}"
      },
      {
        "name": "GetStartTime",
        "signature": "float GetStartTime() const",
        "summary": "Returns the start timestamp of the animation timeline in seconds (typically 0.0).",
        "params": [],
        "blueprint": "Get Start Time",
        "gotcha": "Passing StartAtTime = 0.0f with NumLoopsToPlay = 0 loops the animation infinitely (great for low-health red pulses).",
        "snippetTitle": "Loop a low-health vignette warning animation continuously",
        "snippet": "if (LowHealthPulseAnim && !IsAnimationPlaying(LowHealthPulseAnim))\n{\n    PlayAnimation(LowHealthPulseAnim, 0.0f, 0, EUMGSequencePlayMode::PingPong, 1.0f);\n}"
      },
      {
        "name": "BindToAnimationFinished",
        "signature": "void UUserWidget::BindToAnimationFinished(UWidgetAnimation* Animation, FWidgetAnimationDynamicEvent Delegate)",
        "summary": "Registers a callback that fires when the widget animation reaches its end (ideal for removing a toast widget after its fade-out).",
        "params": [
          [
            "Animation",
            "The UWidgetAnimation to watch."
          ],
          [
            "Delegate",
            "Dynamic delegate executed when playback finishes."
          ]
        ],
        "blueprint": "Bind Event to Animation Finished",
        "gotcha": "Unbind or guard against re-binding if the same widget plays an animation repeatedly.",
        "snippetTitle": "Remove a modal widget automatically after its close animation finishes",
        "snippet": "FWidgetAnimationDynamicEvent OnFinished;\nOnFinished.BindDynamic(this, &UMyToastWidget::RemoveFromParent);\nBindToAnimationFinished(FadeOutAnim, OnFinished);\nPlayAnimation(FadeOutAnim);"
      },
      {
        "name": "PlayAnimationReverse",
        "signature": "UUMGSequencePlayer* UUserWidget::PlayAnimationReverse(UWidgetAnimation* InAnimation, float PlaybackSpeed = 1.0f, bool bRestoreState = false)",
        "summary": "Plays a single open/hover animation smoothly in reverse so you do not need separate Open and Close timelines.",
        "params": [
          [
            "InAnimation",
            "Animation to play backward."
          ],
          [
            "PlaybackSpeed",
            "Speed multiplier (default 1.0)."
          ],
          [
            "bRestoreState",
            "Whether to reset animated properties when playback ends."
          ]
        ],
        "blueprint": "Play Animation Reverse",
        "gotcha": "If the animation is already partway through playing forward, PlayAnimationReverse() smoothly reverses from the current timestamp without snapping.",
        "snippetTitle": "Reverse a hover-scale animation smoothly on mouse unhover",
        "snippet": "void UMyMenuButton::NativeOnUnhovered()\n{\n    if (HoverExpandAnim) { PlayAnimationReverse(HoverExpandAnim, 1.2f); }\n}"
      }
    ]
  },
  {
    "name": "UCommonActivatableWidgetStack",
    "category": "Inventory, Drag-and-Drop & Interactive UI",
    "categoryId": "ui-inventory-widgets",
    "accent": "teal",
    "module": "CommonUI",
    "buildCs": "CommonUI",
    "include": "Widgets/CommonActivatableWidgetContainer.h",
    "kind": "UWidget class",
    "inherits": [
      "UCommonActivatableWidgetContainerBase",
      "UWidget",
      "UVisual",
      "UObject"
    ],
    "children": [],
    "oneLiner": "LIFO menu layer stack in CommonUI that automatically activates the top screen, suspends screens underneath, and routes Back/Gamepad focus cleanly.",
    "overview": "UCommonActivatableWidgetStack is the backbone of AAA-style layered menus (like Lyra's HUD -> Menu -> Settings -> Confirm Dialog stack). Pushing a new UCommonActivatableWidget automatically deactivates the previous top screen and hands gamepad/keyboard focus to the new screen; calling DeactivateWidget() on the top screen pops it and restores focus to the screen underneath.",
    "whenToUse": "Place UCommonActivatableWidgetStack layers inside your root HUD layout for menus, pause screens, inventory tabs, and modal confirmation dialogs.",
    "properties": [
      {
        "name": "RootContentWidgetClass",
        "type": "TSubclassOf<UCommonActivatableWidget>",
        "desc": "Optional persistent base widget automatically pushed at the bottom of the stack."
      }
    ],
    "lifecycle": [
      {
        "name": "AddWidget<T>(TSubclassOf<UCommonActivatableWidget>)",
        "desc": "Instantiates (or pools) and pushes a new activatable screen onto the top of the stack."
      }
    ],
    "functions": [
      {
        "name": "AddWidget",
        "signature": "template <typename ActivatableWidgetT = UCommonActivatableWidget> ActivatableWidgetT* AddWidget(TSubclassOf<UCommonActivatableWidget> ActivatableWidgetClass)",
        "summary": "Pushes a new UCommonActivatableWidget onto the top of the stack, activating it and automatically deactivating the previous top widget.",
        "params": [
          [
            "ActivatableWidgetClass",
            "Widget class to instantiate and push onto the stack."
          ]
        ],
        "blueprint": "Push Widget (BP_AddWidget)",
        "gotcha": "CommonUI pools popped widgets internally—reset transient UI state in NativeOnActivated() rather than relying only on NativeConstruct().",
        "snippetTitle": "Push a Settings screen onto the main menu widget stack",
        "snippet": "if (MenuStack && SettingsWidgetClass)\n{\n    USettingsScreen* Settings = MenuStack->AddWidget<USettingsScreen>(SettingsWidgetClass);\n}"
      },
      {
        "name": "GetActiveWidget",
        "signature": "UCommonActivatableWidget* GetActiveWidget() const",
        "summary": "Returns the currently active widget sitting at the top of the stack (or nullptr if the stack is empty).",
        "params": [],
        "blueprint": "Get Active Widget",
        "gotcha": "Check GetActiveWidget() before pushing a Pause menu so pressing Escape twice does not stack two identical pause screens.",
        "snippetTitle": "Toggle a pause menu cleanly using the widget stack",
        "snippet": "if (MenuStack->GetActiveWidget() == nullptr)\n{\n    MenuStack->AddWidget<UPauseMenuWidget>(PauseMenuClass);\n}\nelse\n{\n    MenuStack->GetActiveWidget()->DeactivateWidget();\n}"
      },
      {
        "name": "ClearWidgets",
        "signature": "void ClearWidgets()",
        "summary": "Deactivates and removes every widget currently in the stack—ideal when returning straight to gameplay from deep sub-menus.",
        "params": [],
        "blueprint": "Clear Widgets",
        "gotcha": "Always clear modal/menu stacks before seamless travel or resuming gameplay so input routing returns cleanly to the game viewport.",
        "snippetTitle": "Close all open menus and resume gameplay",
        "snippet": "if (MenuStack)\n{\n    MenuStack->ClearWidgets();\n}"
      },
      {
        "name": "GetNumWidgets",
        "signature": "int32 GetNumWidgets() const",
        "summary": "Returns the number of widgets currently stacked inside this container.",
        "params": [],
        "blueprint": "Get Num Widgets",
        "gotcha": "Useful for showing/hiding a shared background blur overlay whenever GetNumWidgets() > 0.",
        "snippetTitle": "Show a background dim overlay whenever any menu is stacked",
        "snippet": "BackgroundBlur->SetVisibility(MenuStack->GetNumWidgets() > 0 ? ESlateVisibility::Visible : ESlateVisibility::Collapsed);"
      }
    ]
  },
  {
    "name": "UCheckBox",
    "category": "Inventory, Drag-and-Drop & Interactive UI",
    "categoryId": "ui-inventory-widgets",
    "accent": "teal",
    "module": "UMG",
    "buildCs": "UMG",
    "include": "Components/CheckBox.h",
    "kind": "UWidget class",
    "inherits": [
      "UContentWidget",
      "UPanelWidget",
      "UWidget",
      "UVisual",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Interactive boolean (or tri-state) toggle widget for options menus, VSync/subtitles switches, and filter checkboxes.",
    "overview": "UCheckBox wraps Slate's SCheckBox with full style customization (normal checkbox or toggle-button appearance) and fires OnCheckStateChanged whenever the player clicks or toggles it via gamepad.",
    "whenToUse": "Use UCheckBox in settings screens (VSync, Invert Y, Subtitles, Friendly Fire) and inventory/map filter toggles.",
    "properties": [
      {
        "name": "CheckedState",
        "type": "ECheckBoxState",
        "desc": "Current state: Unchecked, Checked, or Undetermined."
      },
      {
        "name": "OnCheckStateChanged",
        "type": "FOnCheckBoxComponentStateChanged",
        "desc": "Dynamic multicast delegate fired with bool bIsChecked when the user toggles the box."
      }
    ],
    "lifecycle": [
      {
        "name": "NativeConstruct()",
        "desc": "Initialize checked state from UGameUserSettings and bind OnCheckStateChanged."
      }
    ],
    "functions": [
      {
        "name": "IsChecked",
        "signature": "bool IsChecked() const",
        "summary": "Returns true if the checkbox is currently in the Checked state.",
        "params": [],
        "blueprint": "Is Checked",
        "gotcha": "Read IsChecked() when clicking an 'Apply Settings' button, or bind OnCheckStateChanged for instant-apply toggles.",
        "snippetTitle": "Bind a VSync checkbox to UGameUserSettings",
        "snippet": "void UGraphicsMenu::NativeConstruct()\n{\n    Super::NativeConstruct();\n    if (UGameUserSettings* Settings = UGameUserSettings::GetGameUserSettings())\n    {\n        VSyncCheckBox->SetIsChecked(Settings->IsVSyncEnabled());\n        VSyncCheckBox->OnCheckStateChanged.AddDynamic(this, &UGraphicsMenu::HandleVSyncChanged);\n    }\n}"
      },
      {
        "name": "SetIsChecked",
        "signature": "void SetIsChecked(bool InIsChecked)",
        "summary": "Programmatically checks or unchecks the checkbox without firing OnCheckStateChanged.",
        "params": [
          [
            "InIsChecked",
            "True to check, false to uncheck."
          ]
        ],
        "blueprint": "Set Is Checked",
        "gotcha": "Because SetIsChecked() does NOT trigger OnCheckStateChanged, it is safe to call during menu initialization without causing recursive apply loops.",
        "snippetTitle": "Reset checkbox UI to default settings cleanly",
        "snippet": "VSyncCheckBox->SetIsChecked(true);\nSubtitlesCheckBox->SetIsChecked(true);"
      },
      {
        "name": "SetCheckedState",
        "signature": "void SetCheckedState(ECheckBoxState InCheckedState)",
        "summary": "Sets the explicit tri-state value (Unchecked, Checked, or Undetermined—useful for 'select all' filter headers).",
        "params": [
          [
            "InCheckedState",
            "Target ECheckBoxState enum value."
          ]
        ],
        "blueprint": "Set Checked State",
        "gotcha": "If you use Undetermined state, make sure the UndeterminedImage brush is assigned in WidgetStyle.",
        "snippetTitle": "Mark a parent filter checkbox as partially selected",
        "snippet": "AllFiltersCheckBox->SetCheckedState(ECheckBoxState::Undetermined);"
      },
      {
        "name": "GetCheckedState",
        "signature": "ECheckBoxState GetCheckedState() const",
        "summary": "Returns the exact ECheckBoxState enum (Unchecked, Checked, or Undetermined).",
        "params": [],
        "blueprint": "Get Checked State",
        "gotcha": "Prefer IsChecked() for simple booleans; use GetCheckedState() when tri-state selection matters.",
        "snippetTitle": "Apply VSync setting inside OnCheckStateChanged",
        "snippet": "void UGraphicsMenu::HandleVSyncChanged(bool bIsChecked)\n{\n    if (UGameUserSettings* Settings = UGameUserSettings::GetGameUserSettings())\n    {\n        Settings->SetVSyncEnabled(bIsChecked);\n        Settings->ApplySettings(false);\n    }\n}"
      }
    ]
  },
  {
    "name": "UEditableTextBox",
    "category": "Inventory, Drag-and-Drop & Interactive UI",
    "categoryId": "ui-inventory-widgets",
    "accent": "teal",
    "module": "UMG",
    "buildCs": "UMG",
    "include": "Components/EditableTextBox.h",
    "kind": "UWidget class",
    "inherits": [
      "UWidget",
      "UVisual",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Single-line text input box with background styling, placeholder hint text, password masking, and live change/commit delegates.",
    "overview": "UEditableTextBox is the standard UMG input field for character names, server IP addresses, lobby codes, inventory search bars, and chat input. It fires OnTextChanged on every keystroke and OnTextCommitted when the user presses Enter or clicks away.",
    "whenToUse": "Use UEditableTextBox for player naming screens, inventory search filters, chat boxes, lobby passwords, and save-slot naming.",
    "properties": [
      {
        "name": "Text",
        "type": "FText",
        "desc": "Current text content inside the input box."
      },
      {
        "name": "HintText",
        "type": "FText",
        "desc": "Muted placeholder text shown when the field is empty."
      },
      {
        "name": "IsPassword",
        "type": "bool",
        "desc": "Masks typed characters with bullets for private lobby passwords."
      },
      {
        "name": "OnTextCommitted",
        "type": "FOnEditableTextBoxCommittedEvent",
        "desc": "Fires with ETextCommit::Type (OnEnter, OnUserMovedFocus, OnCleared)."
      }
    ],
    "lifecycle": [
      {
        "name": "NativeConstruct()",
        "desc": "Bind OnTextChanged and OnTextCommitted delegates."
      }
    ],
    "functions": [
      {
        "name": "GetText",
        "signature": "FText GetText() const",
        "summary": "Returns the current localized FText typed by the player.",
        "params": [],
        "blueprint": "Get Text",
        "gotcha": "Trim leading/trailing whitespace with GetText().ToString().TrimStartAndEnd() before validating character names or join codes.",
        "snippetTitle": "Read and validate a player name on form submit",
        "snippet": "const FString CleanName = NameInputBox->GetText().ToString().TrimStartAndEnd();\nif (!CleanName.IsEmpty())\n{\n    PlayerState->ServerSetPlayerName(CleanName);\n}"
      },
      {
        "name": "SetText",
        "signature": "void SetText(FText InText)",
        "summary": "Replaces the box's text programmatically (for example clearing a chat input right after sending a message).",
        "params": [
          [
            "InText",
            "New FText to display (pass FText::GetEmpty() to clear)."
          ]
        ],
        "blueprint": "Set Text",
        "gotcha": "Calling SetText() programmatically inside OnTextChanged (e.g. enforcing max character length) should guard against re-entrant loops.",
        "snippetTitle": "Send a chat message on Enter and clear the input box",
        "snippet": "void UChatWidget::HandleChatCommitted(const FText& Text, ETextCommit::Type CommitMethod)\n{\n    if (CommitMethod == ETextCommit::OnEnter && !Text.IsEmpty())\n    {\n        SendChatMessage(Text.ToString());\n        ChatInputBox->SetText(FText::GetEmpty());\n    }\n}"
      },
      {
        "name": "SetHintText",
        "signature": "void SetHintText(FText InText)",
        "summary": "Updates the placeholder prompt text shown when the field is empty.",
        "params": [
          [
            "InText",
            "Localized placeholder prompt."
          ]
        ],
        "blueprint": "Set Hint Text",
        "gotcha": "Keep HintText short so it never clips on smaller 1280x720 or Steam Deck viewports.",
        "snippetTitle": "Set a localized search placeholder on an inventory filter",
        "snippet": "SearchTextBox->SetHintText(NSLOCTEXT(\"Inventory\", \"SearchHint\", \"Search items...\"));"
      },
      {
        "name": "SetError",
        "signature": "void SetError(FText InError)",
        "summary": "Displays an inline validation error tooltip/highlight on the text box (pass FText::GetEmpty() to clear the error).",
        "params": [
          [
            "InError",
            "Validation error message, or empty text to clear."
          ]
        ],
        "blueprint": "Set Error",
        "gotcha": "Clear the error inside OnTextChanged as soon as the player starts fixing their input.",
        "snippetTitle": "Show an inline validation error if a lobby code is too short",
        "snippet": "if (Code.Len() < 6)\n{\n    LobbyCodeBox->SetError(NSLOCTEXT(\"Lobby\", \"ShortCode\", \"Enter a 6-character lobby code\"));\n}\nelse\n{\n    LobbyCodeBox->SetError(FText::GetEmpty());\n}"
      }
    ]
  },
  {
    "name": "UComboBoxString",
    "category": "Inventory, Drag-and-Drop & Interactive UI",
    "categoryId": "ui-inventory-widgets",
    "accent": "teal",
    "module": "UMG",
    "buildCs": "UMG",
    "include": "Components/ComboBoxString.h",
    "kind": "UWidget class",
    "inherits": [
      "UWidget",
      "UVisual",
      "UObject"
    ],
    "children": [],
    "oneLiner": "Dropdown selector widget for screen resolutions, graphics quality presets, region pickers, and difficulty menus.",
    "overview": "UComboBoxString displays a clickable dropdown list of string options with built-in keyboard/gamepad navigation and an OnSelectionChanged delegate. It is the quickest way to wire up resolution selectors, anti-aliasing modes, or server-region dropdowns in a UMG settings menu.",
    "whenToUse": "Use UComboBoxString for fixed-choice dropdowns like Resolution, Window Mode, Graphics Quality, Language, or Region.",
    "properties": [
      {
        "name": "DefaultOptions",
        "type": "TArray<FString>",
        "desc": "Static options pre-populated in the UMG Designer."
      },
      {
        "name": "SelectedOption",
        "type": "FString",
        "desc": "Initially selected option string."
      },
      {
        "name": "OnSelectionChanged",
        "type": "FOnSelectionChangedEvent",
        "desc": "Fires with (FString SelectedItem, ESelectInfo::Type SelectionType) when the choice changes."
      }
    ],
    "lifecycle": [
      {
        "name": "NativeConstruct()",
        "desc": "Populate dynamic options (such as supported monitor resolutions) and bind OnSelectionChanged."
      }
    ],
    "functions": [
      {
        "name": "AddOption",
        "signature": "void AddOption(const FString& Option)",
        "summary": "Appends a selectable string option to the dropdown list.",
        "params": [
          [
            "Option",
            "Display string to add."
          ]
        ],
        "blueprint": "Add Option",
        "gotcha": "Call ClearOptions() before repopulating dynamic lists like monitor resolutions so options do not duplicate when reopening the menu.",
        "snippetTitle": "Populate a resolution dropdown from supported display modes",
        "snippet": "ResolutionCombo->ClearOptions();\nTArray<FIntPoint> Resolutions;\nUKismetSystemLibrary::GetSupportedFullscreenResolutions(Resolutions);\nfor (const FIntPoint& Res : Resolutions)\n{\n    ResolutionCombo->AddOption(FString::Printf(TEXT(\"%dx%d\"), Res.X, Res.Y));\n}"
      },
      {
        "name": "SetSelectedOption",
        "signature": "void SetSelectedOption(FString Option)",
        "summary": "Selects the matching option string in the dropdown and broadcasts OnSelectionChanged with ESelectInfo::Direct.",
        "params": [
          [
            "Option",
            "Exact string matching an existing option."
          ]
        ],
        "blueprint": "Set Selected Option",
        "gotcha": "Check SelectionType != ESelectInfo::Direct inside your OnSelectionChanged handler if you do not want programmatic initialization to re-apply settings!",
        "snippetTitle": "Ignore programmatic initialization inside OnSelectionChanged",
        "snippet": "void UGraphicsMenu::HandleQualityChanged(FString SelectedItem, ESelectInfo::Type SelectionType)\n{\n    if (SelectionType == ESelectInfo::Direct) return;\n    ApplyQualityPresetByIndex(QualityCombo->GetSelectedIndex());\n}"
      },
      {
        "name": "GetSelectedIndex",
        "signature": "int32 GetSelectedIndex() const",
        "summary": "Returns the zero-based index of the currently selected dropdown entry (or INDEX_NONE if nothing is selected).",
        "params": [],
        "blueprint": "Get Selected Index",
        "gotcha": "Using GetSelectedIndex() maps cleanly to 0..3 scalability tiers without brittle string comparisons.",
        "snippetTitle": "Sync a Graphics Quality dropdown with UGameUserSettings",
        "snippet": "QualityCombo->SetSelectedIndex(Settings->GetOverallScalabilityLevel());"
      },
      {
        "name": "ClearOptions",
        "signature": "void ClearOptions()",
        "summary": "Removes all options from the dropdown so you can rebuild it cleanly.",
        "params": [],
        "blueprint": "Clear Options",
        "gotcha": "After calling ClearOptions() and adding new items, call SetSelectedOption() or SetSelectedIndex(0) so the header does not stay blank.",
        "snippetTitle": "Rebuild a server region dropdown cleanly",
        "snippet": "RegionCombo->ClearOptions();\nfor (const FString& Region : AvailableRegions) { RegionCombo->AddOption(Region); }\nRegionCombo->SetSelectedIndex(0);"
      }
    ]
  }
];
