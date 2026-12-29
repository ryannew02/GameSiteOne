import * as THREE from 'three'

/**
 * Shared unit cube geometry reused by all box meshes via `scale={[w, h, d]}`.
 * Zero per-block geometry allocations and zero GPU leaks.
 */
export const UNIT_BOX = new THREE.BoxGeometry(1, 1, 1)
