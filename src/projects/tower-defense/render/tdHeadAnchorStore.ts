// src/projects/tower-defense/render/tdHeadAnchorStore.ts
// Lightweight mutable ref store mapping live TD enemy IDs to 3D head anchors & HTML HP bar DOM nodes.

import type * as THREE from 'three'

const anchors = new Map<number, THREE.Object3D>()
const barNodes = new Map<number, HTMLDivElement>()

export function setTdEnemyHeadAnchor(id: number, obj: THREE.Object3D | null): void {
  if (obj) anchors.set(id, obj)
  else anchors.delete(id)
}

export function getTdEnemyHeadAnchors(): ReadonlyMap<number, THREE.Object3D> {
  return anchors
}

export function setTdEnemyBarNode(id: number, el: HTMLDivElement | null): void {
  if (el) barNodes.set(id, el)
  else barNodes.delete(id)
}

export function getTdEnemyBarNode(id: number): HTMLDivElement | undefined {
  return barNodes.get(id)
}
