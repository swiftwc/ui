/**
 * const el = document.querySelector('button')!
 *
 * @example
 * // 1. Single — no event arg
 * onoff('click', () => console.log('clicked'), el)
 *
 * @example
 * // 2. Single — with event arg
 * onoff('click', (e) => console.log(e.target), el)
 *
 * @example
 * // 3. Single — with options
 * onoff('click', (e) => console.log(e), el, { passive: true, once: true })
 *
 * @example
 * // 4. Single — capture as boolean
 * onoff('click', (e) => console.log(e), el, true)
 *
 * @example
 * // 5. Array — shared t
 * onoff([
 *   { types: 'click', listener: (e) => console.log('click', e) },
 *   { types: 'mouseover mouseout', listener: (e) => console.log('hover', e) },
 * ], el)
 *
 * @example
 * // 6. Using on/off
 * const { on, off } = onoff('scroll', (e) => console.log(e), el, { passive: true })
 * on()   // start listening
 * off()  // stop listening
 */
type Options = boolean | AddEventListenerOptions

/**
 * Any handler that takes one event, e.g. `(evt: PointerEvent) => void`.
 * `never` is what lets a single config list mix handlers for different event types.
 */
type AnyListener = (evt: never) => void

interface EventConfig {
  types: string
  listener: AnyListener
  addOptions?: Options
}

function single(types: string, anyListener: AnyListener, t?: EventTarget, addOptions?: Options) {
  const events = types.split(' '),
    listener = anyListener as EventListener // the one cast: the DOM types every listener as (evt: Event) => void

  const removeOptions: boolean | EventListenerOptions | undefined =
    typeof addOptions === 'boolean' ? addOptions : addOptions !== undefined && 'capture' in addOptions ? { capture: addOptions.capture } : undefined

  const off = () => {
      for (const event of events) t?.removeEventListener(event, listener, removeOptions)
    },
    on = () => {
      for (const event of events) t?.addEventListener(event, listener, addOptions)

      return off
    }

  return {
    on,
    off,
  }
}

export default function (configs: EventConfig[], t?: EventTarget): ReturnType<typeof single>
export default function <E extends Event = Event>(types: string, listener: (evt: E) => void, t?: EventTarget, addOptions?: Options): ReturnType<typeof single>
export default function (typesOrConfigs: string | EventConfig[], listenerOrT?: AnyListener | EventTarget, t?: EventTarget, addOptions?: Options) {
  if (Array.isArray(typesOrConfigs)) {
    const element = listenerOrT as EventTarget | undefined,
      results = typesOrConfigs.map((c) => single(c.types, c.listener, element, c.addOptions))

    const off = () => {
        for (const r of results) r.off()
      },
      on = () => {
        for (const r of results) r.on()

        return off
      }

    return {
      on,
      off,
    }
  }

  return single(typesOrConfigs, listenerOrT as AnyListener, t, addOptions)
}
