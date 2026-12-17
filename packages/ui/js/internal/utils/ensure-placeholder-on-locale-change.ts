import { I18n } from '../../i18n/index.ts'
import ensurePlaceholder from './ensure-placeholder.ts'
import onoff from './onoff.ts'

/**
 * Re-renders a button's role placeholder whenever the document language changes (`I18n` fires `localechange`).
 * Returns the cleanup function; pass it to `CleanupRegistry.register`.
 */
export default function (target: HTMLElement, getConfig?: () => Record<string, string> | undefined) {
  return onoff(
    'localechange',
    () => {
      if (target.hasAttribute('role')) ensurePlaceholder(target, target.getAttribute('role'), target.getAttribute('title-key'), getConfig?.())
    },
    I18n.on
  ).on()
}
