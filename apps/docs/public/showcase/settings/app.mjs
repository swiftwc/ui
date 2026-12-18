// Extras for the settings app on top of the shared `../main.mts`: the custom picker menu and the sidebar search.

document.addEventListener('click', async (evt) => {
  if (!(evt.target instanceof HTMLElement)) return

  const menu = evt.target.closest('.custom-picker-menu')
  if (menu) {
    const slotted = menu.querySelector(':scope>[slot=label]')
    if (!slotted) return

    const btn = evt.target.closest('button[value]')
    if (!btn) return

    const clone = btn.querySelector('[data-role="check"]')?.nextElementSibling?.cloneNode(true)
    if (!clone) return
    clone.slot = 'label'
    clone.dataset.selection = btn.value

    slotted.replaceWith(clone)

    for (const el of menu.querySelectorAll(':scope>button[value]:not([slot])'))
      el.querySelector('[data-role="check"]')?.classList.toggle('invisible', el.value !== btn.value)
  }
})

const vs = document.getElementById('sidebar_stack')

document.querySelector('#sidebar_stack ~ [is=search-view]')?.addEventListener('input', ({ target }) => {
  if (!(target instanceof HTMLInputElement)) return

  if (!vs) return

  vs.replaceChildren(map.get(0 < target.value.length ? 'content_unavailable' : 'sidebar_list') ?? '')
})

const map = new Map([...document.querySelectorAll('template[id]')].map((tpl) => [tpl.id, document.importNode(tpl.content, true).firstElementChild]))

vs?.replaceChildren(map.get('sidebar_list') ?? '')
