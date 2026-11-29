import { I18n } from '../i18n/index.ts'
import { CleanupRegistry } from '../internal/class/cleanup-registry.ts'
import { shadowRoot, template } from '../internal/decorators/index.ts'
import { $, debug, onoff } from '../internal/utils/index.ts'
import { html } from '../internal/template/index.ts'

/**
 * @summary A message with a title and extra information that you show when part of your app can’t be used.
 *
 * @example <content-unavailable search></content-unavailable>
 *
 * @example <content-unavailable search="foo"></content-unavailable>
 *
 * @example <content-unavailable padding><label-view title="No Mail"><i class="ph ph-tray" slot="icon" foreground="secondary"></i></label-view><label-view title="New mails you receive will appear here." foreground="secondary" slot="description"></label-view><button is="borderless-button" type="button" tabindex="0" slot="actions"><label-view title="Switch Account"></label-view></button></content-unavailable>
 *
 * @example <content-unavailable padding><label-view title="No Mail"><svg slot="icon" foreground="secondary" ...>...</svg></label-view><label-view title="New mails you receive will appear here." foreground="secondary" slot="description"></label-view><button is="borderless-button" type="button" tabindex="0" slot="actions"><label-view title="Switch Account"></label-view></button></content-unavailable>
 *
 * @slot — The default slot
 * @slot description
 * @slot actions
 *
 */
export class ContentUnavailable extends HTMLElement {
  static get observedAttributes() {
    return ['search']
  }

  @template() static get template() {
    return $(
      html`<div part="root content-unavailable-title-stack">
          <slot></slot>
        </div>
        <div part="root content-unavailable-description-stack">
          <slot name="description"></slot>
        </div>
        <div part="root content-unavailable-actions-stack">
          <slot name="actions"></slot>
        </div>`
    )
  }

  @shadowRoot({ template: true }) readonly #shadowRoot: ShadowRoot = undefined!

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null) {
    debug(`${ContentUnavailable.name} ⚡️ attr-change [${name}] ("${oldValue}" → "${newValue}")`)

    switch (name) {
      case 'search':
        if (oldValue === newValue) break

        this.#renderSearch(newValue)

        CleanupRegistry.unregister(this, 'i18n')

        CleanupRegistry.register(
          this,
          onoff(
            'localechange',
            () => {
              this.#renderSearch(this.getAttribute('search'))
            },
            I18n.on
          ).on(),
          'i18n'
        )

        break
    }
  }

  disconnectedCallback() {
    debug(`${ContentUnavailable.name} ⚡️ disconnect`)

    CleanupRegistry.unregister(this)
  }

  connectedCallback() {
    debug(`${ContentUnavailable.name} ⚡️ connect`)

    if (!this.hasAttribute('search')) return

    CleanupRegistry.unregister(this, 'i18n')

    CleanupRegistry.register(
      this,
      onoff(
        'localechange',
        () => {
          this.#renderSearch(this.getAttribute('search'))
        },
        I18n.on
      ).on(),
      'i18n'
    )
  }

  #renderSearch = (search: string | null) => {
    const titleLabel = this.querySelector(':scope>:not([slot])') ?? this.appendChild($(html`<label-view><i class="ph ph-magnifying-glass" slot="icon" foreground="secondary"></i></label-view>`, '>1')),
      descText = this.querySelector(':scope>[slot=description]') ?? this.appendChild($(html`<label-view foreground="secondary" slot="description"></label-view>`, '>1'))

    if (search) {
      const interpolate = (text: string, vars: Record<string, string>) => text.replaceAll(/\{(\w+)\}/g, (_, key: string) => vars[key] ?? '')

      titleLabel.setAttribute('title', interpolate(I18n.t('SearchUnavailableContent').Label, { search }))
    } else titleLabel?.setAttribute('title', I18n.t('SearchUnavailableContent').NoLabel)

    descText.setAttribute('title', I18n.t('SearchUnavailableContent').Description)
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'content-unavailable': ContentUnavailable
  }
}
