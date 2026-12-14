import test from 'node:test'
import assert from 'node:assert/strict'
import {
  explainMatchRejection,
  filterTMDBResults,
  formatTMDBAutocompleteSuggestions,
  getSearchEndpoint,
  normalizeTMDBSearchQuery,
  selectDisplayTitle,
  selectMexicanSpanishMetadata,
  titleScore,
  TMDB_LANGUAGE,
} from './jikan.js'

test('uses the Mexican Spanish locale for TMDB requests', () => {
  assert.equal(TMDB_LANGUAGE, 'es-MX')
})

test('searches the primary title when a parenthetical alternate title is included', () => {
  assert.equal(normalizeTMDBSearchQuery('Get Out(Huye)'), 'Get Out')
  assert.equal(normalizeTMDBSearchQuery('Get Out (Huye)'), 'Get Out')
  assert.equal(normalizeTMDBSearchQuery('Get Out (2017)'), 'Get Out (2017)')
  assert.equal(normalizeTMDBSearchQuery('One Piece (Live Action)'), 'One Piece (Live Action)')
})

test('does not accept an unrelated title just because it matches a parenthetical alias', () => {
  const query = normalizeTMDBSearchQuery('Get Out(Huye)').toLowerCase()

  assert.equal(titleScore(query, 'Get Out'), 1)
  assert.equal(titleScore(query, 'Huye y gana'), 0)
})

test('rejects a longer title that only contains a single-word query', () => {
  assert.equal(titleScore('camino', 'Camino'), 1)
  assert.equal(titleScore('camino', 'Camino al cielo'), 0.35)
})

test('uses TMDB endpoints based on the selected media category', () => {
  assert.equal(getSearchEndpoint('movie'), 'movie')
  assert.equal(getSearchEndpoint('series'), 'tv')
  assert.equal(getSearchEndpoint('anime'), 'multi')
})

test('filters TMDB results by requested media type and release year', () => {
  const results = [
    { media_type: 'movie', title: 'Camino', release_date: '2008-10-17' },
    { media_type: 'movie', title: 'Camino al cielo', release_date: '1994-01-01' },
    { media_type: 'tv', name: 'Camino al cielo', first_air_date: '1984-10-19' },
  ]

  assert.deepEqual(filterTMDBResults(results, 'movie', 2008), [results[0]])
  assert.deepEqual(filterTMDBResults(results, 'series', 1984), [results[2]])
})

test('prefers the localized es-MX detail title and synopsis', () => {
  const result = selectMexicanSpanishMetadata(
    { title: 'Search title', original_title: 'Original title' },
    {
      title: 'Título mexicano',
      overview: 'Sinopsis en español latino.',
      translations: { translations: [] },
    },
  )

  assert.deepEqual(result, {
    title: 'Título mexicano',
    synopsis: 'Sinopsis en español latino.',
  })
})

test('uses an explicit Mexico Spanish translation before search/original titles', () => {
  const result = selectMexicanSpanishMetadata(
    { title: 'English result', original_title: 'Japanese title' },
    {
      title: '',
      translations: {
        translations: [
          { iso_3166_1: 'ES', iso_639_1: 'es', data: { title: 'Título de España' } },
          { iso_3166_1: 'MX', iso_639_1: 'es', data: { title: 'Título de México' } },
        ],
      },
    },
  )

  assert.equal(result.title, 'Título de México')
})

test('preserves a user-submitted Latin-script title instead of TMDB Japanese metadata', () => {
  assert.equal(selectDisplayTitle('Kimetsu no Yaiba', '鬼滅の刃'), 'Kimetsu no Yaiba')
})

test('uses a romanized TMDB alternative for a Japanese-script query', () => {
  const result = selectDisplayTitle('鬼滅の刃', '鬼滅の刃', [
    { iso_3166_1: 'ES', title: 'Guardianes de la noche' },
    { iso_3166_1: 'US', title: 'Demon Slayer: Kimetsu no Yaiba' },
  ])

  assert.equal(result, 'Demon Slayer: Kimetsu no Yaiba')
})

test('uses a Latin localized title when TMDB has no romanized alternative', () => {
  assert.equal(selectDisplayTitle('進撃の巨人', 'Ataque a los titanes'), 'Ataque a los titanes')
})

test('preserves Japanese input when TMDB provides no readable Latin title', () => {
  assert.equal(selectDisplayTitle('進撃の巨人', '進撃の巨人'), '進撃の巨人')
})

test('explains when TMDB returned no usable candidates', () => {
  const result = explainMatchRejection('Unknown Title', {
    bestMatch: null,
    score: 0,
  })

  assert.equal(result.title, 'Unknown Title')
  assert.equal(result.reason, 'TMDB no devolvió resultados en los idiomas consultados.')
  assert.equal(result.bestMatch, null)
  assert.equal(result.score, 0)
  assert.equal(result.threshold, 0.5)
})

test('includes the best candidate and score when it misses the threshold', () => {
  const result = explainMatchRejection('One Piece', {
    bestMatch: 'One Piece Film: Red',
    score: 0.43,
  })

  assert.match(result.reason, /por debajo del mínimo/)
  assert.equal(result.bestMatch, 'One Piece Film: Red')
  assert.equal(result.score, 0.43)
  assert.equal(result.threshold, 0.5)
})

test('formats and deduplicates TMDB results for /sugerir autocomplete', () => {
  const suggestions = formatTMDBAutocompleteSuggestions([
    { media_type: 'tv', name: 'Frieren', first_air_date: '2023-09-29', genre_ids: [16, 18] },
    { media_type: 'tv', name: 'Frieren', first_air_date: '2023-01-01', genre_ids: [16] },
    { media_type: 'person', name: 'Someone' },
    { media_type: 'movie', title: 'Spirited Away', release_date: '2001-07-20', genre_ids: [16] },
  ])

  assert.deepEqual(suggestions, [
    { title: 'Frieren', year: '2023', category: 'anime' },
    { title: 'Spirited Away', year: '2001', category: 'anime' },
  ])
})
