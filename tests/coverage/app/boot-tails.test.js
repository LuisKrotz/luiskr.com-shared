/**
 * @file boot-tails.test.js — coverage tails for src/app/boot.ts:
 * mountAppShell's initial-view arm (router.currentRoute set at mount) and
 * the document ResizeObserver callback that re-measures scroll state when
 * async content grows the page.
 */

import { afterEach, jest } from '@jest/globals'
import { mountAppShell } from '@/app/boot.js'
import router from '@core/router/router.js'
import { APP_CLASSES } from '@core/tokens/classes/app.js'
import { ANIMATION_DURATIONS } from '@core/tokens/motion/animation.js'
import { ROUTE_NAMES } from '@core/tokens/routes/names.js'
import { VIEW_TAGS } from '@core/tokens/elements/views.js'
import { POINTER_EVENTS, WINDOW_EVENTS } from '@core/tokens/events/dom.js'
import { STATE_STRINGS } from '@core/tokens/strings/state.js'

/** Timer flush — yields one macrotask so deferred boot callbacks run. */
const flush = (ms = 0) => new Promise((resolve) => setTimeout(resolve, ms))

describe('app boot tails', () => {
  afterEach(async () => {
    // mountAppShell arms intent-gated lazy component imports — release the
    // gate so they land inside this suite instead of racing a later file's
    // module registry or the quiet-window timer.
    window.dispatchEvent(new window.Event(POINTER_EVENTS.POINTERDOWN))
    await flush(10)
  })
  test('mountAppShell — resolves the boot view + re-measures on document growth', () => {
    // Capture the ResizeObserver callback so the body-growth path can be
    // driven deterministically instead of racing happy-dom's resize loop.
    const savedRO = globalThis.ResizeObserver
    const savedRaf = globalThis.requestAnimationFrame
    const rafCallbacks = []
    let roCb = null
    let observedEl = null

    globalThis.requestAnimationFrame = (cb) => {
      rafCallbacks.push(cb)

      return rafCallbacks.length
    }

    globalThis.ResizeObserver = class {
      constructor(cb) {
        roCb = cb
      }
      observe(el) {
        observedEl = el
      }
      unobserve() {}
      disconnect() {}
    }

    const c = {
      initInputListeners: jest.fn(),
      loadData: jest.fn(),
      subscribe: jest.fn(),
      $: jest.fn(() => null),
      addScopedListener: jest.fn(),
      _updateViewContent: jest.fn(),
      updateSectionTops: jest.fn(),
      checkScroll: jest.fn(),
      routeLoading: false,
      currentViewTag: null,
    }

    const prevRoute = router.currentRoute

    router.currentRoute = { view: VIEW_TAGS.VIEW_HOME }

    try {
      mountAppShell(c)

      // Initial view arm: the boot mounts the already-resolved route.
      expect(c.currentViewTag).toBe(VIEW_TAGS.VIEW_HOME)
      expect(c._updateViewContent).toHaveBeenCalled()
      expect(observedEl).toBe(document.body)

      // Document growth measures inside the post-layout observer delivery,
      // while the nav-affecting scroll write still coalesces into one rAF.
      const measureBaseline = c.updateSectionTops.mock.calls.length
      const scrollBaseline = c.checkScroll.mock.calls.length
      const rafBaseline = rafCallbacks.length

      roCb()
      roCb()

      expect(rafCallbacks).toHaveLength(rafBaseline + 1)
      expect(c.updateSectionTops).toHaveBeenCalledTimes(measureBaseline + 2)

      rafCallbacks[rafBaseline]()

      expect(c.updateSectionTops).toHaveBeenCalledTimes(measureBaseline + 2)
      expect(c.checkScroll).toHaveBeenCalledTimes(scrollBaseline + 1)
    } finally {
      router.currentRoute = prevRoute

      if (savedRO === undefined) delete globalThis.ResizeObserver
      else globalThis.ResizeObserver = savedRO

      if (savedRaf === undefined) delete globalThis.requestAnimationFrame
      else globalThis.requestAnimationFrame = savedRaf
    }
  })

  test('mountAppShell — skips a duplicate idle measure after the observer measured sections', async () => {
    const savedRO = globalThis.ResizeObserver
    const savedRic = window.requestIdleCallback

    delete globalThis.ResizeObserver

    window.requestIdleCallback = (cb) => {
      cb()

      return 1
    }

    const c = {
      initInputListeners: jest.fn(),
      loadData: jest.fn(),
      subscribe: jest.fn(),
      $: jest.fn(() => null),
      addScopedListener: jest.fn(),
      _updateViewContent: jest.fn(),
      updateSectionTops: jest.fn(),
      checkScroll: jest.fn(),
      routeLoading: false,
      currentViewTag: null,
      _sectionsMeasured: true,
    }

    const prevRoute = router.currentRoute

    router.currentRoute = null

    try {
      mountAppShell(c)

      await flush()

      expect(c.updateSectionTops).not.toHaveBeenCalled()
    } finally {
      router.currentRoute = prevRoute

      if (savedRO === undefined) delete globalThis.ResizeObserver
      else globalThis.ResizeObserver = savedRO

      if (savedRic === undefined) delete window.requestIdleCallback
      else window.requestIdleCallback = savedRic
    }
  })

  test('route subscriber — bar completes even when the view swap throws mid-notify', async () => {
    // Regression: the completion timer is armed BEFORE the view swap/data
    // fan-out, so an exception downstream (swallowed by router.notify) can
    // no longer leave the bar stuck in --active on first load.
    const pBar = document.createElement('div')

    pBar.className = APP_CLASSES.PROGRESS_BAR

    const c = {
      initInputListeners: jest.fn(),
      loadData: jest.fn(),
      subscribe: jest.fn(),
      $: jest.fn((sel) => (sel.includes(APP_CLASSES.PROGRESS_BAR) ? pBar : null)),
      addScopedListener: jest.fn(),
      _updateViewContent: jest.fn(() => {
        throw new Error('boom')
      }),
      updateSectionTops: jest.fn(),
      checkScroll: jest.fn(),
      routeLoading: false,
      currentViewTag: null,
    }

    const prevRoute = router.currentRoute

    router.currentRoute = null

    try {
      mountAppShell(c)

      router.notify({ name: ROUTE_NAMES.TERMS, view: VIEW_TAGS.VIEW_LEGAL, meta: {} }, null)

      expect(pBar.classList.contains(APP_CLASSES.PROGRESS_BAR_ACTIVE)).toBe(true)
      expect(c._updateViewContent).toHaveBeenCalled()

      await flush(ANIMATION_DURATIONS.ROUTE_DURATION + 50)

      expect(c.routeLoading).toBe(false)
      expect(pBar.classList.contains(APP_CLASSES.PROGRESS_BAR_DONE)).toBe(true)

      await flush(ANIMATION_DURATIONS.PROGRESS_BAR_RESET + 50)

      expect(pBar.classList.contains(APP_CLASSES.PROGRESS_BAR_DONE)).toBe(false)
    } finally {
      router.currentRoute = prevRoute
    }
  })

  test('?q= deep link — modal opens everywhere except surfaces hosting their own field', async () => {
    // On the /search view and the 404 the query seeds the in-page
    // <route-search> — opening the modal there would double the surface.
    const modal = { open: false }

    const c = () => ({
      initInputListeners: jest.fn(),
      loadData: jest.fn(),
      subscribe: jest.fn(),
      $: jest.fn(() => modal),
      addScopedListener: jest.fn(),
      _updateViewContent: jest.fn(),
      updateSectionTops: jest.fn(),
      checkScroll: jest.fn(),
      routeLoading: false,
      currentViewTag: null,
    })

    const prevRoute = router.currentRoute
    const prevUrl = window.location.href

    try {
      window.history.replaceState({}, '', '/?q=melissa')

      router.currentRoute = { name: ROUTE_NAMES.NOT_FOUND, view: VIEW_TAGS.VIEW_NOT_FOUND }
      mountAppShell(c())

      await flush(30)

      expect(modal.open).toBe(false)

      router.currentRoute = { name: ROUTE_NAMES.SEARCH, view: VIEW_TAGS.VIEW_SEARCH }
      mountAppShell(c())

      await flush(30)

      expect(modal.open).toBe(false)

      router.currentRoute = { name: ROUTE_NAMES.HOME, view: VIEW_TAGS.VIEW_HOME }
      mountAppShell(c())

      await flush(200)

      expect(modal.open).toBe(true)
    } finally {
      router.currentRoute = prevRoute
      window.history.replaceState({}, '', prevUrl)
    }
  })

  test('mountAppShell — defers the full media inventory until window load', () => {
    const readyState = Object.getOwnPropertyDescriptor(document, 'readyState')

    Object.defineProperty(document, 'readyState', {
      configurable: true,
      get: () => STATE_STRINGS.LOADING,
    })

    const c = {
      initInputListeners: jest.fn(),
      loadData: jest.fn(),
      subscribe: jest.fn(),
      $: jest.fn(() => null),
      addScopedListener: jest.fn(),
      _updateViewContent: jest.fn(),
      updateSectionTops: jest.fn(),
      checkScroll: jest.fn(),
      routeLoading: false,
      currentViewTag: null,
    }

    try {
      mountAppShell(c)
      window.dispatchEvent(new window.Event(WINDOW_EVENTS.LOAD))

      expect(c.loadData).toHaveBeenCalled()
    } finally {
      if (readyState) Object.defineProperty(document, 'readyState', readyState)
      else delete document.readyState
    }
  })

  test('mountAppShell — gpu-budget device skips the WebGL page backdrop', () => {
    const c = {
      initInputListeners: jest.fn(),
      loadData: jest.fn(),
      subscribe: jest.fn(),
      $: jest.fn(() => null),
      addScopedListener: jest.fn(),
      _updateViewContent: jest.fn(),
      updateSectionTops: jest.fn(),
      checkScroll: jest.fn(),
      routeLoading: false,
      currentViewTag: null,
      _pageBackdrop: null,
    }

    const prevRoute = router.currentRoute
    const prevMatchMedia = window.matchMedia

    router.currentRoute = null

    // GPU-budget surface (coarse pointer / <=1023px) — the mount gate
    // reads MEDIA_QUERIES.GPU_BUDGET, so the stub must answer for that
    // query rather than relying on the input-method field.
    window.matchMedia = jest.fn(() => ({ matches: true }))

    try {
      mountAppShell(c)

      expect(c._pageBackdrop).toBeNull()
    } finally {
      window.matchMedia = prevMatchMedia
      router.currentRoute = prevRoute
    }
  })

  test('mountAppShell — non-budget device mounts the backdrop; missing matchMedia also mounts', () => {
    const c = {
      initInputListeners: jest.fn(),
      loadData: jest.fn(),
      subscribe: jest.fn(),
      $: jest.fn(() => null),
      addScopedListener: jest.fn(),
      _updateViewContent: jest.fn(),
      updateSectionTops: jest.fn(),
      checkScroll: jest.fn(),
      routeLoading: false,
      currentViewTag: null,
      _pageBackdrop: null,
    }

    const c2 = {
      initInputListeners: jest.fn(),
      loadData: jest.fn(),
      subscribe: jest.fn(),
      $: jest.fn(() => null),
      addScopedListener: jest.fn(),
      _updateViewContent: jest.fn(),
      updateSectionTops: jest.fn(),
      checkScroll: jest.fn(),
      routeLoading: false,
      currentViewTag: null,
      _pageBackdrop: null,
    }

    const prevRoute = router.currentRoute
    const prevMatchMedia = window.matchMedia

    router.currentRoute = null

    // Fine-pointer >=1024px desktop — the budget query does not match, so
    // the ambient GL mount proceeds.
    window.matchMedia = jest.fn(() => ({ matches: false }))

    try {
      mountAppShell(c)

      expect(c._pageBackdrop).not.toBeNull()

      // Engines without matchMedia keep the desktop contract — the gate
      // only suppresses on a positive budget match.
      window.matchMedia = undefined
      mountAppShell(c2)

      expect(c2._pageBackdrop).not.toBeNull()
    } finally {
      window.matchMedia = prevMatchMedia
      router.currentRoute = prevRoute
    }
  })

  test('route subscriber — done lands on the live bar when the node was re-created mid-flight', async () => {
    // Regression: if a re-render swaps the progress-bar node between
    // nav-start and the completion tick, --done must land on the node the
    // user can actually see, not the detached one.
    const stale = document.createElement('div')
    const live = document.createElement('div')

    stale.className = `${APP_CLASSES.PROGRESS_BAR} ${APP_CLASSES.PROGRESS_BAR_ACTIVE}`
    live.className = `${APP_CLASSES.PROGRESS_BAR} ${APP_CLASSES.PROGRESS_BAR_ACTIVE}`

    let which = stale

    const c = {
      initInputListeners: jest.fn(),
      loadData: jest.fn(),
      subscribe: jest.fn(),
      $: jest.fn((sel) => (sel.includes(APP_CLASSES.PROGRESS_BAR) ? which : null)),
      addScopedListener: jest.fn(),
      _updateViewContent: jest.fn(() => {
        which = live
      }),
      updateSectionTops: jest.fn(),
      checkScroll: jest.fn(),
      routeLoading: false,
      currentViewTag: null,
    }

    const prevRoute = router.currentRoute

    router.currentRoute = null

    try {
      mountAppShell(c)

      router.notify({ name: ROUTE_NAMES.HOME, view: VIEW_TAGS.VIEW_HOME, meta: {} }, null)

      expect(stale.classList.contains(APP_CLASSES.PROGRESS_BAR_ACTIVE)).toBe(true)

      await flush(ANIMATION_DURATIONS.ROUTE_DURATION + 50)

      // The stale node never sees --done; the live replacement does.
      expect(stale.classList.contains(APP_CLASSES.PROGRESS_BAR_DONE)).toBe(false)
      expect(live.classList.contains(APP_CLASSES.PROGRESS_BAR_DONE)).toBe(true)
      expect(c.routeLoading).toBe(false)
    } finally {
      router.currentRoute = prevRoute
    }
  })
})
