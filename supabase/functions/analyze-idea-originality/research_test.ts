import { collectSources, type TavilyResult } from './research.ts'

function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error(message)
}

Deno.test('deduplicates equivalent URLs and rejects non-web sources', () => {
  const results: TavilyResult[] = [
    {
      title: 'Public project',
      url: 'https://example.com/project/?utm_source=search#overview',
      content: 'A project description.',
      score: 0.8,
      published_date: '2025-01-01',
    },
    {
      title: 'Duplicate result',
      url: 'https://example.com/project',
      content: 'The same project from another search.',
      score: 0.7,
    },
    {
      title: 'Unsafe scheme',
      url: 'javascript:alert(1)',
      content: 'Not a valid research source.',
    },
  ]
  const sources = collectSources([results])
  assert(sources.length === 1, 'Expected one deduplicated safe source.')
  assert(sources[0].source_id === 'source-1', 'Expected stable source IDs after filtering.')
  assert(sources[0].published_date === '2025-01-01', 'Expected the published date to be preserved.')
})

Deno.test('caps the report evidence at fifteen sources', () => {
  const results: TavilyResult[] = Array.from({ length: 20 }, (_, index) => ({
    title: `Project ${index}`,
    url: `https://example.com/projects/${index}`,
    content: `Description ${index}`,
  }))
  assert(collectSources([results]).length === 15, 'Expected no more than fifteen sources.')
})
