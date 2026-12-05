export type InlineSegment = { kind: 'text' | 'strong' | 'code'; text: string }

const inlineMarkupPattern = /(\*\*[^*]+\*\*|`[^`]+`)/

export function parseInlineText(source: string): InlineSegment[] {
  return source
    .split(inlineMarkupPattern)
    .filter((part) => part.length > 0)
    .map((part): InlineSegment => {
      if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
        return { kind: 'strong', text: part.slice(2, -2) }
      }
      if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
        return { kind: 'code', text: part.slice(1, -1) }
      }
      return { kind: 'text', text: part }
    })
}
