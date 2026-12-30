// src/projects/tactics-strategy/render/headAnchorStore.ts
// Lightweight shared ref store mapping live unit IDs to 3D head anchor objects & HP bar DOM elements.

import type * as THREE from 'three'

const anchors = new Map<number, THREE.Object3D>()
const barNodes = new Map<number, HTMLDivElement>()

export function setUnitHeadAnchor(unitId: number, obj: THREE.Object3D | null): void {
  if (obj) anchors.set(unitId, obj)
  else anchors.delete(unitId)
}

export function getUnitHeadAnchors(): ReadonlyMap<number, THREE.Object3D> {
  return anchors
}

export function setUnitBarNode(unitId: number, el: HTMLDivElement | null): void {
  if (el) barNodes.set(unitId, el)
  else barNodes.delete(unitId)
}

export function getUnitBarNode(unitId: number): HTMLDivElement | undefined {
  return barNodes.get(unitId)
}
