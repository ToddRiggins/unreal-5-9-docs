// Wave 2 — UI & HUD (6 classes)
export const UI_HUD = [
  {
    name: 'UUserWidget',
    category: 'UI & HUD',
    categoryId: 'ui-hud',
    accent: 'teal',
    module: 'UMG',
    buildCs: 'UMG',
    include: 'Blueprint/UserWidget.h',
    kind: 'UObject class',
    inherits: ['UWidget', 'UVisual', 'UObject'],
    children: [],
    oneLiner: 'The base class for every UMG screen, HUD overlay, menu, and reusable UI panel you design in the Widget Blueprint editor.',
    overview: 'UUserWidget is the Unreal equivalent of a Unity Canvas prefab or a Godot Control scene. You lay out visual elements (buttons, text, bars, animations) in a Widget Blueprint, then optionally reparent it to a C++ UUserWidget subclass using meta=(BindWidget) UPROPERTY pointers so C++ can drive health bars, inventory lists, and button callbacks without fragile Blueprint bindings.',
    whenToUse: 'Use UUserWidget for almost all game UI: HUDs, pause menus, inventory grids, tooltips, and world-space health bars (via UWidgetComponent). Only drop down to raw Slate (SWidget) for custom editor tools or ultra-high-frequency procedural widgets.',
    properties: [
      { name: 'bIsFocusable', type: 'bool', desc: 'Deprecated direct field — use SetIsFocusable(true) when the widget should accept keyboard or gamepad focus.' },
      { name: 'WidgetTree', type: 'TObjectPtr<UWidgetTree>', desc: 'Owns the hierarchy of child UWidget instances constructed for this UserWidget.' },
      { name: 'ActiveSequencePlayers', type: 'TArray<TObjectPtr<UUMGSequencePlayer>>', desc: 'Currently playing UWidgetAnimation timeline players.' },
    ],
    lifecycle: [
      { name: 'NativeOnInitialized()', desc: 'Runs once when the widget is first created. Bind button OnClicked delegates here so they do not re-bind every time the widget is re-added to the viewport.' },
      { name: 'NativeConstruct()', desc: 'Runs every time the widget is added to the viewport or a parent panel. Refresh dynamic data and play intro animations here.' },
      { name: 'NativeDestruct()', desc: 'Runs when removed from parent. Unbind external gameplay delegates or stop looping UI sounds here.' },
    ],
    functions: [
      {
        name: 'CreateWidget (Template Helper)',
        signature: 'template <typename WidgetT = UUserWidget> WidgetT* CreateWidget(APlayerController* OwningPlayer, TSubclassOf<UUserWidget> UserWidgetClass)',
        summary: 'Instantiates a UUserWidget (usually a Widget Blueprint class) owned by a local APlayerController, UGameInstance, or UWorld.',
        params: [
          ['OwningPlayer', 'Local APlayerController that owns this widget (sets input routing and local player context).'],
          ['UserWidgetClass', 'TSubclassOf<UUserWidget> pointing to your WBP_HUD or custom subclass.'],
        ],
        blueprint: 'Create Widget',
        gotcha: 'Never call CreateWidget on a dedicated server — check IsLocalController() on your APlayerController first.',
        snippetTitle: 'Spawn a HUD widget from a local PlayerController',
        snippet: `if (IsLocalController() && HudWidgetClass)
{
    HudWidget = CreateWidget<UMyHudWidget>(this, HudWidgetClass);
    if (HudWidget)
    {
        HudWidget->AddToViewport(/*ZOrder=*/0);
    }
}`,
      },
      {
        name: 'AddToViewport / AddToPlayerScreen',
        signature: 'void AddToViewport(int32 ZOrder = 0)',
        summary: 'Attaches the widget to the game viewport so it renders on screen. Higher ZOrder values draw on top of lower ones.',
        params: [
          ['ZOrder', 'Layering order; higher integers draw in front (e.g. 0 for HUD, 10 for pause menu, 100 for modal dialogs).'],
        ],
        blueprint: 'Add to Viewport / Add to Player Screen',
        gotcha: 'In local split-screen multiplayer, use AddToPlayerScreen() instead of AddToViewport() so the widget stays inside that player\'s split-screen quadrant.',
        snippetTitle: 'Show a pause menu above the main HUD',
        snippet: `if (PauseMenuWidget && !PauseMenuWidget->IsInViewport())
{
    PauseMenuWidget->AddToViewport(/*ZOrder=*/20);
    FInputModeUIOnly Mode;
    Mode.SetWidgetToFocus(PauseMenuWidget->TakeWidget());
    GetOwningPlayer()->SetInputMode(Mode);
    GetOwningPlayer()->bShowMouseCursor = true;
}`,
      },
      {
        name: 'RemoveFromParent',
        signature: 'virtual void RemoveFromParent() override',
        summary: 'Detaches the widget from the viewport or its parent panel, triggering NativeDestruct() and allowing garbage collection once no UPROPERTY references remain.',
        params: [],
        blueprint: 'Remove from Parent',
        gotcha: 'Calling RemoveFromParent() does not immediately destroy the UObject if you still store it in a UPROPERTY pointer — you can re-add the same instance later.',
        snippetTitle: 'Close a modal popup and restore game input',
        snippet: `void UMyPauseMenu::CloseMenu()
{
    RemoveFromParent();
    if (APlayerController* PC = GetOwningPlayer())
    {
        PC->SetInputMode(FInputModeGameOnly());
        PC->bShowMouseCursor = false;
    }
}`,
      },
      {
        name: 'PlayAnimation',
        signature: 'UUMGSequencePlayer* PlayAnimation(UWidgetAnimation* InAnimation, float StartAtTime = 0.0f, int32 NumLoopsToPlay = 1, EUMGSequencePlayMode::Type PlayMode = EUMGSequencePlayMode::Forward, float PlaybackSpeed = 1.0f, bool bRestoreState = false)',
        summary: 'Plays a UMG timeline animation authored in the Widget Blueprint (bound in C++ via UPROPERTY(Transient, meta=(BindWidgetAnim))).',
        params: [
          ['InAnimation', 'Pointer to the bound UWidgetAnimation asset.'],
          ['StartAtTime', 'Offset in seconds from which playback begins.'],
          ['NumLoopsToPlay', 'Number of loops (pass 0 to loop infinitely).'],
          ['PlayMode', 'Forward, Reverse, or PingPong.'],
          ['PlaybackSpeed', 'Speed multiplier (1.0 = normal).'],
          ['bRestoreState', 'When true, resets animated properties when playback finishes.'],
        ],
        blueprint: 'Play Animation',
        gotcha: 'Always mark bound UWidgetAnimation pointers with the Transient UPROPERTY specifier alongside meta=(BindWidgetAnim).',
        snippetTitle: 'Flash a low-health pulse animation on damage',
        snippet: `// In header: UPROPERTY(Transient, meta=(BindWidgetAnim)) TObjectPtr<UWidgetAnimation> DamageFlashAnim;
void UMyHudWidget::PlayDamageFlash()
{
    if (DamageFlashAnim)
    {
        PlayAnimation(DamageFlashAnim, 0.f, 1, EUMGSequencePlayMode::Forward, 1.25f);
    }
}`,
      },
      {
        name: 'GetOwningPlayer / GetOwningPlayerPawn',
        signature: 'APlayerController* GetOwningPlayer() const',
        summary: 'Returns the local APlayerController (or its currently possessed APawn) that owns this widget.',
        params: [],
        blueprint: 'Get Owning Player / Get Owning Player Pawn',
        gotcha: 'GetOwningPlayerPawn() can return nullptr during respawn transitions or spectator mode — always null-check it.',
        snippetTitle: 'Read player health safely from a HUD widget',
        snippet: `if (APawn* Pawn = GetOwningPlayerPawn())
{
    if (UMyHealthComponent* Health = Pawn->FindComponentByClass<UMyHealthComponent>())
    {
        UpdateHealthBar(Health->GetHealthPercent());
    }
}`,
      },
    ],
  },
  {
    name: 'UWidget',
    category: 'UI & HUD',
    categoryId: 'ui-hud',
    accent: 'teal',
    module: 'UMG',
    buildCs: 'UMG',
    include: 'Components/Widget.h',
    kind: 'UObject class',
    inherits: ['UVisual', 'UObject'],
    children: ['UUserWidget', 'UButton', 'UTextBlock', 'UProgressBar'],
    oneLiner: 'Common base class for every UMG UI element, controlling visibility, opacity, enabled state, layout transforms, and focus.',
    overview: 'UWidget wraps a low-level Slate SWidget in a Blueprint- and Designer-friendly UObject. Every button, label, image, panel, and UserWidget inherits from UWidget, so learning its visibility, transform, and focus methods lets you manipulate any piece of your UI uniformly.',
    whenToUse: 'Use UWidget pointers when writing generic UI helpers (such as toggling visibility, fading opacity, or disabling a group of controls) without caring whether the target is a button, text block, or panel.',
    properties: [
      { name: 'Slot', type: 'TObjectPtr<UPanelSlot>', desc: 'Layout slot inside the parent panel (e.g. UCanvasPanelSlot, UHorizontalBoxSlot) controlling anchors, alignment, and padding.' },
      { name: 'RenderOpacity', type: 'float', desc: 'Alpha multiplier from 0.0 (transparent) to 1.0 (opaque) applied to this widget and its children.' },
      { name: 'bIsEnabled', type: 'bool', desc: 'When false, disables interaction and renders the widget in its disabled visual state.' },
    ],
    lifecycle: [
      { name: 'RebuildWidget()', desc: 'Creates the underlying Slate TSharedRef<SWidget> when the widget is constructed.' },
      { name: 'SynchronizeProperties()', desc: 'Pushes UPROPERTY values from the UWidget down to the live Slate widget (runs in both editor preview and runtime).' },
    ],
    functions: [
      {
        name: 'SetVisibility / GetVisibility',
        signature: 'virtual void SetVisibility(ESlateVisibility InVisibility)',
        summary: 'Controls whether the widget renders, occupies layout space, and intercepts mouse/touch hit tests.',
        params: [
          ['InVisibility', 'Visible, Collapsed (hidden + takes no layout space), Hidden (invisible + keeps layout space), HitTestInvisible, or SelfHitTestInvisible.'],
        ],
        blueprint: 'Set Visibility / Get Visibility',
        gotcha: 'Prefer SelfHitTestInvisible on HUD containers and decorative overlays so they do not accidentally block mouse clicks meant for the 3D world or buttons underneath.',
        snippetTitle: 'Show or collapse a boss health bar cleanly',
        snippet: `void UMyHudWidget::SetBossBarVisible(bool bShow)
{
    if (BossBarContainer)
    {
        BossBarContainer->SetVisibility(bShow ? ESlateVisibility::SelfHitTestInvisible : ESlateVisibility::Collapsed);
    }
}`,
      },
      {
        name: 'SetIsEnabled',
        signature: 'virtual void SetIsEnabled(bool bInIsEnabled)',
        summary: 'Enables or disables user interaction with this widget and its descendants.',
        params: [
          ['bInIsEnabled', 'True to allow clicks/focus; false to grey out and ignore input.'],
        ],
        blueprint: 'Set Is Enabled',
        gotcha: 'Disabling a parent panel disables all child buttons inside it without altering each child\'s own saved flag.',
        snippetTitle: 'Disable the Craft button when materials are insufficient',
        snippet: `if (CraftButton)
{
    CraftButton->SetIsEnabled(PlayerInventory->HasRequiredIngredients(SelectedRecipe));
}`,
      },
      {
        name: 'SetRenderOpacity',
        signature: 'void SetRenderOpacity(float InOpacity)',
        summary: 'Sets the visual transparency of the widget and all children without changing layout or hit-test visibility.',
        params: [
          ['InOpacity', 'Opacity value clamped between 0.0 and 1.0.'],
        ],
        blueprint: 'Set Render Opacity',
        gotcha: 'A widget with RenderOpacity == 0.0 still blocks mouse clicks if its Visibility is Visible — pair with Collapsed or HitTestInvisible when hiding.',
        snippetTitle: 'Fade a hit-marker reticle out over time',
        snippet: `HitMarkerAlpha = FMath::FInterpTo(HitMarkerAlpha, 0.f, DeltaTime, 10.f);
HitMarkerImage->SetRenderOpacity(HitMarkerAlpha);
if (HitMarkerAlpha <= 0.01f)
{
    HitMarkerImage->SetVisibility(ESlateVisibility::Collapsed);
}`,
      },
      {
        name: 'SetRenderTranslation',
        signature: 'void SetRenderTranslation(FVector2D Translation)',
        summary: 'Applies a GPU-friendly 2D pixel offset to the widget after layout, ideal for smooth sliding animations or screen-space markers.',
        params: [
          ['Translation', 'X/Y offset in Slate units (pixels at 1.0 DPI scale).'],
        ],
        blueprint: 'Set Render Translation',
        gotcha: 'Render transforms do not trigger expensive Slate layout recalculations, making them much faster than moving UCanvasPanelSlot positions every frame.',
        snippetTitle: 'Shake an invalid-input prompt horizontally',
        snippet: `const float ShakeX = FMath::Sin(Elapsed * 45.f) * 8.f * (1.f - Elapsed / 0.3f);
ErrorBanner->SetRenderTranslation(FVector2D(ShakeX, 0.f));`,
      },
      {
        name: 'SetFocus',
        signature: 'void SetFocus()',
        summary: 'Moves keyboard and gamepad UI navigation focus to this widget.',
        params: [],
        blueprint: 'Set Focus',
        gotcha: 'Call SetFocus() after the widget is added to the viewport and visible; focusing a Collapsed or non-focusable widget silently fails.',
        snippetTitle: 'Focus the Resume button automatically for gamepad users',
        snippet: `void UMyPauseMenu::NativeConstruct()
{
    Super::NativeConstruct();
    if (ResumeButton)
    {
        ResumeButton->SetFocus();
    }
}`,
      },
    ],
  },
  {
    name: 'UButton',
    category: 'UI & HUD',
    categoryId: 'ui-hud',
    accent: 'teal',
    module: 'UMG',
    buildCs: 'UMG',
    include: 'Components/Button.h',
    kind: 'UObject class',
    inherits: ['UContentWidget', 'UPanelWidget', 'UWidget', 'UVisual', 'UObject'],
    children: [],
    oneLiner: 'Clickable single-slot UMG button with Normal, Hovered, Pressed, and Disabled states and dynamic click/hover events.',
    overview: 'UButton is the standard interactive button in UMG. It holds a single child widget (usually a UTextBlock, UImage, or UHorizontalBox) and fires Blueprint-assignable delegates when clicked, pressed, released, hovered, or unhovered.',
    whenToUse: 'Use UButton for standard menus, inventory slots, and dialog actions. If you are shipping a cross-platform game with heavy gamepad navigation and reusable style presets, consider Epic\'s CommonUI plugin (UCommonButtonBase) on top of UMG.',
    properties: [
      { name: 'OnClicked', type: 'FOnButtonClickedEvent', desc: 'Dynamic multicast delegate fired when the button is clicked (press + release).' },
      { name: 'OnHovered / OnUnhovered', type: 'FOnButtonHoverEvent', desc: 'Delegates fired when the mouse cursor enters or leaves the button bounds.' },
      { name: 'WidgetStyle', type: 'FButtonStyle', desc: 'Brushes, padding, and sound effects for Normal, Hovered, Pressed, and Disabled states.' },
    ],
    lifecycle: [
      { name: 'OnClicked', desc: 'Bind with AddDynamic(this, &UMyWidget::HandleClick) inside NativeOnInitialized().' },
    ],
    functions: [
      {
        name: 'OnClicked.AddDynamic',
        signature: 'OnClicked.AddDynamic(UserObject, FuncName)',
        summary: 'Subscribes a UFUNCTION() callback on your UUserWidget to run whenever the player clicks or activates the button.',
        params: [
          ['UserObject', 'Pointer to the UObject receiving the callback (typically this).'],
          ['FuncName', 'Pointer to a parameterless UFUNCTION() method.'],
        ],
        blueprint: 'On Clicked (Event)',
        gotcha: 'The callback MUST be marked with UFUNCTION() — otherwise AddDynamic silently fails to invoke it at runtime.',
        snippetTitle: 'Bind a Start Game button in NativeOnInitialized',
        snippet: `void UMainMenuWidget::NativeOnInitialized()
{
    Super::NativeOnInitialized();
    if (StartButton)
    {
        StartButton->OnClicked.AddDynamic(this, &UMainMenuWidget::HandleStartClicked);
    }
}

void UMainMenuWidget::HandleStartClicked()
{
    UGameplayStatics::OpenLevel(this, FName("L_FirstLevel"));
}`,
      },
      {
        name: 'SetBackgroundColor',
        signature: 'void SetBackgroundColor(FLinearColor InBackgroundColor)',
        summary: 'Tints the button\'s background brush color at runtime without replacing the whole FButtonStyle.',
        params: [
          ['InBackgroundColor', 'Linear RGBA tint color.'],
        ],
        blueprint: 'Set Background Color',
        gotcha: 'FLinearColor uses 0.0–1.0 floats (not 0–255 bytes). Use FLinearColor::FromSRGBColor(FColor(...)) when converting hex/sRGB colors.',
        snippetTitle: 'Highlight an equipped loadout button',
        snippet: `SlotButton->SetBackgroundColor(bIsEquipped
    ? FLinearColor(0.12f, 0.75f, 0.45f, 1.f)
    : FLinearColor(0.15f, 0.17f, 0.22f, 1.f));`,
      },
      {
        name: 'SetClickMethod',
        signature: 'void SetClickMethod(EButtonClickMethod::Type InClickMethod)',
        summary: 'Chooses whether OnClicked fires on DownAndUp, MouseDown, or PreciseClick (useful for buttons inside scroll boxes).',
        params: [
          ['InClickMethod', 'DownAndUp (default), MouseDown (snappier action buttons), MouseUp, or PreciseClick (best inside UScrollBox).'],
        ],
        blueprint: 'Set Click Method',
        gotcha: 'Buttons inside a UScrollBox should use PreciseClick so dragging to scroll does not accidentally trigger a click.',
        snippetTitle: 'Make scrollable list buttons safe to drag',
        snippet: `ItemButton->SetClickMethod(EButtonClickMethod::PreciseClick);
ItemButton->SetTouchMethod(EButtonTouchMethod::PreciseTap);`,
      },
      {
        name: 'IsPressed',
        signature: 'bool IsPressed() const',
        summary: 'Returns true while the player is actively holding down the button.',
        params: [],
        blueprint: 'Is Pressed',
        gotcha: 'For hold-to-confirm mechanics, combine OnPressed / OnReleased with a timer instead of polling IsPressed() in Tick.',
        snippetTitle: 'Check button hold state before updating a prompt',
        snippet: `if (HoldToSalvageButton && HoldToSalvageButton->IsPressed())
{
    AdvanceSalvageProgress(DeltaTime);
}`,
      },
    ],
  },
  {
    name: 'UTextBlock',
    category: 'UI & HUD',
    categoryId: 'ui-hud',
    accent: 'teal',
    module: 'UMG',
    buildCs: 'UMG',
    include: 'Components/TextBlock.h',
    kind: 'UObject class',
    inherits: ['UTextLayoutWidget', 'UWidget', 'UVisual', 'UObject'],
    children: [],
    oneLiner: 'High-performance UMG text label for HUD counters, titles, tooltips, and localized dialogue.',
    overview: 'UTextBlock displays single-style localized FText with configurable font, outline, drop shadow, wrapping, and justification. It is the workhorse text element in UMG.',
    whenToUse: 'Use UTextBlock for all standard labels, ammo counters, names, and paragraphs that share one font/color. Use URichTextBlock when a single sentence needs mixed bold/colored words or inline controller button icons.',
    properties: [
      { name: 'Text', type: 'FText', desc: 'The displayed localized text.' },
      { name: 'ColorAndOpacity', type: 'FSlateColor', desc: 'Foreground text color and alpha.' },
      { name: 'Font', type: 'FSlateFontInfo', desc: 'Font family, typeface, size, and outline settings.' },
    ],
    lifecycle: [],
    functions: [
      {
        name: 'SetText',
        signature: 'virtual void SetText(FText InText)',
        summary: 'Updates the displayed text. Accepts localized FText (use FText::AsNumber or FText::Format for dynamic numbers).',
        params: [
          ['InText', 'New localized FText to display.'],
        ],
        blueprint: 'Set Text (Text)',
        gotcha: 'Avoid calling SetText every frame in Tick with unchanged values — update it only when your ammo, score, or health actually changes.',
        snippetTitle: 'Update an ammo counter using FText::Format',
        snippet: `void UMyHudWidget::SetAmmo(int32 Current, int32 Reserve)
{
    if (AmmoText)
    {
        AmmoText->SetText(FText::Format(
            NSLOCTEXT("HUD", "AmmoFmt", "{0} / {1}"),
            FText::AsNumber(Current),
            FText::AsNumber(Reserve)));
    }
}`,
      },
      {
        name: 'GetText',
        signature: 'FText GetText() const',
        summary: 'Returns the current FText displayed by the block.',
        params: [],
        blueprint: 'Get Text (Text)',
        gotcha: 'Keep authoritative game data in your gameplay classes or ViewModel rather than parsing strings back out of a UTextBlock.',
        snippetTitle: 'Log the current objective label',
        snippet: `UE_LOG(LogTemp, Log, TEXT("Active objective: %s"), *ObjectiveText->GetText().ToString());`,
      },
      {
        name: 'SetColorAndOpacity',
        signature: 'void SetColorAndOpacity(FSlateColor InColorAndOpacity)',
        summary: 'Changes the text color at runtime (for example, turning an ammo counter red when low).',
        params: [
          ['InColorAndOpacity', 'FSlateColor constructed from an FLinearColor or styling table.'],
        ],
        blueprint: 'Set Color and Opacity',
        gotcha: 'Wrap FLinearColor in FSlateColor(...) explicitly when passing to SetColorAndOpacity.',
        snippetTitle: 'Turn ammo text red when magazine is low',
        snippet: `const FLinearColor Color = (CurrentAmmo <= 5)
    ? FLinearColor(0.95f, 0.22f, 0.22f, 1.f)
    : FLinearColor::White;
AmmoText->SetColorAndOpacity(FSlateColor(Color));`,
      },
      {
        name: 'SetAutoWrapText',
        signature: 'void SetAutoWrapText(bool InAutoTextWrap)',
        summary: 'Enables or disables automatic word wrapping to fit the parent container\'s width.',
        params: [
          ['InAutoTextWrap', 'True to wrap onto multiple lines automatically.'],
        ],
        blueprint: 'Set Auto Wrap Text',
        gotcha: 'Wrapping only takes effect when the parent panel constrains width (such as a SizeBox or Fill slot).',
        snippetTitle: 'Enable word wrapping on a dynamic tooltip description',
        snippet: `TooltipBodyText->SetAutoWrapText(true);
TooltipBodyText->SetText(ItemData->Description);`,
      },
    ],
  },
  {
    name: 'UProgressBar',
    category: 'UI & HUD',
    categoryId: 'ui-hud',
    accent: 'teal',
    module: 'UMG',
    buildCs: 'UMG',
    include: 'Components/ProgressBar.h',
    kind: 'UObject class',
    inherits: ['UWidget', 'UVisual', 'UObject'],
    children: [],
    oneLiner: 'Fillable bar widget (0.0 to 1.0) for health, stamina, XP, cooldowns, and loading screens.',
    overview: 'UProgressBar renders a background brush and a fill brush clipped to a normalized percentage between 0.0 and 1.0. It supports horizontal, vertical, and center-out fill directions plus an indeterminate marquee mode for loading screens.',
    whenToUse: 'Use UProgressBar for linear bars (health, shields, casting bars, loading progress). For radial/circular cooldowns or custom shader effects, use a UImage driven by a UMaterialInstanceDynamic.',
    properties: [
      { name: 'Percent', type: 'float', desc: 'Normalized fill ratio in the range [0.0, 1.0].' },
      { name: 'FillColorAndOpacity', type: 'FLinearColor', desc: 'Tint color applied to the filled portion of the bar.' },
      { name: 'BarFillType', type: 'TEnumAsByte<EProgressBarFillType::Type>', desc: 'Fill direction (LeftToRight, RightToLeft, FillFromCenter, TopToBottom, BottomToTop).' },
    ],
    lifecycle: [],
    functions: [
      {
        name: 'SetPercent',
        signature: 'void SetPercent(float InPercent)',
        summary: 'Sets the bar\'s fill ratio between 0.0 (empty) and 1.0 (full).',
        params: [
          ['InPercent', 'Normalized progress value (0.0f to 1.0f).'],
        ],
        blueprint: 'Set Percent',
        gotcha: 'Always divide by MaxHealth with a zero-guard (MaxHealth > 0.f) and clamp with FMath::Clamp so NaN never breaks the fill.',
        snippetTitle: 'Update a health bar and shift color at critical HP',
        snippet: `void UMyHudWidget::SetHealth(float Current, float Max)
{
    const float Ratio = (Max > 0.f) ? FMath::Clamp(Current / Max, 0.f, 1.f) : 0.f;
    if (HealthBar)
    {
        HealthBar->SetPercent(Ratio);
        HealthBar->SetFillColorAndOpacity(Ratio < 0.25f
            ? FLinearColor(0.95f, 0.18f, 0.20f, 1.f)
            : FLinearColor(0.16f, 0.82f, 0.45f, 1.f));
    }
}`,
      },
      {
        name: 'GetPercent',
        signature: 'float GetPercent() const',
        summary: 'Returns the bar\'s current normalized fill value.',
        params: [],
        blueprint: 'Get Percent',
        gotcha: 'Useful for smoothly interpolating a delayed "damage trail" ghost bar toward the current HealthBar->GetPercent().',
        snippetTitle: 'Smoothly chase a delayed damage-trail bar',
        snippet: `const float Target = HealthBar->GetPercent();
const float Trail = FMath::FInterpTo(DamageTrailBar->GetPercent(), Target, DeltaTime, 4.f);
DamageTrailBar->SetPercent(Trail);`,
      },
      {
        name: 'SetFillColorAndOpacity',
        signature: 'void SetFillColorAndOpacity(FLinearColor InColor)',
        summary: 'Tints the bar\'s fill image dynamically at runtime.',
        params: [
          ['InColor', 'Linear RGBA tint color for the fill brush.'],
        ],
        blueprint: 'Set Fill Color and Opacity',
        gotcha: 'Use a white or light-grey Fill Image texture in WidgetStyle so SetFillColorAndOpacity tints accurately.',
        snippetTitle: 'Switch stamina bar color while exhausted',
        snippet: `StaminaBar->SetFillColorAndOpacity(bExhausted
    ? FLinearColor(0.95f, 0.55f, 0.10f, 1.f)
    : FLinearColor(0.20f, 0.78f, 0.96f, 1.f));`,
      },
      {
        name: 'SetIsMarquee',
        signature: 'void SetIsMarquee(bool InbIsMarquee)',
        summary: 'Toggles indeterminate sliding-bar animation when total progress is unknown (e.g., matchmaking or shader compilation).',
        params: [
          ['InbIsMarquee', 'True for indeterminate marquee mode; false for normal percentage mode.'],
        ],
        blueprint: 'Set Is Marquee',
        gotcha: 'Remember to turn marquee off once real percentage progress arrives.',
        snippetTitle: 'Show indeterminate progress while searching for a match',
        snippet: `MatchmakingBar->SetIsMarquee(true);`,
      },
    ],
  },
  {
    name: 'AHUD',
    category: 'UI & HUD',
    categoryId: 'ui-hud',
    accent: 'teal',
    module: 'Engine',
    buildCs: 'Engine',
    include: 'GameFramework/HUD.h',
    kind: 'AActor class',
    inherits: ['AActor', 'UObject'],
    children: [],
    oneLiner: 'Per-player client-side Actor owned by APlayerController for immediate-mode canvas drawing, RTS selection boxes, and coordinating UMG widgets.',
    overview: 'AHUD is spawned automatically on each local client by AGameModeBase::HUDClass and owned by APlayerController. While modern Unreal games draw most UI with UMG (UUserWidget), AHUD is still great as a central HUD manager (holding references to your main UUserWidget screens) and for ultra-fast immediate-mode 2D drawing like RTS marquee selection boxes, crosshairs, or custom debug overlays.',
    whenToUse: 'Use AHUD as the coordinator that creates and switches your UUserWidget layouts, or when you need fast immediate-mode 2D canvas drawing (crosshairs, RTS box selection, debug telemetry). Build interactive menus and HUD layouts in UUserWidget.',
    properties: [
      { name: 'PlayerOwner', type: 'TObjectPtr<APlayerController>', desc: 'The local APlayerController that owns this HUD actor.' },
      { name: 'Canvas', type: 'TObjectPtr<UCanvas>', desc: 'Valid only during DrawHUD(); provides 2D drawing primitives and viewport dimensions.' },
      { name: 'bShowHUD', type: 'uint8', desc: 'Master visibility toggle (can be toggled with the ShowHUD console command).' },
    ],
    lifecycle: [
      { name: 'BeginPlay()', desc: 'Great place to instantiate and add your root UUserWidget HUD overlay.' },
      { name: 'DrawHUD()', desc: 'Called every frame on the client when bShowHUD is true. Call DrawText/DrawRect/DrawLine only inside DrawHUD().' },
    ],
    functions: [
      {
        name: 'DrawHUD',
        signature: 'virtual void DrawHUD() override',
        summary: 'Per-frame client canvas callback where you draw immediate-mode 2D shapes, lines, textures, or RTS selection rectangles.',
        params: [],
        blueprint: 'Event Receive Draw HUD',
        gotcha: 'Always call Super::DrawHUD() first so the engine\'s built-in debug displays and hit boxes continue working.',
        snippetTitle: 'Draw a dynamic 2D center crosshair in DrawHUD',
        snippet: `void AMyGameHUD::DrawHUD()
{
    Super::DrawHUD();
    if (!Canvas) return;

    const float CX = Canvas->ClipX * 0.5f;
    const float CY = Canvas->ClipY * 0.5f;
    DrawLine(CX - 8.f, CY, CX + 8.f, CY, FLinearColor::White, 2.f);
    DrawLine(CX, CY - 8.f, CX, CY + 8.f, FLinearColor::White, 2.f);
}`,
      },
      {
        name: 'DrawRect / DrawText',
        signature: 'void DrawText(const FString& Text, FLinearColor TextColor, float ScreenX, float ScreenY, UFont* Font = nullptr, float Scale = 1.f, bool bScalePosition = false)',
        summary: 'Draws a colored rectangle or text string directly onto the HUD canvas during DrawHUD().',
        params: [
          ['Text', 'String to render.'],
          ['TextColor', 'RGBA color of the text.'],
          ['ScreenX / ScreenY', 'Top-left pixel coordinates in viewport space.'],
          ['Font', 'Optional UFont* (nullptr uses the engine default font).'],
          ['Scale', 'Text scale multiplier.'],
        ],
        blueprint: 'Draw Text / Draw Rect',
        gotcha: 'Only call DrawText/DrawRect inside DrawHUD() — Canvas is nullptr outside that frame callback.',
        snippetTitle: 'Render a lightweight debug speed readout',
        snippet: `if (APawn* Pawn = GetOwningPawn())
{
    const float Speed = Pawn->GetVelocity().Size();
    DrawText(FString::Printf(TEXT("Speed: %.0f cm/s"), Speed), FLinearColor::Yellow, 24.f, 24.f, nullptr, 1.3f);
}`,
      },
      {
        name: 'Project',
        signature: 'FVector Project(FVector Location, bool bClampToZeroPlane = true) const',
        summary: 'Projects a 3D world-space location into 2D screen pixel coordinates (X, Y) plus depth (Z > 0 means in front of camera).',
        params: [
          ['Location', 'World-space position to project.'],
          ['bClampToZeroPlane', 'Clamps points behind the camera when true.'],
        ],
        blueprint: 'Project',
        gotcha: 'Only valid inside DrawHUD() because it reads Canvas. Outside DrawHUD(), use APlayerController::ProjectWorldLocationToScreen().',
        snippetTitle: 'Draw a floating name tag over a target actor',
        snippet: `const FVector ScreenPos = Project(TargetActor->GetActorLocation() + FVector(0, 0, 110.f));
if (ScreenPos.Z > 0.f)
{
    DrawText(TargetActor->GetName(), FLinearColor::White, ScreenPos.X, ScreenPos.Y);
}`,
      },
      {
        name: 'GetActorsInSelectionRectangle',
        signature: 'template <typename ClassFilter> bool GetActorsInSelectionRectangle(const FVector2D& FirstPoint, const FVector2D& SecondPoint, TArray<ClassFilter*>& OutActors, bool bIncludeNonCollidingComponents = true, bool bActorMustBeFullyEnclosed = false)',
        summary: 'Finds all actors of a given class whose screen-projected bounds fall inside a 2D drag rectangle — built specifically for RTS unit selection.',
        params: [
          ['FirstPoint / SecondPoint', 'Opposite corners of the mouse drag box in viewport pixels.'],
          ['OutActors', 'Populated with matching actors inside the box.'],
          ['bIncludeNonCollidingComponents', 'Include visual-only components in bounds checks.'],
          ['bActorMustBeFullyEnclosed', 'If false, overlapping the box edge counts as selected.'],
        ],
        blueprint: 'Get Actors in Selection Rectangle',
        gotcha: 'Call this inside DrawHUD() when the player releases the marquee drag, then forward the resulting array to your PlayerController.',
        snippetTitle: 'Select all RTS units inside a marquee drag box',
        snippet: `TArray<AMyUnitCharacter*> SelectedUnits;
GetActorsInSelectionRectangle<AMyUnitCharacter>(DragStart, DragCurrent, SelectedUnits, false, false);`,
      },
    ],
  },
];
