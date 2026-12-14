import { CAPSULE_RADIUS, BOUNDS } from '../constants/game.ts'
import type { CapsulePosition, InitialNode } from '../types'

interface PackNode {
  x: number
  y: number
  vx: number
  vy: number
  rotation: number
}

function clampToBounds(n: PackNode, restitution: number, damping: number) {
  if (n.y + CAPSULE_RADIUS > BOUNDS.maxY) {
    n.y = BOUNDS.maxY - CAPSULE_RADIUS
    if (n.vy > 0) n.vy *= -restitution
    n.vx *= damping
  }
  if (n.x - CAPSULE_RADIUS < BOUNDS.minX) {
    n.x = BOUNDS.minX + CAPSULE_RADIUS
    if (n.vx < 0) n.vx *= -restitution
  }
  if (n.x + CAPSULE_RADIUS > BOUNDS.maxX) {
    n.x = BOUNDS.maxX - CAPSULE_RADIUS
    if (n.vx > 0) n.vx *= -restitution
  }
}

export function simulatePacking(count: number, initialNodes?: InitialNode[]): CapsulePosition[] {
  const nodes: PackNode[] = initialNodes ? initialNodes.map((n) => ({
    x: n.x + CAPSULE_RADIUS,
    y: n.y + CAPSULE_RADIUS,
    vx: n.vx || (Math.random() - 0.5) * 4,
    vy: n.vy || (Math.random() - 0.5) * 4,
    rotation: n.rotation,
  })) : Array.from({ length: count }).map(() => ({
    x: BOUNDS.minX + CAPSULE_RADIUS + Math.random() * (BOUNDS.maxX - BOUNDS.minX - CAPSULE_RADIUS * 2),
    y: Math.random() * 100, // Drop from top
    vx: (Math.random() - 0.5) * 4,
    vy: (Math.random() - 0.5) * 4,
    rotation: Math.random() * 360,
  }))

  const iterations = 400
  const gravity = 0.8
  const damping = 0.7
  const restitution = 0.2

  for (let step = 0; step < iterations; step++) {
    for (let i = 0; i < count; i++) {
      const n = nodes[i]
      n.vy += gravity
      n.x += n.vx
      n.y += n.vy
      clampToBounds(n, restitution, damping)
    }

    for (let i = 0; i < count; i++) {
      for (let j = i + 1; j < count; j++) {
        const dx = nodes[j].x - nodes[i].x
        const dy = nodes[j].y - nodes[i].y
        const distSq = dx * dx + dy * dy
        const minDist = CAPSULE_RADIUS * 2
        if (distSq < minDist * minDist && distSq > 0) {
          const dist = Math.sqrt(distSq)
          const overlap = minDist - dist
          const nx = dx / dist
          const ny = dy / dist

          nodes[i].x -= nx * overlap * 0.5
          nodes[i].y -= ny * overlap * 0.5
          nodes[j].x += nx * overlap * 0.5
          nodes[j].y += ny * overlap * 0.5

          const dvx = nodes[j].vx - nodes[i].vx
          const dvy = nodes[j].vy - nodes[i].vy
          const dot = dvx * nx + dvy * ny
          if (dot < 0) {
            const impulse = dot * (1 + restitution) * 0.5
            nodes[i].vx += nx * impulse
            nodes[i].vy += ny * impulse
            nodes[j].vx -= nx * impulse
            nodes[j].vy -= ny * impulse
          }
        }
      }
      clampToBounds(nodes[i], restitution, damping)
    }
  }

  return nodes.map(n => ({
    x: n.x - CAPSULE_RADIUS,
    y: n.y - CAPSULE_RADIUS,
    rotation: n.rotation,
  }))
}

export function generateCapsulePositions(count: number): CapsulePosition[] {
  return simulatePacking(count)
}