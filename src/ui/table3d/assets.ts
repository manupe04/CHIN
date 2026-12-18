/**
 * Art exported from the Blender bodegón (blender/scripts/export_web.py), served from `public/bodegon/`.
 * File names are pure functions so they can be tested; loading is asynchronous and every caller keeps its
 * procedural stand-in until (and unless) the file arrives.
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import type { Card, PowerId } from '../../engine/types';

export const ART_DIR = 'bodegon/';
/** One back per Baraja of the Partida: red, blue, violet (each with its own lattice). */
export const BACK_FILES = ['cards/back_1.webp', 'cards/back_2.webp', 'cards/back_3.webp'] as const;
export const backFile = (baraja: number): string => BACK_FILES[baraja] ?? BACK_FILES[0];
export const MODELS = { env: 'env.glb', chin: 'chin.glb', powers: 'powerups.glb' } as const;
/** Node names inside the exported files. */
export const CHIN_KEY_NODE = 'ChinButton_Key';
export const HIDDEN_PIECE = 'PU_hidden';

/** Texture file of a card face: `oro_06.webp`, `comodin.webp`. */
export function cardFile(card: Pick<Card, 'v' | 's'>): string {
  if (card.s === 'comodin' || card.v === 0) return 'cards/comodin.webp';
  return `cards/${card.s}_${String(card.v).padStart(2, '0')}.webp`;
}

/** Node of a power up piece in powerups.glb; `null` is the neutral face-down piece shown for the Rival. */
export function pieceNode(id: PowerId | null): string {
  return id ? `PU_${id}` : HIDDEN_PIECE;
}

export function artUrl(file: string): string {
  return `${import.meta.env.BASE_URL}${ART_DIR}${file}`;
}

/** Loads and caches the bodegón files. Failed loads reject; callers keep their fallback. */
export class Art {
  #textures = new Map<string, Promise<THREE.Texture>>();
  #models = new Map<string, Promise<THREE.Group>>();
  #gltf = new GLTFLoader();
  #tex = new THREE.TextureLoader();
  #disposed = false;
  #loaded: THREE.Texture[] = [];

  constructor(private aniso: number) {}

  texture(file: string): Promise<THREE.Texture> {
    let p = this.#textures.get(file);
    if (!p) {
      p = this.#tex.loadAsync(artUrl(file)).then((t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = this.aniso;
        this.#loaded.push(t);
        if (this.#disposed) t.dispose();
        return t;
      });
      this.#textures.set(file, p);
    }
    return p;
  }

  model(file: string): Promise<THREE.Group> {
    let p = this.#models.get(file);
    if (!p) {
      p = this.#gltf.loadAsync(artUrl(file)).then((g) => {
        tune(g.scene, this.aniso);
        return g.scene;
      });
      this.#models.set(file, p);
    }
    return p;
  }

  dispose() {
    this.#disposed = true;
    for (const t of this.#loaded) t.dispose();
  }
}

/**
 * Real-time adjustments of the exported materials: glass that Blender refracts becomes plain transparency (three's
 * transmission pass would draw the scene twice), and textures get anisotropic filtering.
 */
function tune(root: THREE.Object3D, aniso: number) {
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    for (const mat of Array.isArray(m.material) ? m.material : [m.material]) {
      const std = mat as THREE.MeshPhysicalMaterial;
      if (std.map) std.map.anisotropy = aniso;
      if (std.isMeshPhysicalMaterial && std.transmission > 0) {
        std.opacity = Math.max(0.25, 1 - std.transmission * 0.7);
        std.transmission = 0;
        std.transparent = true;
        std.depthWrite = false;
      }
    }
  });
}
