/**
 * @file App.js
 * @description <app-root> — the application's shell custom element.
 *
 * Owns the persistent chrome around the routed <main> outlet:
 *   <app-nav>, <preferences-modal>, <lang-dialog>, <stats-hud>, the top
 *   progress bar, and #view-outlet which hosts the
 *   current route's view element (view-home, view-project, view-legal,
 *   view-not-found, view-space-playground).
 *
 * Responsibilities:
 *   - Locale data bootstrap: fetches APP / components / slugs nodes and
 *     pushes them into the store + child components (SWR pattern).
 *   - Router wiring: swaps the view element on navigation with a
 *     fade-out/fade-in transition (skipped under reduced motion).
 *   - Scroll tracking: measures #about / #contact positions and feeds
 *     active-section state to the nav (drives its --on-dark variant).
 *   - Modal scroll-lock: applies the iOS-safe fixed-position technique on
 *     <main> while a modal is open and restores scroll on close.
 *   - Input-method detection (pointer vs touch) for :hover-less devices.
 *   - Theme listener: re-applies THEME.SYSTEM when the OS scheme changes.
 */

import { SECTIONS } from '@core/tokens/base.js'
import { A11Y_CLASSES } from '@core/tokens/classes/a11y.js'
import { APP_CLASSES } from '@core/tokens/classes/app.js'
import { NAV_UI_KEYS } from '@core/tokens/data/ui-keys.js'
import { COMPONENT_TAGS } from '@core/tokens/elements/components.js'
import { VIEW_TAGS } from '@core/tokens/elements/views.js'
import { APP_IDS } from '@core/tokens/ids/app.js'
import { CHAR_STRINGS } from '@core/tokens/strings/chars.js'
import { h } from '@core/jsx.js'
import { appText } from '@core/locale/ui-text.js'
import { BaseComponent } from '@core/Component.js'
import store from '@core/store.js'
import router from '@core/router/router.js'
import type { IntroLoader } from '@core/utils/canvas/loaders/intro-loader.js'
import type { PageBackdropWebGL } from '@core/utils/canvas/loaders/page-backdrop-webgl.js'
import { mountAppShell } from './app/boot.js'
import { loadAppData } from './app/data.js'
import { initAppInputListeners } from './app/input.js'
import { updateAppModalState } from './app/modal.js'
import { checkAppScroll, updateAppSectionTops } from './app/scroll.js'
import type { AppNavEl, AppTranslations, PrefModalEl } from './app/types.js'
import { flipAppView, updateAppViewContent } from './app/view.js'
import type { RouteDescriptor } from '@core/router/router.js'
import { applyAnimationDesc } from '@core/utils/a11y/animation-desc.js'
import { ANIMATION_IDS } from '@core/tokens/data/animation-ids.js'

// Route depth: home = 0, all other views = 1

import appStyles from '@core/sass/components/shell/app.scss?tiers'
import '@website/components/nav/AppNav.js'

/**
 * Application shell element. Extends the shared BaseComponent (shadow DOM,
 * scoped listeners, store subscription, _updateDom re-render pipeline).
 */
export class AppRoot extends BaseComponent {
  // The locale's APP dictionary — fanned out to nav/pref children.
  translations: AppTranslations | null = null
  // Drives the top progress bar while a route swap is in flight.
  routeLoading = false
  // Which home anchor the scroll position is inside (home/about/contact).
  activeSection: string = SECTIONS.HOME
  // True within 200px of document bottom — nav forces dark-mode styling.
  onBottom = false
  // Tag name of the routed view element inside #view-outlet.
  currentViewTag: string = router.currentRoute?.view || VIEW_TAGS.VIEW_HOME
  // Scroll positions of the #about / #contact markers (fallback values
  // until updateSectionTops() can measure the live view).
  _aboutTop = 600
  _contactTop = 1500
  _sectionsMeasured = false
  _lastMeasureAttempt = 0
  /** Cached document height — refreshed by updateSectionTops on body resize. */
  _scrollH = 0
  _loadedLang: string | null = null
  _introLoader: IntroLoader | null = null
  /** Dithered WebGL lobe field behind every route — null until boot mounts it. */
  _pageBackdrop: PageBackdropWebGL | null = null
  /** Watches document height so onBottom/activeSection never go stale. */
  _docObserver: ResizeObserver | null = null
  /** Pending rAF coalescing burst scroll events into one checkScroll per frame. */
  _scrollRaf = 0
  /** Pending rAF coalescing document-growth observer notifications out of the ResizeObserver task. */
  _docRaf = 0
  /**
   * Singleton-scope subscription disposers armed by mountAppShell —
   * router.subscribe and the cyrillic-font store subscriber live on
   * module singletons, so their unsubscribe handles must be drained on
   * disconnect or every dead AppRoot stays reachable through them.
   */
  _bootCleanups: Array<() => void> = []

  constructor() {
    super(appStyles)
  }

  /** Current modal descriptor from the store ({ open, class, transform }). */
  get modal() {
    return store.getters.getModal()
  }

  /** Active locale code (en, pt, gl, …). */
  get locale() {
    return store.getters.getLang()
  }

  /**
   * Lifecycle: runs once when <app-root> connects to the DOM.
   * Applies persisted preferences, boots data loading, wires the router
   * subscription, scroll/resize/theme listeners, and lazily imports the
   * modal/dialog/HUD chunks so they aren't on the critical path.
   */
  override onMounted() {
    mountAppShell(this)
  }

  /** Lifecycle: releases the intro loader, page backdrop + document observer when the element disconnects. */
  override onDestroy() {
    this._introLoader?.destroy()

    this._pageBackdrop?.destroy()

    this._pageBackdrop = null

    this._docObserver?.disconnect()

    this._bootCleanups.forEach((dispose) => dispose())

    this._bootCleanups = []

    if (this._scrollRaf) {
      cancelAnimationFrame(this._scrollRaf)

      this._scrollRaf = 0
    }

    cancelAnimationFrame(this._docRaf)

    this._docRaf = 0
  }

  /**
   * Store-subscription callback: reloads locale data when the language
   * changes and re-applies modal open/close state to the shell.
   */
  override onStoreUpdate() {
    const currentLocale = store.getters.getLang()

    // A locale swap invalidates every cached translation — refetch the
    // new locale's nodes. The _loadedLang guard skips the first store
    // fire (before loadData has ever run — nothing to invalidate).
    if (this._loadedLang && this._loadedLang !== currentLocale) {
      this.loadData()
    }

    // Update modal class on the root wrapper imperatively (no full DOM wipe)
    this._updateModalState()
  }

  /**
   * Syncs modal state into the DOM without a full re-render:
   *   - toggles .modal-open on <html>/<body> (locks scroll via CSS)
   *   - copies the modal's modifier class onto the app wrapper
   *   - applies the iOS Safari scroll-lock: <main> becomes position:fixed
   *     at -scrollY so the page can't rubber-band behind the dialog
   *   - restores the scroll offset when the modal closes
   */
  _updateModalState() {
    updateAppModalState(this)
  }

  /**
   * Tracks the input method ('pointer' vs 'touch') in the store so styles
   * can suppress sticky hover states on touch devices. Prefers the unified
   * PointerEvent API, falls back to touchstart/mousedown.
   * Also blocks the context menu and drag on media elements (portfolio
   * imagery shouldn't be right-click-saved or dragged).
   */
  initInputListeners() {
    initAppInputListeners(this)
  }

  /**
   * Loads the locale's translation nodes (APP, slugs, components) via the
   * static-first SWR layer and pushes them into the store + already-mounted
   * children. Skips nodes already cached for the current locale.
   */
  loadData() {
    loadAppData(this)
  }

  /**
   * Measures the document offsets of the #about and #contact section markers
   * inside the home view's shadow DOM (deepQuerySelector pierces it) and
   * records whether both existed — a partial measure keeps
   * _sectionsMeasured false so checkScroll retries lazily.
   */
  updateSectionTops() {
    updateAppSectionTops(this)
  }

  /**
   * Scroll handler: computes near-bottom state and the active home section
   * (home/about/contact) from measured tops, then pushes both to <app-nav>
   * so it can switch to the --on-dark variant over the dark contact band.
   * No-ops on non-home routes except still feeding the nav its state.
   */
  checkScroll() {
    checkAppScroll(this)
  }

  /**
   * Reconciles #view-outlet with the target route's view tag. If the same
   * view type is already mounted (e.g. project→project), delegates to its
   * onRouteParamChange instead of remounting; otherwise flips the view.
   */
  _updateViewContent(to?: RouteDescriptor, _from?: RouteDescriptor | null) {
    updateAppViewContent(this, to, _from)
  }

  /**
   * Swaps the outlet's child for a new route view element. Dynamically
   * imports the route chunk first (each route is a separate lazy chunk),
   * then cross-fades: .page-fade-out on the outgoing view, swap after
   * 350ms, .page-fade-in on the incoming one. Reduced motion and
   * first-mount take the instant-swap path.
   */
  async _flipToView(outlet: Element, _to?: RouteDescriptor) {
    return flipAppView(this, outlet, _to)
  }

  /**
   * JSX template: persistent chrome + routed outlet. The view tag is a
   * dynamic component (CurrentView = this.currentViewTag).
   */
  override render() {
    // The open modal's modifier class lands on the wrapper (empty when
    // no modal is open — the CSS gate keys off its presence).
    const modalClass = this.modal?.class || CHAR_STRINGS.EMPTY

    // Tag-name constants bound to locals — the JSX transform emits
    // createElement(tag) so each custom element reads as a component.
    const AppNav = COMPONENT_TAGS.APP_NAV
    const PreferencesModal = COMPONENT_TAGS.PREFERENCES_MODAL
    const LangDialog = COMPONENT_TAGS.LANG_DIALOG
    const SearchModal = COMPONENT_TAGS.SEARCH_MODAL
    const StatsHud = COMPONENT_TAGS.STATS_HUD

    // The routed view — a dynamic tag name (e.g. 'view-home') resolved
    // per render, so route changes re-render to a different element.
    const CurrentView = this.currentViewTag

    return (
      <div data-app-wrapper className={modalClass}>
        <div
          className={`${APP_CLASSES.PROGRESS_BAR} ${this.routeLoading ? APP_CLASSES.PROGRESS_BAR_ACTIVE : CHAR_STRINGS.EMPTY}`}
        />

        {/* Keyboard skip-nav — first focusable node in the shell; hidden
            until :focus, jumps to the routed <main>. Lives in THIS shadow
            tree: a #fragment link can only resolve an id inside its own
            root, so a skip link inside <app-nav>'s shadow could never
            reach #main-content (axe skip-link + real keyboard jump). The
            labelled <nav> wrapper puts it inside a landmark — bare nodes
            outside landmarks trip aria_content_in_landmark — and a nav
            (not header) keeps the composed page to a single banner: the
            light-DOM shell's header. The skip-text label keeps this nav
            uniquely named next to the site-title and menu navs. */}
        <nav aria-label={appText(NAV_UI_KEYS.SKIP) as string}>
          <a
            className={A11Y_CLASSES.SKIP_LINK}
            href={`${CHAR_STRINGS.HASH}${APP_IDS.MAIN_CONTENT}`}
          >
            {appText(NAV_UI_KEYS.SKIP) as string}
          </a>
        </nav>

        <AppNav />

        <PreferencesModal />
        <LangDialog />
        <SearchModal />

        <main id={APP_IDS.MAIN_CONTENT} tabIndex={CHAR_STRINGS.MINUS_ONE}>
          <div id={APP_IDS.VIEW_OUTLET}>
            <CurrentView />
          </div>
        </main>

        <StatsHud />
      </div>
    )
  }

  /** Lifecycle: after each re-render, re-pushes translations and modal state into children. */
  override onUpdated() {
    // Push the loaded locale dictionary into each chrome child — the
    // children hold no fetch of their own; the shell owns the data.
    const nav = this.$<AppNavEl>(COMPONENT_TAGS.APP_NAV)

    if (nav) nav.translations = this.translations

    // The preferences modal takes only its own sub-tree of the dict.
    const pref = this.$<PrefModalEl>(COMPONENT_TAGS.PREFERENCES_MODAL)

    if (pref) {
      pref.pref = this.translations?.pref
    }

    // Re-apply the modal open/close side effects against the fresh DOM.
    this._updateModalState()

    // The route progress bar is recreated per render — re-bind its
    // animation description against the fresh node (idempotent).
    const pBar = this.$(`.${APP_CLASSES.PROGRESS_BAR}`)
    if (pBar) applyAnimationDesc(pBar as Element, ANIMATION_IDS.PROGRESS_BAR)
  }
}

// Register <app-root> — the registry guard tolerates double-evaluation
// (HMR, duplicated chunk inclusion) by skipping a re-define, which
// would throw InvalidStateError on the same tag name.
if (!customElements.get(COMPONENT_TAGS.APP_ROOT)) {
  customElements.define(COMPONENT_TAGS.APP_ROOT, AppRoot)
}
