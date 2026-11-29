/**
 * Sets a style property, or removes it when the value is null, undefined or ''.
 *
 * Plain `setProperty(name, undefined)` would write the literal string "undefined",
 * which is a valid value for custom properties.
 * Writes that change nothing are already skipped by the browser (CSSOM spec), so no pre-check is needed.
 *
 * Examples:
 * prop('--prop', '1rem', el)               style="--prop: 1rem;"
 * prop('--prop', '1rem', el, 'important')  style="--prop: 1rem !important;"
 * prop('--prop', null | '' | undefined, el) removes --prop
 */
export default function (property: string, value?: string | null, el?: HTMLElement | null, priority?: 'important') {
  if (value) el?.style.setProperty(property, value, priority)
  else el?.style.removeProperty(property)
}
