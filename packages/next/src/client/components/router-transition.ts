import type {
  ClientInstrumentationHooks,
  ClientInstrumentationModules,
  RouterTransitionType,
} from '../router-transition-types'

type RouterTransitionRecord = {
  id: string
  type: RouterTransitionType
  committed: boolean
}

let instrumentationModules: readonly ClientInstrumentationHooks[] = []
let nextTransitionId = 0
let activeTransition: RouterTransitionRecord | null = null

export function initializeRouterTransitionModules(
  modules: ClientInstrumentationModules
): void {
  instrumentationModules = modules.filter(
    (module): module is ClientInstrumentationHooks => module != null
  )

  if (
    !process.env.__NEXT_INSTRUMENTATION_CLIENT_ROUTER_TRANSITION_EVENTS &&
    process.env.NODE_ENV !== 'production' &&
    instrumentationModules.some(
      (hooks) => typeof hooks.unstable_onRouterTransitionCommit === 'function'
    )
  ) {
    console.warn(
      'Router transition lifecycle hooks in instrumentation-client require ' +
        '`experimental.instrumentationClientRouterTransitionEvents` to be enabled.'
    )
  }
}

function timestamp(): number {
  return performance.timeOrigin + performance.now()
}

function callHooks(invoke: (hooks: ClientInstrumentationHooks) => void): void {
  for (const hooks of instrumentationModules) {
    try {
      invoke(hooks)
    } catch (error) {
      console.error(
        'An instrumentation-client router transition hook failed',
        error
      )
    }
  }
}

function hasLifecycleInstrumentation(): boolean {
  return instrumentationModules.some(
    (hooks) =>
      typeof hooks.onRouterTransitionStart === 'function' ||
      typeof hooks.unstable_onRouterTransitionCommit === 'function'
  )
}

function getActiveTransition(id: string | null): RouterTransitionRecord | null {
  return id !== null && activeTransition?.id === id ? activeTransition : null
}

export function startRouterTransition(
  url: string,
  type: RouterTransitionType
): string | null {
  if (!process.env.__NEXT_INSTRUMENTATION_CLIENT_ROUTER_TRANSITION_EVENTS) {
    callHooks((hooks) => hooks.onRouterTransitionStart?.(url, type))
    return null
  }

  if (!hasLifecycleInstrumentation()) {
    return null
  }

  const id = `${Date.now().toString(36)}-${(++nextTransitionId).toString(36)}`
  const record: RouterTransitionRecord = {
    id,
    type,
    committed: false,
  }
  activeTransition = record

  callHooks((hooks) =>
    hooks.onRouterTransitionStart?.(url, type, {
      id,
      timestamp: timestamp(),
    })
  )
  return id
}

export function commitRouterTransition(id: string | null, url: string): void {
  const record = getActiveTransition(id)
  if (record === null || record.committed) {
    return
  }

  record.committed = true
  callHooks((hooks) =>
    hooks.unstable_onRouterTransitionCommit?.(url, record.type, {
      id: record.id,
      timestamp: timestamp(),
    })
  )
}
