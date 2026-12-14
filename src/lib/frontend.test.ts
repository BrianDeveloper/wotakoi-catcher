import test from 'node:test'
import assert from 'node:assert/strict'
import { BOUNDS, CAPSULE_RADIUS } from '../constants/game.ts'
import { categoryEmoji, coverImage } from './format.ts'
import { generateCapsulePositions } from './gamePhysics.ts'
import { getStoredRaterName, storeRaterName } from './raterIdentity.ts'
import { isSfxMuted, setSfxMuted } from './soundEffects.ts'

test('coverImage devuelve fallback ante URLs vacías o placeholders', () => {
  assert.equal(coverImage(null), '/default-cover.svg')
  assert.equal(coverImage('https://via.placeholder.com/500x750?text=Sin+Imagen'), '/default-cover.svg')
  assert.equal(coverImage('https://image.tmdb.org/t/p/w500/abc.jpg'), 'https://image.tmdb.org/t/p/w500/abc.jpg')
})

test('categoryEmoji mapea cada categoría conocida', () => {
  assert.equal(categoryEmoji('anime'), '🍥')
  assert.equal(categoryEmoji('movie'), '🎬')
  assert.equal(categoryEmoji('series'), '📺')
  assert.equal(categoryEmoji('other'), '👾')
})

test('raterIdentity y soundEffects manejan entornos sin localStorage sin fallar', () => {
  assert.equal(getStoredRaterName(), '')
  assert.doesNotThrow(() => storeRaterName('Brian'))
  assert.equal(isSfxMuted(), false)
  assert.doesNotThrow(() => setSfxMuted(true))
})

test('generateCapsulePositions mantiene las cápsulas dentro de los límites de la vitrina', () => {
  const positions = generateCapsulePositions(15)
  assert.equal(positions.length, 15)
  for (const pos of positions) {
    assert.ok(pos.x >= BOUNDS.minX - 0.01 && pos.x + CAPSULE_RADIUS * 2 <= BOUNDS.maxX + 0.01)
    assert.ok(pos.y + CAPSULE_RADIUS * 2 <= BOUNDS.maxY + 0.01)
    assert.ok(Number.isFinite(pos.rotation))
  }
})
