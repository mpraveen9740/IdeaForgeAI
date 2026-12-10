import { sourceSchema, type ResearchSource } from './schemas.ts'

const sourceSnippetLimit = 1600

export type TavilyResult = {
  title?: unknown
  url?: unknown
  content?: unknown
  score?: unknown
  published_date?: unknown
}

export function collectSources(resultGroups: TavilyResult[][]): ResearchSource[] {
  const seenUrls = new Set<string>()
  const sources: ResearchSource[] = []

  for (const result of resultGroups.flat()) {
    if (
      typeof result.title !== 'string' ||
      typeof result.url !== 'string' ||
      typeof result.content !== 'string'
    ) continue

    let url: URL
    try {
      url = new URL(result.url)
    } catch {
      continue
    }
    if (!['http:', 'https:'].includes(url.protocol)) continue

    const dedupeUrl = new URL(url)
    dedupeUrl.hash = ''
    for (const parameter of [...dedupeUrl.searchParams.keys()]) {
      if (parameter.toLowerCase().startsWith('utm_') || ['ref', 'source'].includes(parameter.toLowerCase())) {
        dedupeUrl.searchParams.delete(parameter)
      }
    }
    dedupeUrl.pathname = dedupeUrl.pathname.replace(/\/+$/, '') || '/'
    const dedupeKey = dedupeUrl.toString()
    if (seenUrls.has(dedupeKey)) continue

    const source = sourceSchema.safeParse({
      source_id: `source-${sources.length + 1}`,
      title: result.title.trim().slice(0, 300),
      url: url.toString(),
      snippet: result.content.trim().slice(0, sourceSnippetLimit),
      relevance_score: typeof result.score === 'number' && Number.isFinite(result.score)
        ? Math.max(0, Math.min(1, result.score))
        : 0,
      published_date: typeof result.published_date === 'string'
        ? result.published_date.slice(0, 80)
        : null,
      domain: url.hostname.toLowerCase().replace(/^www\./, ''),
    })
    if (source.success) {
      seenUrls.add(dedupeKey)
      sources.push(source.data)
    }
    if (sources.length === 15) break
  }

  return sources
}
