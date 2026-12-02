// Turns the coach's sentences (which mention tags like <h1> and attributes like href="") into words a voice can read.
const NAMES = { h1: 'h 1', h2: 'h 2', ul: 'u l', ol: 'o l', li: 'l i', img: 'image', a: 'a', p: 'p', div: 'div', th: 't h', td: 't d', tr: 't r' }

export function spokenHtml(text) {
  return String(text ?? '')
    .replace(/<\/([a-zA-Z][\w-]*)\s*>/g, (_, tag) => ` closing ${NAMES[tag.toLowerCase()] ?? tag} tag `)
    .replace(/<([a-zA-Z][\w-]*)(?:\s[^>]*)?\/?>/g, (_, tag) => ` ${NAMES[tag.toLowerCase()] ?? tag} tag `)
    .replace(/\b(\w+)="[^"]*"/g, '$1 attribute')
    .replace(/…/g, '.')
    .replace(/\s+/g, ' ')
    .replace(/\btag tag\b/gi, 'tag')
    .replace(/\s+([.,!?])/g, '$1')
    .trim()
}
