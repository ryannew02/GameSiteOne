// src/projects/tower-defense/game/fx.ts
// Pure particle and floating-text FX helpers for Tower Defense.

import type { EnemyInstance, FloatingText, Particle } from './types.ts'

export const MAX_PARTICLES = 120
export const MAX_FLOATING_TEXTS = 40

const KILL_PARTICLE_COUNTS: Readonly<Record<EnemyInstance['typeId'], number>> = {
  scout: 6,
  soldier: 8,
  tank: 9,
  boss: 10,
}

export function appendParticles(
  current: Particle[],
  additions: readonly Particle[],
): Particle[] {
  const merged = current.concat(additions)
  return merged.length > MAX_PARTICLES
    ? merged.slice(merged.length - MAX_PARTICLES)
    : merged
}

export function appendFloatingText(
  current: FloatingText[],
  addition: FloatingText,
): FloatingText[] {
  const merged = [...current, addition]
  return merged.length > MAX_FLOATING_TEXTS
    ? merged.slice(merged.length - MAX_FLOATING_TEXTS)
    : merged
}

export function spawnKillFx(
  enemy: EnemyInstance,
  nextId: () => number,
  particles: Particle[],
  floatingTexts: FloatingText[],
): { particles: Particle[]; floatingTexts: FloatingText[] } {
  const count = KILL_PARTICLE_COUNTS[enemy.typeId]
  const burst: Particle[] = []
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (enemy.id % 5) * 0.14
    const speed = 1.4 + ((i + enemy.id) % 3) * 0.65
    burst.push({
      id: nextId(),
      x: enemy.x,
      y: enemy.y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0.36,
      maxLife: 0.36,
      color: enemy.color,
      kind: 'dot',
    })
  }
  const popup: FloatingText = {
    id: nextId(),
    x: enemy.x,
    y: enemy.y - 0.18,
    text: `+$${enemy.bounty}`,
    color: '#b45309',
    life: 0.9,
  }
  return {
    particles: appendParticles(particles, burst),
    floatingTexts: appendFloatingText(floatingTexts, popup),
  }
}

export function spawnSplashRing(
  x: number,
  y: number,
  radius: number,
  color: string,
  nextId: () => number,
  particles: Particle[],
): Particle[] {
  const ring: Particle = {
    id: nextId(),
    x,
    y,
    vx: 0,
    vy: 0,
    life: 0.28,
    maxLife: 0.28,
    color,
    kind: 'ring',
    radius,
  }
  return appendParticles(particles, [ring])
}

export function spawnLeakText(
  x: number,
  y: number,
  nextId: () => number,
  floatingTexts: FloatingText[],
): FloatingText[] {
  return appendFloatingText(floatingTexts, {
    id: nextId(),
    x,
    y: y - 0.25,
    text: '-1 ♥',
    color: '#dc2626',
    life: 1.0,
  })
}

export function spawnEarlyBonusText(
  x: number,
  y: number,
  bonus: number,
  nextId: () => number,
  floatingTexts: FloatingText[],
): FloatingText[] {
  return appendFloatingText(floatingTexts, {
    id: nextId(),
    x,
    y,
    text: `+$${bonus} Early!`,
    color: '#15803d',
    life: 1.2,
  })
}

export function stepParticles(particles: readonly Particle[], dt: number): Particle[] {
  const next: Particle[] = []
  for (const p of particles) {
    const life = p.life - dt
    if (life <= 0) continue
    next.push(
      p.kind === 'ring'
        ? { ...p, life }
        : { ...p, x: p.x + p.vx * dt, y: p.y + p.vy * dt, life },
    )
  }
  return next.length > MAX_PARTICLES ? next.slice(next.length - MAX_PARTICLES) : next
}

export function stepFloatingTexts(
  texts: readonly FloatingText[],
  dt: number,
): FloatingText[] {
  const next: FloatingText[] = []
  for (const f of texts) {
    const life = f.life - dt
    if (life <= 0) continue
    next.push({ ...f, y: f.y - 0.55 * dt, life })
  }
  return next
}
