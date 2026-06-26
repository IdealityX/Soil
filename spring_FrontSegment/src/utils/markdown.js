import { marked } from 'marked'
import hljs from 'highlight.js'
import DOMPurify from 'dompurify'

marked.use({
  gfm: true,
  breaks: true,
  renderer: {
    code({ text, lang }) {
      const highlighted = lang && hljs.getLanguage(lang)
        ? hljs.highlight(text, { language: lang }).value
        : hljs.highlightAuto(text).value
      const langClass = lang ? ` language-${lang}` : ''
      return `<pre><code class="hljs${langClass}">${highlighted}</code></pre>`
    },
    link({ href, title, tokens }) {
      const text = this.parser.parseInline(tokens)
      const titleAttr = title ? ` title="${title}"` : ''
      return `<a href="${href}"${titleAttr} target="_blank" rel="noopener noreferrer">${text}</a>`
    },
    table(token) {
      const header = token.header.map(cell => {
        const align = cell.align ? ` style="text-align:${cell.align}"` : ''
        return `<th${align}>${this.parser.parseInline(cell.tokens)}</th>`
      }).join('')
      const body = token.rows.map(row =>
        `<tr>${row.map(cell => {
          const align = cell.align ? ` style="text-align:${cell.align}"` : ''
          return `<td${align}>${this.parser.parseInline(cell.tokens)}</td>`
        }).join('')}</tr>`
      ).join('')
      return `<div class="md-table-wrap"><table><thead><tr>${header}</tr></thead><tbody>${body}</tbody></table></div>`
    }
  }
})

export function renderMarkdown(text) {
  if (!text) return ''
  const html = marked.parse(text, { async: false })
  return DOMPurify.sanitize(html, {
    ADD_ATTR: ['target', 'rel', 'style']
  })
}
