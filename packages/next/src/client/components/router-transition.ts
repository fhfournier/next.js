import type {
  ClientInstrumentationHooks,
  ClientInstrumentationModules,
  RouterTransitionType,
} from '../router-transition-types'

let instrumentationModules: readonly ClientInstrumentationHooks[] = []
let nextTransitionId = 0

export function initializeRouterTransitionModules(
  modules: ClientInstrumentationModules
): void {
  instrumentationModules = modules.filter(
    (module): module is ClientInstrumentationHooks => module != null
  )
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

function timestamp(): number {
  return performance.timeOrigin + performance.now()
}

export function startRouterTransition(
  url: string,
  type: RouterTransitionType
): void {
  if (!process.env.__NEXT_INSTRUMENTATION_CLIENT_ROUTER_TRANSITION_EVENTS) {
    callHooks((hooks) => hooks.onRouterTransitionStart?.(url, type))
    return
  }

  if (
    !instrumentationModules.some(
      (hooks) => typeof hooks.onRouterTransitionStart === 'function'
    )
  ) {
    return
  }

  const id = `${Date.now().toString(36)}-${(++nextTransitionId).toString(36)}`

  callHooks((hooks) =>
    hooks.onRouterTransitionStart?.(url, type, {
      id,
      timestamp: timestamp(),
    })
  )
}
