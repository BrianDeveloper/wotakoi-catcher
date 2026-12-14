export const TITLE_LIST_PAGE_SIZE = 20
const CATEGORY_LABELS = {
  anime: 'Anime',
  movie: 'Película',
  series: 'Serie',
}
const STATUS_LABELS = {
  IN_MACHINE: 'En máquina',
  PENDING: 'En cola',
  WATCHING: 'Viendo',
  WATCHED: 'Visto',
}
const DEFAULT_STATUS_ORDER = ['PENDING', 'IN_MACHINE', 'WATCHING', 'WATCHED']
const MAX_TITLE_LENGTH = 130

export function buildStatusAutocompleteResponse(focusedValue, statuses = DEFAULT_STATUS_ORDER) {
  const query = String(focusedValue ?? '').trim().toLowerCase()
  const choices = statuses
    .filter((status) => {
      const label = STATUS_LABELS[status] || ''
      return status.toLowerCase().includes(query) || label.toLowerCase().includes(query)
    })
    .slice(0, 25)
    .map((status) => ({
      name: STATUS_LABELS[status] ? `${status} (${STATUS_LABELS[status]})` : status,
      value: status,
    }))
  return { type: 8, data: { choices } }
}

function escapeMarkdown(value) {
  return String(value || '').replace(/[\\_*~|`>]/g, '\\$&')
}

export function createTitleListResponse({ titles, count, page, category, status }) {
  const pageCount = Math.max(1, Math.ceil(count / TITLE_LIST_PAGE_SIZE))
  const currentPage = Math.min(Math.max(1, page), pageCount)
  const categoryLabel = category ? CATEGORY_LABELS[category] : 'Todas las categorías'
  const statusLabel = status ? STATUS_LABELS[status] : 'Todos los estados'
  const lines = titles.map((title) => {
    const name = escapeMarkdown(title.title).slice(0, MAX_TITLE_LENGTH) || 'Sin título'
    const titleCategory = CATEGORY_LABELS[title.category] || 'Sin categoría'
    const titleStatus = STATUS_LABELS[title.status] || title.status || 'Sin estado'
    return `• **${name}** · ${titleCategory} · ${titleStatus}`
  })
  const description = lines.length
    ? lines.join('\n')
    : `No hay títulos registrados${category ? ` en ${categoryLabel.toLowerCase()}` : ''}${status ? ` con estado ${statusLabel.toLowerCase()}` : ''}.`
  const categoryId = category || 'all'
  const statusId = status || 'all'

  return {
    embeds: [{
      color: 0x7c3aed,
      title: '📚 Títulos de la máquina',
      description,
      footer: { text: `${categoryLabel} · ${statusLabel} · ${count} títulos · Página ${currentPage}/${pageCount}` },
    }],
    components: [{
      type: 1,
      components: [
        {
          type: 2,
          style: 2,
          label: '← Anterior',
          custom_id: `titles:${categoryId}:${statusId}:${Math.max(1, currentPage - 1)}`,
          disabled: currentPage <= 1,
        },
        {
          type: 2,
          style: 2,
          label: 'Siguiente →',
          custom_id: `titles:${categoryId}:${statusId}:${Math.min(pageCount, currentPage + 1)}`,
          disabled: currentPage >= pageCount,
        },
      ],
    }],
    allowed_mentions: { parse: [] },
  }
}
