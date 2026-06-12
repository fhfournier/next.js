export type RouterTransitionType = 'push' | 'replace' | 'traverse'

export type RouterTransitionPrefetch =
  | 'hit-route'
  | 'hit-shell'
  | 'miss'
  | 'none'

export type RouterTransitionPrefetchIntent = 'full' | 'auto' | 'none'

export type RouterTransitionStartEvent = {
  id: string
  timestamp: number
}

export type RouterTransitionCommitEvent = RouterTransitionStartEvent & {
  routes: string[]
  previousRoutes: string[]
  prefetch: RouterTransitionPrefetch
  prefetchIntent: RouterTransitionPrefetchIntent
}

export type ClientInstrumentationHooks = {
  onRouterTransitionStart?: (
    url: string,
    navigationType: RouterTransitionType,
    event?: RouterTransitionStartEvent
  ) => void
  unstable_onRouterTransitionCommit?: (
    url: string,
    navigationType: RouterTransitionType,
    event: RouterTransitionCommitEvent
  ) => void
}

export type ClientInstrumentationModule =
  | ClientInstrumentationHooks
  | null
  | undefined

export type ClientInstrumentationModules =
  readonly ClientInstrumentationModule[]
