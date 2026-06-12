export type RouterTransitionType = 'push' | 'replace' | 'traverse'

export type RouterTransitionStartEvent = {
  id: string
  timestamp: number
}

export type ClientInstrumentationHooks = {
  onRouterTransitionStart?: (
    url: string,
    navigationType: RouterTransitionType,
    event?: RouterTransitionStartEvent
  ) => void
}

export type ClientInstrumentationModule =
  | ClientInstrumentationHooks
  | null
  | undefined

export type ClientInstrumentationModules =
  readonly ClientInstrumentationModule[]
