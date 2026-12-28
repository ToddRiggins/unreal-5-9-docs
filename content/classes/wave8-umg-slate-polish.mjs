// Wave 8 — UMG Polish & Custom Slate Widgets (10 classes)
// Note: SCompoundWidget, SLeafWidget, and STextBlock were already documented in earlier waves,
// so this wave adds SVerticalBox, SHorizontalBox, and UBackgroundBlur in their place.
export const WAVE8_UMG_SLATE_POLISH = [
  {
    name: 'URichTextBlock',
    category: 'UMG Polish & Custom Slate Widgets',
    categoryId: 'wave8-umg-slate-polish',
    accent: 'teal',
    module: 'UMG',
    buildCs: 'UMG',
    include: 'Components/RichTextBlock.h',
    kind: 'UTextLayoutWidget subclass',
    inherits: ['UTextLayoutWidget', 'UWidget', 'UVisual', 'UObject'],
    children: ['UCommonRichTextBlock'],
    oneLiner: 'Text widget that supports inline markup such as <Bold> and <Red>, styled by a Rich Text Style data table.',
    overview: 'A normal UTextBlock draws all of its text with one style. URichTextBlock reads simple markup tags inside the text and applies different styles, images, or custom decorators per run. Styles live in a data table whose rows are FRichTextStyleRow (a text style, and optionally brushes). This is how games show colored keywords, inline icons like a coin or key, and highlighted numbers in dialogue, tooltips, and tutorials.',
    whenToUse: 'Use URichTextBlock when one piece of text needs mixed formatting: colored item names, inline button icons, bold warnings, or clickable links handled by decorators.',
    properties: [
      { name: 'Text', type: 'FText', desc: 'The text to display, which may contain markup tags such as <Bold>text</>.' },
      { name: 'TextStyleSet', type: 'TObjectPtr<UDataTable>', desc: 'Data table of FRichTextStyleRow rows that define each named style.' },
      { name: 'DefaultTextStyleOverride', type: 'FTextBlockStyle', desc: 'Optional override for the default style used by untagged text.' },
      { name: 'Decorators', type: 'TArray<TSubclassOf<URichTextBlockDecorator>>', desc: 'Decorator classes that add custom tags, such as inline images.' },
    ],
    lifecycle: [],
    functions: [
      {
        name: 'SetText',
        signature: 'virtual void SetText(const FText& InText)',
        summary: 'Sets the rich text, parsing any markup tags using the style set and decorators.',
        params: [['InText (const FText&)', 'New text, optionally containing markup.']],
        blueprint: 'Set Text (Rich Text Block)',
        gotcha: 'Tags must match row names in the style set. An unknown tag is shown as plain text instead of being styled.',
        snippetTitle: 'Show a pickup message with a highlighted item name',
        snippet: `UPROPERTY(meta = (BindWidget))
TObjectPtr<URichTextBlock> PickupText;

void UHUDWidget::ShowPickup(const FText& ItemName, int32 Count)
{
    const FText Line = FText::Format(
        NSLOCTEXT("HUD", "Pickup", "Picked up <Gold>{0}</> x{1}"), ItemName, Count);
    PickupText->SetText(Line);
}`,
      },
      {
        name: 'GetText',
        signature: 'FText GetText() const',
        summary: 'Returns the current rich text, including markup tags.',
        params: [],
        blueprint: 'Get Text',
        gotcha: 'The returned text still contains markup; strip tags yourself if you need plain text.',
        snippetTitle: 'Log the current rich text source',
        snippet: `UE_LOG(LogTemp, Log, TEXT("Rich text: %s"), *PickupText->GetText().ToString());`,
      },
      {
        name: 'SetTextStyleSet',
        signature: 'void SetTextStyleSet(UDataTable* NewTextStyleSet)',
        summary: 'Swaps the data table that defines the named styles.',
        params: [['NewTextStyleSet (UDataTable*)', 'Data table with FRichTextStyleRow rows.']],
        blueprint: 'Set Text Style Set',
        gotcha: 'The table row struct must be Rich Text Style Row, otherwise the styles are ignored.',
        snippetTitle: 'Switch to a high-contrast style table for accessibility',
        snippet: `if (bHighContrast && HighContrastStyles)
{
    DialogueText->SetTextStyleSet(HighContrastStyles);
}`,
      },
      {
        name: 'RefreshTextLayout',
        signature: 'void RefreshTextLayout()',
        summary: 'Forces the rich text layout to rebuild, for example after changing decorator data.',
        params: [],
        blueprint: 'Refresh Text Layout',
        gotcha: 'Usually not needed after SetText(); call it only when external style data changed.',
        snippetTitle: 'Refresh after changing a decorator setting',
        snippet: `DialogueText->RefreshTextLayout();`,
      },
    ],
    related: ['UTextBlock', 'UDataTable', 'UWidgetAnimation'],
  },
  {
    name: 'URetainerBox',
    category: 'UMG Polish & Custom Slate Widgets',
    categoryId: 'wave8-umg-slate-polish',
    accent: 'teal',
    module: 'UMG',
    buildCs: 'UMG',
    include: 'Components/RetainerBox.h',
    kind: 'UContentWidget subclass',
    inherits: ['UContentWidget', 'UPanelWidget', 'UWidget', 'UVisual', 'UObject'],
    children: [],
    oneLiner: 'Container that renders its child widgets into a render target so they can be drawn less often or passed through a UI material.',
    overview: 'URetainerBox draws its content into an off-screen render target and then draws that texture on screen. Because the content is cached as a texture, it can be updated at a lower rate (Phase / Phase Count) and it can be processed by a UI material for effects such as blur, desaturation, dissolve, or scanlines.',
    whenToUse: 'Use a retainer box for expensive UI that rarely changes (a large static panel), or to apply a post-process style material to a whole widget subtree.',
    properties: [
      { name: 'bRetainRender', type: 'bool', desc: 'Enables rendering through the retained render target.' },
      { name: 'RenderOnInvalidation', type: 'bool', desc: 'Only re-render the content when it is invalidated.' },
      { name: 'Phase / PhaseCount', type: 'int32', desc: 'Spread updates across frames: render when FrameNumber % PhaseCount == Phase.' },
      { name: 'EffectMaterial', type: 'TObjectPtr<UMaterialInterface>', desc: 'UI material applied to the retained texture.' },
      { name: 'TextureParameter', type: 'FName', desc: 'Texture parameter in the effect material that receives the retained texture.' },
    ],
    lifecycle: [],
    functions: [
      {
        name: 'RequestRender',
        signature: 'void RequestRender()',
        summary: 'Requests that the retained content be redrawn on the next frame.',
        params: [],
        blueprint: 'Request Render',
        gotcha: 'Needed when Render On Invalidation is on and something changed that UMG did not detect.',
        snippetTitle: 'Redraw a retained minimap after updating its markers',
        snippet: `MinimapMarkers->UpdateMarkers();
MinimapRetainer->RequestRender();`,
      },
      {
        name: 'SetEffectMaterial',
        signature: 'void SetEffectMaterial(UMaterialInterface* InEffectMaterial)',
        summary: 'Sets the UI material used to draw the retained texture.',
        params: [['InEffectMaterial (UMaterialInterface*)', 'Material in the User Interface domain.']],
        blueprint: 'Set Effect Material',
        gotcha: 'The material must sample the texture parameter named by TextureParameter (default "Texture").',
        snippetTitle: 'Apply a grayscale effect to a disabled menu panel',
        snippet: `MenuRetainer->SetEffectMaterial(bMenuEnabled ? nullptr : GrayscaleUIMaterial);`,
      },
      {
        name: 'GetEffectMaterial',
        signature: 'UMaterialInstanceDynamic* GetEffectMaterial() const',
        summary: 'Returns a dynamic material instance of the effect material so you can animate its parameters.',
        params: [],
        blueprint: 'Get Effect Material',
        gotcha: 'Returns nullptr if no effect material is set.',
        snippetTitle: 'Animate a dissolve parameter on the retained UI',
        snippet: `if (UMaterialInstanceDynamic* MID = PauseRetainer->GetEffectMaterial())
{
    MID->SetScalarParameterValue(TEXT("Dissolve"), DissolveAlpha);
    PauseRetainer->RequestRender();
}`,
      },
    ],
    related: ['UInvalidationBox', 'UBackgroundBlur', 'UMaterialInstanceDynamic'],
  },
  {
    name: 'UInvalidationBox',
    category: 'UMG Polish & Custom Slate Widgets',
    categoryId: 'wave8-umg-slate-polish',
    accent: 'teal',
    module: 'UMG',
    buildCs: 'UMG',
    include: 'Components/InvalidationBox.h',
    kind: 'UContentWidget subclass',
    inherits: ['UContentWidget', 'UPanelWidget', 'UWidget', 'UVisual', 'UObject'],
    children: [],
    oneLiner: 'Container that caches the painted output of its children and only repaints them when something actually changes.',
    overview: 'Every frame, UMG normally walks and paints widgets. UInvalidationBox caches the draw elements of its children. As long as nothing inside changes (no text, visibility, or layout change), the cached result is reused, which saves CPU time in Slate. When a child changes, the cache is invalidated and rebuilt.',
    whenToUse: 'Wrap complex HUD panels whose contents change rarely, such as an inventory grid or a settings page, to reduce UI tick and paint cost.',
    properties: [
      { name: 'bCanCache', type: 'bool', desc: 'Whether caching is enabled. Turn it off to debug invalidation problems.' },
    ],
    lifecycle: [],
    functions: [
      {
        name: 'InvalidateCache',
        signature: 'void InvalidateCache()',
        summary: 'Marks the cached content dirty so it is repainted.',
        params: [],
        blueprint: 'Invalidate Cache',
        gotcha: 'Custom-painted content that changes without going through UMG properties may need a manual invalidation.',
        snippetTitle: 'Force a repaint after custom drawing changes',
        snippet: `CustomRadarBox->InvalidateCache();`,
      },
      {
        name: 'SetCanCache',
        signature: 'void SetCanCache(bool bCanCache)',
        summary: 'Enables or disables caching for this box.',
        params: [['bCanCache (bool)', 'True to cache child painting.']],
        blueprint: 'Set Can Cache',
        gotcha: 'If content animates every frame, caching gives no benefit and can add overhead.',
        snippetTitle: 'Disable caching while a panel animates',
        snippet: `InventoryInvalidation->SetCanCache(!bIsAnimating);`,
      },
      {
        name: 'GetCanCache',
        signature: 'bool GetCanCache() const',
        summary: 'Returns whether caching is currently enabled.',
        params: [],
        blueprint: 'Get Can Cache',
        gotcha: 'Use Stat Slate and Widget Reflector to confirm caching actually helps.',
        snippetTitle: 'Log caching state',
        snippet: `UE_LOG(LogTemp, Log, TEXT("Inventory cache: %s"), InventoryInvalidation->GetCanCache() ? TEXT("on") : TEXT("off"));`,
      },
    ],
    related: ['URetainerBox', 'UUserWidget', 'UWidget'],
  },
  {
    name: 'UMenuAnchor',
    category: 'UMG Polish & Custom Slate Widgets',
    categoryId: 'wave8-umg-slate-polish',
    accent: 'teal',
    module: 'UMG',
    buildCs: 'UMG',
    include: 'Components/MenuAnchor.h',
    kind: 'UContentWidget subclass',
    inherits: ['UContentWidget', 'UPanelWidget', 'UWidget', 'UVisual', 'UObject'],
    children: [],
    oneLiner: 'Widget that opens a popup menu or dropdown next to its content, such as a context menu or combo list.',
    overview: 'UMenuAnchor wraps one child widget (for example a button) and can open a popup placed relative to it. The popup content comes from the OnGetMenuContent event (Bind the "Get Menu Content" delegate), or from a Menu Class set in the Details panel. Placement options put the menu below, above, to the side, or centered.',
    whenToUse: 'Use it for dropdown selectors, right-click context menus, inventory item action menus, and tooltips that behave like popups.',
    properties: [
      { name: 'MenuClass', type: 'TSubclassOf<UUserWidget>', desc: 'Widget class spawned as the popup content if no delegate is bound.' },
      { name: 'OnGetUserMenuContentEvent', type: 'FGetWidget', desc: 'Delegate that returns the widget to show as the menu.' },
      { name: 'Placement', type: 'TEnumAsByte<EMenuPlacement>', desc: 'Where the popup appears relative to the anchor.' },
      { name: 'bFitInWindow', type: 'bool', desc: 'Repositions the popup so it stays inside the window.' },
    ],
    lifecycle: [],
    functions: [
      {
        name: 'Open',
        signature: 'void Open(bool bFocusMenu)',
        summary: 'Opens the popup menu.',
        params: [['bFocusMenu (bool)', 'Give keyboard/gamepad focus to the menu content.']],
        blueprint: 'Open',
        gotcha: 'If neither Menu Class nor the Get Menu Content event provides a widget, nothing appears.',
        snippetTitle: 'Open an item context menu and focus it for gamepad use',
        snippet: `void UInventorySlotWidget::OnRightClicked()
{
    ItemMenuAnchor->Open(true);
}`,
      },
      {
        name: 'Close',
        signature: 'void Close()',
        summary: 'Closes the popup menu if it is open.',
        params: [],
        blueprint: 'Close',
        gotcha: 'Close the menu after an action is chosen so it does not stay on screen.',
        snippetTitle: 'Close the menu after choosing Drop',
        snippet: `void UItemMenuWidget::OnDropClicked()
{
    OwnerSlot->ItemMenuAnchor->Close();
    OwnerSlot->DropItem();
}`,
      },
      {
        name: 'IsOpen',
        signature: 'bool IsOpen() const',
        summary: 'Returns true if the popup is currently open.',
        params: [],
        blueprint: 'Is Open',
        gotcha: 'Use it to toggle: open when closed, close when open.',
        snippetTitle: 'Toggle a dropdown',
        snippet: `if (DropdownAnchor->IsOpen())
{
    DropdownAnchor->Close();
}
else
{
    DropdownAnchor->Open(false);
}`,
      },
      {
        name: 'ToggleOpen',
        signature: 'void ToggleOpen(bool bFocusOnOpen)',
        summary: 'Opens the menu if closed, or closes it if open.',
        params: [['bFocusOnOpen (bool)', 'Focus the menu when opening.']],
        blueprint: 'Toggle Open',
        gotcha: 'Bind this to the anchor button\'s OnClicked event.',
        snippetTitle: 'Toggle the options dropdown from its button',
        snippet: `OptionsAnchor->ToggleOpen(true);`,
      },
    ],
    related: ['UButton', 'UComboBoxString', 'UUserWidget'],
  },
  {
    name: 'UExpandableArea',
    category: 'UMG Polish & Custom Slate Widgets',
    categoryId: 'wave8-umg-slate-polish',
    accent: 'teal',
    module: 'UMG',
    buildCs: 'UMG',
    include: 'Components/ExpandableArea.h',
    kind: 'UWidget subclass with named slots',
    inherits: ['UWidget', 'UVisual', 'UObject'],
    children: [],
    oneLiner: 'Collapsible section with a clickable header and a body that expands or collapses.',
    overview: 'UExpandableArea has two named slots: Header Content and Body. Clicking the header toggles whether the body is visible. It is useful for settings groups, quest logs, codex entries, and editor-style panels where the player can hide details.',
    whenToUse: 'Use expandable areas to organize long menus into collapsible groups.',
    properties: [
      { name: 'bIsExpanded', type: 'bool', desc: 'Whether the body is currently shown.' },
      { name: 'HeaderContent', type: 'TObjectPtr<UWidget>', desc: 'Named slot widget shown in the clickable header.' },
      { name: 'BodyContent', type: 'TObjectPtr<UWidget>', desc: 'Named slot widget shown when expanded.' },
      { name: 'MaxHeight', type: 'float', desc: 'Maximum height of the body area (0 means unlimited).' },
      { name: 'OnExpansionChanged', type: 'FOnExpandableAreaExpansionChanged', desc: 'Event fired when the area expands or collapses.' },
    ],
    lifecycle: [],
    functions: [
      {
        name: 'SetIsExpanded',
        signature: 'void SetIsExpanded(bool bIsExpanded)',
        summary: 'Expands or collapses the area.',
        params: [['bIsExpanded (bool)', 'True to show the body.']],
        blueprint: 'Set Is Expanded',
        gotcha: 'Set the initial state in the Designer or on construct so players see the intended default.',
        snippetTitle: 'Expand the advanced settings section',
        snippet: `AdvancedSettingsArea->SetIsExpanded(true);`,
      },
      {
        name: 'GetIsExpanded',
        signature: 'bool GetIsExpanded() const',
        summary: 'Returns whether the area is expanded.',
        params: [],
        blueprint: 'Get Is Expanded',
        gotcha: 'Read this when saving UI preferences.',
        snippetTitle: 'Remember which codex sections were open',
        snippet: `Settings->bCodexLoreExpanded = LoreArea->GetIsExpanded();`,
      },
      {
        name: 'SetIsExpanded_Animated',
        signature: 'void SetIsExpanded_Animated(bool bIsExpanded)',
        summary: 'Expands or collapses the area with an animation.',
        params: [['bIsExpanded (bool)', 'True to animate open.']],
        blueprint: 'Set Is Expanded Animated',
        gotcha: 'Animated changes take time; do not read layout sizes immediately afterwards.',
        snippetTitle: 'Animate a quest category open',
        snippet: `QuestCategoryArea->SetIsExpanded_Animated(!QuestCategoryArea->GetIsExpanded());`,
      },
    ],
    related: ['UVerticalBox', 'UBorder', 'UWidgetSwitcher'],
  },
  {
    name: 'UWidgetLayoutLibrary',
    category: 'UMG Polish & Custom Slate Widgets',
    categoryId: 'wave8-umg-slate-polish',
    accent: 'teal',
    module: 'UMG',
    buildCs: 'UMG',
    include: 'Blueprint/WidgetLayoutLibrary.h',
    kind: 'UBlueprintFunctionLibrary',
    inherits: ['UBlueprintFunctionLibrary', 'UObject'],
    children: [],
    oneLiner: 'Static helpers for viewport size and scale, mouse position, DPI, and projecting world locations to widget positions.',
    overview: 'UWidgetLayoutLibrary collects common UI layout queries: viewport size and scale, mouse position on the viewport, slot accessors (Canvas, Grid, Horizontal Box, Vertical Box, Overlay, and others), and ProjectWorldLocationToWidgetPosition, which converts a 3D world location into a 2D position on the player\'s screen widget space. That projection is the standard way to place floating nameplates, damage numbers, and objective markers.',
    whenToUse: 'Use it to position widgets over actors in the world, to read viewport size for responsive layouts, or to get slot objects in C++.',
    properties: [],
    lifecycle: [],
    functions: [
      {
        name: 'ProjectWorldLocationToWidgetPosition',
        signature: 'static bool ProjectWorldLocationToWidgetPosition(APlayerController* PlayerController, FVector WorldLocation, FVector2D& ScreenPosition, bool bPlayerViewportRelative)',
        summary: 'Projects a world location to a widget-space screen position, accounting for DPI scale.',
        params: [
          ['PlayerController (APlayerController*)', 'The local player controller.'],
          ['WorldLocation (FVector)', 'World position to project.'],
          ['ScreenPosition (FVector2D&)', 'Receives the widget-space position.'],
          ['bPlayerViewportRelative (bool)', 'Make the result relative to the player viewport.'],
        ],
        blueprint: 'Project World Location to Widget Position',
        gotcha: 'Returns false when the location is behind the camera. Hide the marker in that case.',
        snippetTitle: 'Place a nameplate above an enemy',
        snippet: `#include "Blueprint/WidgetLayoutLibrary.h"
#include "Components/CanvasPanelSlot.h"

FVector2D ScreenPos;
const FVector HeadLocation = Enemy->GetActorLocation() + FVector(0, 0, 110);
if (UWidgetLayoutLibrary::ProjectWorldLocationToWidgetPosition(PC, HeadLocation, ScreenPos, false))
{
    Nameplate->SetVisibility(ESlateVisibility::HitTestInvisible);
    if (UCanvasPanelSlot* CanvasSlot = Cast<UCanvasPanelSlot>(Nameplate->Slot))
    {
        CanvasSlot->SetPosition(ScreenPos);
    }
}
else
{
    Nameplate->SetVisibility(ESlateVisibility::Collapsed);
}`,
      },
      {
        name: 'GetViewportScale',
        signature: 'static float GetViewportScale(const UObject* WorldContextObject)',
        summary: 'Returns the current DPI scale applied to the viewport UI.',
        params: [['WorldContextObject (const UObject*)', 'Any object that can find the world.']],
        blueprint: 'Get Viewport Scale',
        gotcha: 'Pixel positions and widget (slate unit) positions differ by this scale.',
        snippetTitle: 'Convert a pixel distance to widget units',
        snippet: `const float Scale = UWidgetLayoutLibrary::GetViewportScale(this);
const float WidgetUnits = PixelDistance / FMath::Max(Scale, KINDA_SMALL_NUMBER);`,
      },
      {
        name: 'GetViewportSize',
        signature: 'static FVector2D GetViewportSize(UObject* WorldContextObject)',
        summary: 'Returns the viewport size in pixels.',
        params: [['WorldContextObject (UObject*)', 'Any object that can find the world.']],
        blueprint: 'Get Viewport Size',
        gotcha: 'In split-screen, this is the full viewport, not the player\'s sub-rectangle.',
        snippetTitle: 'Check for an ultrawide display',
        snippet: `const FVector2D Size = UWidgetLayoutLibrary::GetViewportSize(this);
const bool bUltrawide = Size.Y > 0.f && (Size.X / Size.Y) > 2.0f;`,
      },
      {
        name: 'SlotAsCanvasSlot',
        signature: 'static UCanvasPanelSlot* SlotAsCanvasSlot(UWidget* Widget)',
        summary: 'Returns the widget\'s slot as a canvas panel slot, or nullptr if it is not in a canvas panel.',
        params: [['Widget (UWidget*)', 'Widget whose slot you want.']],
        blueprint: 'Slot as Canvas Slot',
        gotcha: 'Only works when the widget\'s parent is a Canvas Panel.',
        snippetTitle: 'Move a widget inside a canvas',
        snippet: `if (UCanvasPanelSlot* CanvasSlot = UWidgetLayoutLibrary::SlotAsCanvasSlot(Crosshair))
{
    CanvasSlot->SetPosition(FVector2D(0.f, RecoilOffset));
}`,
      },
    ],
    related: ['UCanvasPanelSlot', 'UWidgetBlueprintLibrary', 'UUserWidget'],
  },
  {
    name: 'SVerticalBox',
    category: 'UMG Polish & Custom Slate Widgets',
    categoryId: 'wave8-umg-slate-polish',
    accent: 'teal',
    module: 'SlateCore',
    buildCs: 'SlateCore',
    include: 'Widgets/SBoxPanel.h',
    kind: 'Slate panel widget (C++)',
    inherits: ['SBoxPanel', 'SPanel', 'SWidget'],
    children: [],
    oneLiner: 'Slate panel that stacks child widgets vertically, the C++ equivalent of UMG\'s Vertical Box.',
    overview: 'SVerticalBox is a core Slate layout panel. You add children with +SVerticalBox::Slot(), then choose AutoHeight (size to content) or FillHeight (share remaining space), plus padding and alignment. Custom Slate widgets built from SCompoundWidget usually arrange their content with SVerticalBox and SHorizontalBox.',
    whenToUse: 'Use SVerticalBox inside custom Slate widgets or editor tools when you build UI directly in C++ instead of the UMG Designer.',
    properties: [],
    lifecycle: [],
    functions: [
      {
        name: 'AddSlot',
        signature: 'SVerticalBox::FScopedWidgetSlotArguments AddSlot()',
        summary: 'Adds a new slot to the bottom of the box and returns slot arguments for chaining.',
        params: [],
        blueprint: 'Slate C++ only',
        gotcha: 'Usually written with the declarative syntax +SVerticalBox::Slot() inside Construct().',
        snippetTitle: 'Stack a title and a button vertically',
        snippet: `#include "Widgets/SBoxPanel.h"
#include "Widgets/Text/STextBlock.h"
#include "Widgets/Input/SButton.h"

TSharedRef<SVerticalBox> Menu = SNew(SVerticalBox)
    + SVerticalBox::Slot()
    .AutoHeight()
    .Padding(8.f)
    [
        SNew(STextBlock).Text(NSLOCTEXT("Menu", "Title", "Paused"))
    ]
    + SVerticalBox::Slot()
    .AutoHeight()
    .Padding(8.f)
    [
        SNew(SButton).Text(NSLOCTEXT("Menu", "Resume", "Resume"))
    ];`,
      },
      {
        name: 'InsertSlot',
        signature: 'SVerticalBox::FScopedWidgetSlotArguments InsertSlot(int32 Index = INDEX_NONE)',
        summary: 'Inserts a new slot at a specific index instead of appending it at the bottom.',
        params: [['Index (int32)', 'Position to insert the new slot at.']],
        blueprint: 'Slate C++ only',
        gotcha: 'Indices shift when slots are added or removed, so do not cache slot indices across rebuilds.',
        snippetTitle: 'Insert a warning row at the top of a menu',
        snippet: `Menu->InsertSlot(0).AutoHeight().Padding(8.f)
[
    SNew(STextBlock).Text(NSLOCTEXT("Menu", "Warning", "Unsaved changes"))
];`,
      },
      {
        name: 'GetSlot',
        signature: 'const SVerticalBox::FSlot& GetSlot(int32 SlotIndex) const',
        summary: 'Returns the slot at the given index so you can read or change its size rule, padding, or alignment.',
        params: [['SlotIndex (int32)', 'Index of the slot.']],
        blueprint: 'Slate C++ only',
        gotcha: 'SlotIndex must be between 0 and the number of slots minus one.',
        snippetTitle: 'Inspect the first slot of a vertical box',
        snippet: `const SVerticalBox::FSlot& FirstSlot = Menu->GetSlot(0);
UE_LOG(LogTemp, Log, TEXT("First slot widget: %s"), *FirstSlot.GetWidget()->ToString());`,
      },
    ],
    related: ['SHorizontalBox', 'SCompoundWidget', 'UVerticalBox'],
  },
  {
    name: 'SHorizontalBox',
    category: 'UMG Polish & Custom Slate Widgets',
    categoryId: 'wave8-umg-slate-polish',
    accent: 'teal',
    module: 'SlateCore',
    buildCs: 'SlateCore',
    include: 'Widgets/SBoxPanel.h',
    kind: 'Slate panel widget (C++)',
    inherits: ['SBoxPanel', 'SPanel', 'SWidget'],
    children: [],
    oneLiner: 'Slate panel that places child widgets side by side, the C++ equivalent of UMG\'s Horizontal Box.',
    overview: 'SHorizontalBox lays out children left to right. Each slot can be AutoWidth (fit its content) or FillWidth (share remaining width), with padding and horizontal/vertical alignment. Combine it with SVerticalBox to build rows and columns in custom Slate widgets.',
    whenToUse: 'Use SHorizontalBox for rows such as an icon next to a label, a toolbar, or a label/value pair in a custom Slate widget.',
    properties: [],
    lifecycle: [],
    functions: [
      {
        name: 'AddSlot',
        signature: 'SHorizontalBox::FScopedWidgetSlotArguments AddSlot()',
        summary: 'Adds a new slot to the right end of the box.',
        params: [],
        blueprint: 'Slate C++ only',
        gotcha: 'FillWidth takes a weight; AutoWidth ignores weights and uses the child\'s desired size.',
        snippetTitle: 'Place an icon beside a label',
        snippet: `TSharedRef<SHorizontalBox> Row = SNew(SHorizontalBox)
    + SHorizontalBox::Slot()
    .AutoWidth()
    .VAlign(VAlign_Center)
    .Padding(4.f)
    [
        SNew(SImage).Image(CoinBrush)
    ]
    + SHorizontalBox::Slot()
    .FillWidth(1.f)
    .VAlign(VAlign_Center)
    [
        SNew(STextBlock).Text(CoinCountText)
    ];`,
      },
      {
        name: 'InsertSlot',
        signature: 'SHorizontalBox::FScopedWidgetSlotArguments InsertSlot(int32 Index = INDEX_NONE)',
        summary: 'Inserts a slot at a specific index.',
        params: [['Index (int32)', 'Position to insert at.']],
        blueprint: 'Slate C++ only',
        gotcha: 'Indices shift when slots are removed.',
        snippetTitle: 'Insert a new toolbar button at the start',
        snippet: `Toolbar->InsertSlot(0).AutoWidth()[ SNew(SButton).Text(NewLabel) ];`,
      },
      {
        name: 'GetSlot',
        signature: 'const SHorizontalBox::FSlot& GetSlot(int32 SlotIndex) const',
        summary: 'Returns the slot at the given index so you can adjust its width rule, padding, or alignment.',
        params: [['SlotIndex (int32)', 'Index of the slot.']],
        blueprint: 'Slate C++ only',
        gotcha: 'SlotIndex must be a valid slot index.',
        snippetTitle: 'Read the widget in the first toolbar slot',
        snippet: `const SHorizontalBox::FSlot& First = Toolbar->GetSlot(0);
First.GetWidget()->SetVisibility(EVisibility::Collapsed);`,
      },
    ],
    related: ['SVerticalBox', 'SCompoundWidget', 'UHorizontalBox'],
  },
  {
    name: 'UBackgroundBlur',
    category: 'UMG Polish & Custom Slate Widgets',
    categoryId: 'wave8-umg-slate-polish',
    accent: 'teal',
    module: 'UMG',
    buildCs: 'UMG',
    include: 'Components/BackgroundBlur.h',
    kind: 'UContentWidget subclass',
    inherits: ['UContentWidget', 'UPanelWidget', 'UWidget', 'UVisual', 'UObject'],
    children: [],
    oneLiner: 'Container that blurs the scene behind it, giving menus a frosted-glass look.',
    overview: 'UBackgroundBlur blurs whatever has already been rendered behind the widget, including the 3D scene and widgets drawn earlier. Its child content is drawn on top unblurred. Blur Strength and Blur Radius control the look, and Corner Radius rounds the blurred rectangle.',
    whenToUse: 'Use it behind pause menus, dialogue boxes, and modal popups to separate UI from a busy game scene.',
    properties: [
      { name: 'BlurStrength', type: 'float', desc: 'Strength of the blur applied behind the widget.' },
      { name: 'BlurRadius', type: 'int32', desc: 'Blur kernel radius in pixels (when not computed automatically).' },
      { name: 'bApplyAlphaToBlur', type: 'bool', desc: 'Modulate blur strength by the widget\'s alpha, useful for fades.' },
      { name: 'CornerRadius', type: 'FVector4', desc: 'Corner radii for a rounded blurred rectangle.' },
      { name: 'Padding', type: 'FMargin', desc: 'Padding between the blur area and its content.' },
    ],
    lifecycle: [],
    functions: [
      {
        name: 'SetBlurStrength',
        signature: 'void SetBlurStrength(float InStrength)',
        summary: 'Sets the blur strength.',
        params: [['InStrength (float)', 'New blur strength.']],
        blueprint: 'Set Blur Strength',
        gotcha: 'Blur is a post-process style pass and costs GPU time, especially at high radius.',
        snippetTitle: 'Fade blur in with a pause menu',
        snippet: `void UPauseMenuWidget::SetPauseFade(float Alpha)
{
    PauseBlur->SetRenderOpacity(Alpha);
    PauseBlur->SetBlurStrength(FMath::Lerp(0.f, 12.f, Alpha));
}`,
      },
      {
        name: 'SetBlurRadius',
        signature: 'void SetBlurRadius(int32 InBlurRadius)',
        summary: 'Sets the blur radius in pixels.',
        params: [['InBlurRadius (int32)', 'Kernel radius.']],
        blueprint: 'Set Blur Radius',
        gotcha: 'If Override Auto Radius Calculation is off, the radius is derived from strength.',
        snippetTitle: 'Use a stronger radius for a modal dialog',
        snippet: `DialogBlur->SetBlurRadius(16);`,
      },
      {
        name: 'SetApplyAlphaToBlur',
        signature: 'void SetApplyAlphaToBlur(bool bInApplyAlphaToBlur)',
        summary: 'Controls whether widget opacity also scales the blur strength.',
        params: [['bInApplyAlphaToBlur (bool)', 'True to fade blur with alpha.']],
        blueprint: 'Set Apply Alpha to Blur',
        gotcha: 'Without this, fading opacity fades the content but the blur can stay at full strength.',
        snippetTitle: 'Make blur fade together with the menu',
        snippet: `PauseBlur->SetApplyAlphaToBlur(true);`,
      },
    ],
    related: ['URetainerBox', 'UBorder', 'UOverlay'],
  },
  {
    name: 'FReply',
    category: 'UMG Polish & Custom Slate Widgets',
    categoryId: 'wave8-umg-slate-polish',
    accent: 'teal',
    module: 'SlateCore',
    buildCs: 'SlateCore',
    include: 'Input/Reply.h',
    kind: 'Slate input result struct',
    inherits: ['TReplyBase<FReply>', 'FReplyBase'],
    children: [],
    oneLiner: 'Return value of Slate input handlers that says whether the event was handled and requests focus, capture, or drag actions.',
    overview: 'When you override input handlers in a custom Slate widget, such as OnMouseButtonDown, OnKeyDown, or OnDragDetected, you return an FReply. FReply::Handled() tells Slate the event was consumed so it does not bubble to parent widgets; FReply::Unhandled() lets it continue. You can chain requests such as CaptureMouse, SetUserFocus, DetectDrag, or BeginDragDrop.',
    whenToUse: 'Return FReply from every Slate input override in custom widgets, and when a UMG widget overrides NativeOnMouseButtonDown or similar native events.',
    properties: [],
    lifecycle: [],
    functions: [
      {
        name: 'Handled',
        signature: 'static FReply Handled()',
        summary: 'Creates a reply saying the event was handled.',
        params: [],
        blueprint: 'Slate C++ only',
        gotcha: 'Returning Handled() stops the event from reaching widgets behind yours.',
        snippetTitle: 'Consume a left click in a custom widget',
        snippet: `#include "Input/Reply.h"

FReply SCardWidget::OnMouseButtonDown(const FGeometry& MyGeometry, const FPointerEvent& MouseEvent)
{
    if (MouseEvent.GetEffectingButton() == EKeys::LeftMouseButton)
    {
        OnCardClicked.ExecuteIfBound();
        return FReply::Handled();
    }
    return FReply::Unhandled();
}`,
      },
      {
        name: 'Unhandled',
        signature: 'static FReply Unhandled()',
        summary: 'Creates a reply saying the event was not handled, so Slate continues routing it.',
        params: [],
        blueprint: 'Slate C++ only',
        gotcha: 'Return Unhandled() for inputs your widget does not care about, otherwise you can block game input.',
        snippetTitle: 'Ignore right clicks',
        snippet: `return FReply::Unhandled();`,
      },
      {
        name: 'CaptureMouse',
        signature: 'FReply& CaptureMouse(TSharedRef<SWidget> InMouseCaptor)',
        summary: 'Requests that the given widget capture the mouse until it is released.',
        params: [['InMouseCaptor (TSharedRef<SWidget>)', 'Widget that should receive mouse events.']],
        blueprint: 'Slate C++ only',
        gotcha: 'Pair it with ReleaseMouseCapture() on mouse up, or the widget keeps receiving mouse moves.',
        snippetTitle: 'Start dragging a slider handle',
        snippet: `return FReply::Handled().CaptureMouse(SharedThis(this));`,
      },
      {
        name: 'DetectDrag',
        signature: 'FReply& DetectDrag(const TSharedRef<SWidget>& DetectDragInMe, FKey DragKey)',
        summary: 'Asks Slate to watch for a drag starting with the given key, which later triggers OnDragDetected.',
        params: [
          ['DetectDragInMe (const TSharedRef<SWidget>&)', 'Widget that wants to detect the drag.'],
          ['DragKey (FKey)', 'Mouse button that starts the drag.'],
        ],
        blueprint: 'Slate C++ only',
        gotcha: 'Drag detection waits until the pointer moves past a threshold.',
        snippetTitle: 'Allow an inventory item to be dragged',
        snippet: `return FReply::Handled().DetectDrag(SharedThis(this), EKeys::LeftMouseButton);`,
      },
    ],
    related: ['SCompoundWidget', 'SLeafWidget', 'SWidget', 'UDragDropOperation'],
  },
];
