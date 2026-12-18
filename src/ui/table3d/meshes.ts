/**
 * Procedural meshes for the bodegón table: cards, Mazos, the CHIN plaque, power up pieces and the
 * table itself. Each builder returns a plain Object3D so it can later be swapped for a model loaded
 * from the Blender export without touching the scene logic.
 */
import * as THREE from 'three';
import type { Card, PowerId, PowerKind } from '../../engine/types';
import { ICONS } from '../icons';
import { CARD_H, CARD_T, CARD_W, FELT_Y } from './layout';
import { BACK_FILES, cardFile, type Art } from './assets';
import { BACK_INKS, DISPLAY_FONT, FACE_H, FACE_W, INK, PAPER, drawBack, drawFace, faceKey } from './faces';

export const FLAT = -Math.PI / 2;
export const quat = (x: number, y: number, z: number) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, 'XYZ'));

export function canvasTexture(w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void, aniso = 4) {
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  draw(cv.getContext('2d')!, w, h);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = aniso;
  return t;
}

function roundedShape(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}
/** Texture coordinates from 0 to 1 over the shape's bounding box. */
function fitUv<T extends THREE.BufferGeometry>(geo: T, w: number, h: number): T {
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / w + 0.5, pos.getY(i) / h + 0.5);
  return geo;
}

export interface CardObject extends THREE.Group {
  userData: { face: THREE.Mesh; back: THREE.Mesh; id: number };
}

/** Card meshes and their materials, shared and cached per face. */
export class CardKit {
  readonly shape = roundedShape(CARD_W, CARD_H, 0.07);
  readonly sheet = fitUv(new THREE.ShapeGeometry(this.shape, 6), CARD_W, CARD_H);
  readonly body = new THREE.ExtrudeGeometry(this.shape, { depth: CARD_T, bevelEnabled: false, curveSegments: 6 });
  /** A unit-thick body for Mazos, scaled by how many cards they hold. */
  readonly block = new THREE.ExtrudeGeometry(this.shape, { depth: 1, bevelEnabled: false, curveSegments: 6 });
  readonly edge = new THREE.MeshStandardMaterial({ color: '#ebe1c8', roughness: 0.8 });
  /** One back material per Baraja (see `baraja.ts`), index 0 is the red one. */
  readonly backs: THREE.MeshStandardMaterial[];
  #faces = new Map<string, THREE.MeshStandardMaterial>();

  constructor(
    private aniso: number,
    private art: Art | null = null,
  ) {
    this.body.translate(0, 0, -CARD_T / 2);
    this.block.translate(0, 0, -0.5);
    this.backs = BACK_FILES.map((file, b) => {
      const m = new THREE.MeshStandardMaterial({ map: canvasTexture(FACE_W, FACE_H, (g) => drawBack(g, BACK_INKS[b]), aniso), roughness: 0.5 });
      this.#paint(m, file);
      return m;
    });
  }

  /** The back of Baraja `baraja` (0-based). */
  back(baraja = 0) {
    return this.backs[baraja] ?? this.backs[0];
  }

  /** Swaps the drawn stand-in for the Blender card texture once it has loaded; keeps the drawing if it fails. */
  #paint(m: THREE.MeshStandardMaterial, file: string) {
    this.art
      ?.texture(file)
      .then((t) => {
        m.map?.dispose();
        m.map = t;
        m.needsUpdate = true;
      })
      .catch(() => {});
  }

  face(card: Pick<Card, 'v' | 's'>) {
    const k = faceKey(card);
    let m = this.#faces.get(k);
    if (!m) {
      m = new THREE.MeshStandardMaterial({ map: canvasTexture(FACE_W, FACE_H, (g) => drawFace(g, card), this.aniso), roughness: 0.55 });
      this.#faces.set(k, m);
      this.#paint(m, cardFile(card));
    }
    return m;
  }

  /** One card of Baraja `baraja`: body with its edge, face toward +Z and back toward -Z. */
  card(card: Card, baraja = 0): CardObject {
    const g = new THREE.Group() as CardObject;
    const body = new THREE.Mesh(this.body, this.edge);
    body.castShadow = body.receiveShadow = true;
    const face = new THREE.Mesh(this.sheet, this.face(card));
    face.position.z = CARD_T / 2 + 0.0008;
    face.receiveShadow = true;
    const back = new THREE.Mesh(this.sheet, this.back(baraja));
    back.position.z = -CARD_T / 2 - 0.0008;
    back.rotation.y = Math.PI;
    g.add(body, face, back);
    g.userData = { face, back, id: card.id };
    return g;
  }

  /** Shows the card's face, or its Baraja's back on the face side (Niebla). */
  show(obj: CardObject, card: Card, faceUp: boolean, baraja = 0) {
    const back = this.back(baraja);
    const m = faceUp ? this.face(card) : back;
    if (obj.userData.face.material !== m) obj.userData.face.material = m;
    if (obj.userData.back.material !== back) obj.userData.back.material = back;
  }

  /** A Mazo: a stack of backs whose height follows its count. */
  deck() {
    const g = new THREE.Group();
    const body = new THREE.Mesh(this.block, this.edge);
    body.castShadow = body.receiveShadow = true;
    const top = new THREE.Mesh(this.sheet, this.back());
    g.add(body, top);
    g.userData = { body, top };
    return g;
  }
  /** `baraja` is the Baraja of the top card, whose back shows. */
  setDeck(g: THREE.Group, n: number, baraja = 0) {
    const t = Math.max(n, 1) * CARD_T;
    const { body, top } = g.userData as { body: THREE.Mesh; top: THREE.Mesh };
    const back = this.back(baraja);
    if (top.material !== back) top.material = back;
    body.scale.z = t;
    top.position.z = t / 2 + 0.0008;
    g.position.y = FELT_Y + t / 2 + 0.004;
    g.visible = n > 0;
  }

  dispose() {
    this.sheet.dispose();
    this.body.dispose();
    this.block.dispose();
    this.edge.dispose();
    for (const m of this.backs) {
      m.map?.dispose();
      m.dispose();
    }
    for (const m of this.#faces.values()) {
      m.map?.dispose();
      m.dispose();
    }
  }
}

/** A text label that always faces the camera. `set` redraws it only when the text changes. */
export class Label extends THREE.Sprite {
  #text = '';
  #tex: THREE.CanvasTexture;
  #cv: HTMLCanvasElement;
  constructor(
    width: number,
    private style: { color?: string; bg?: string; font?: string } = {},
  ) {
    const cv = document.createElement('canvas');
    cv.width = 256;
    cv.height = 96;
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    super(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
    this.#cv = cv;
    this.#tex = tex;
    this.scale.set(width, (width * 96) / 256, 1);
    this.renderOrder = 10;
  }
  set(text: string) {
    if (text === this.#text) return;
    this.#text = text;
    const g = this.#cv.getContext('2d')!;
    g.clearRect(0, 0, 256, 96);
    this.visible = !!text;
    if (!text) return;
    g.font = this.style.font ?? `400 56px ${DISPLAY_FONT}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    if (this.style.bg) {
      const w = Math.min(248, g.measureText(text).width + 36);
      g.fillStyle = this.style.bg;
      g.beginPath();
      g.roundRect(128 - w / 2, 14, w, 68, 12);
      g.fill();
    }
    g.fillStyle = this.style.color ?? '#f3d88c';
    g.fillText(text, 128, 50, 240);
    this.#tex.needsUpdate = true;
  }
  dispose() {
    this.#tex.dispose();
    this.material.dispose();
  }
}

function hexShape(rx: number, ry: number, cut: number) {
  const s = new THREE.Shape();
  const pts: [number, number][] = [
    [-rx, 0],
    [-rx + cut, ry],
    [rx - cut, ry],
    [rx, 0],
    [rx - cut, -ry],
    [-rx + cut, -ry],
  ];
  pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  s.closePath();
  return s;
}

/** The CHIN plaque: a black enamel hexagon with a glossy yellow label. Faces +Y. */
export function chinPlaque(aniso: number) {
  const hex = hexShape(1.3, 0.55, 0.45);
  const g = new THREE.Group();
  const plaque = new THREE.Mesh(
    new THREE.ExtrudeGeometry(hex, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 4 }),
    new THREE.MeshPhysicalMaterial({ color: '#1c1a17', roughness: 0.35, metalness: 0.6 }),
  );
  plaque.castShadow = true;
  const labelTex = canvasTexture(
    1040,
    440,
    (c, w, h) => {
      c.fillStyle = '#f2b705';
      c.fillRect(0, 0, w, h);
      c.strokeStyle = '#c23324';
      c.lineWidth = 8;
      c.beginPath();
      (
        [
          [70, 220],
          [215, 44],
          [825, 44],
          [970, 220],
          [825, 396],
          [215, 396],
        ] as [number, number][]
      ).forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      c.closePath();
      c.stroke();
      c.font = `400 220px ${DISPLAY_FONT}`;
      c.textAlign = 'center';
      c.fillStyle = INK;
      c.fillText('CHIN', w / 2 + 10, 308);
      c.lineWidth = 12;
      c.strokeStyle = INK;
      c.strokeText('CHIN', w / 2, 298);
      c.fillStyle = PAPER;
      c.fillText('CHIN', w / 2, 298);
    },
    aniso,
  );
  const label = new THREE.Mesh(
    fitUv(new THREE.ShapeGeometry(hex), 2.6, 1.1),
    new THREE.MeshPhysicalMaterial({ map: labelTex, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.15 }),
  );
  label.position.z = 0.151;
  g.add(plaque, label);
  const holder = new THREE.Group();
  g.quaternion.copy(quat(FLAT, 0, 0));
  holder.add(g);
  return holder;
}

export const KIND_COLOR: Record<PowerKind, string> = { ataque: '#c23324', defensa: '#2c6f94', ventaja: '#d9a441' };

/**
 * A power up piece: a metal cap with a paper top. `id` null draws a blank top, for the Rival's
 * pieces, whose identity stays hidden. The top faces +Y; `setUsed` turns it over and dulls it.
 */
export function powerPiece(id: PowerId | null, kind: PowerKind | null, key: string, aniso: number) {
  const g = new THREE.Group();
  const color = kind ? KIND_COLOR[kind] : '#8d7d51';
  const rimMat = new THREE.MeshStandardMaterial({ color, roughness: 0.35, metalness: 0.7, flatShading: true });
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.4, 0.1, 21, 1), rimMat);
  rim.castShadow = true;
  const topMat = new THREE.MeshStandardMaterial({
    map: canvasTexture(
      256,
      256,
      (c, w) => {
        c.fillStyle = PAPER;
        c.fillRect(0, 0, w, w);
        c.lineWidth = 10;
        c.strokeStyle = INK;
        c.beginPath();
        c.arc(w / 2, w / 2, w / 2 - 12, 0, Math.PI * 2);
        c.stroke();
        if (id) {
          c.save();
          const size = 140;
          c.translate(w / 2 - size / 2, w / 2 - size / 2 - 14);
          c.scale(size / 512, size / 512);
          c.fillStyle = INK;
          c.fill(new Path2D(ICONS[id]));
          c.restore();
        } else {
          c.fillStyle = color;
          c.beginPath();
          c.arc(w / 2, w / 2, 40, 0, Math.PI * 2);
          c.fill();
        }
        if (key) {
          c.font = `400 44px ${DISPLAY_FONT}`;
          c.textAlign = 'center';
          c.fillStyle = INK;
          c.fillText(key, w / 2, w - 34);
        }
      },
      aniso,
    ),
    roughness: 0.4,
  });
  const top = new THREE.Mesh(new THREE.CircleGeometry(0.3, 40), topMat);
  top.rotation.x = FLAT;
  top.position.y = 0.052;
  const piece = new THREE.Group();
  piece.add(rim, top);
  g.add(piece);
  g.userData = { piece, rimMat, topMat, color, used: false, height: 0.1, base: 0.052 };
  return g;
}
/**
 * A power up piece from the Blender export: `template` is the piece's node in powerups.glb. Materials are cloned
 * so a spent piece can dim on its own. The piece sits on its base; `height` lets it turn over without sinking.
 */
export function modelPiece(template: THREE.Object3D) {
  const g = new THREE.Group();
  const model = template.clone(true);
  model.position.set(0, 0, 0);
  model.quaternion.identity();
  const mats: { mat: THREE.MeshStandardMaterial; color: THREE.Color; metalness: number }[] = [];
  model.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    m.castShadow = true;
    m.receiveShadow = true;
    const clone = (x: THREE.Material) => {
      const c = x.clone() as THREE.MeshStandardMaterial;
      mats.push({ mat: c, color: c.color.clone(), metalness: c.metalness });
      return c;
    };
    m.material = Array.isArray(m.material) ? m.material.map(clone) : clone(m.material);
  });
  const box = new THREE.Box3().setFromObject(model);
  const piece = new THREE.Group();
  piece.add(model);
  g.add(piece);
  g.userData = { piece, mats, used: false, height: box.max.y, base: 0 };
  return g;
}

/** Marks a piece spent (dull) or ready; false when nothing changed. Works for drawn and loaded pieces. */
export function setUsed(g: THREE.Group, used: boolean) {
  const d = g.userData as {
    used: boolean;
    rimMat?: THREE.MeshStandardMaterial;
    topMat?: THREE.MeshStandardMaterial;
    color?: string;
    mats?: { mat: THREE.MeshStandardMaterial; color: THREE.Color; metalness: number }[];
  };
  if (d.used === used) return false;
  d.used = used;
  if (d.mats) {
    for (const { mat, color, metalness } of d.mats) {
      mat.color.copy(color).multiplyScalar(used ? 0.4 : 1);
      mat.metalness = used ? metalness * 0.4 : metalness;
    }
    return true;
  }
  d.rimMat!.color.set(used ? '#3b352c' : d.color!);
  d.rimMat!.metalness = used ? 0.2 : 0.7;
  d.topMat!.color.set(used ? '#6d675c' : '#ffffff');
  return true;
}

/** The wooden table top and the green felt. */
export function tableTop(aniso: number) {
  const g = new THREE.Group();
  const wood = canvasTexture(
    1024,
    1024,
    (c, w, h) => {
      c.fillStyle = '#3b2415';
      c.fillRect(0, 0, w, h);
      let s = 11;
      const rnd = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
      for (let i = 0; i < 900; i++) {
        const y = rnd() * h;
        c.strokeStyle = rnd() < 0.6 ? 'rgba(18,9,4,0.22)' : 'rgba(150,96,52,0.14)';
        c.lineWidth = 0.5 + rnd() * 2.5;
        c.beginPath();
        c.moveTo(0, y);
        c.bezierCurveTo(w * 0.3, y + (rnd() - 0.5) * 22, w * 0.7, y + (rnd() - 0.5) * 22, w, y + (rnd() - 0.5) * 10);
        c.stroke();
      }
    },
    aniso,
  );
  wood.wrapS = wood.wrapT = THREE.RepeatWrapping;
  wood.repeat.set(2, 1.5);
  const top = new THREE.Mesh(new THREE.BoxGeometry(19, 0.5, 13), new THREE.MeshStandardMaterial({ map: wood, roughness: 0.6 }));
  top.position.y = -0.25;
  top.receiveShadow = true;
  const felt = new THREE.Mesh(
    new THREE.PlaneGeometry(12.6, 8.6),
    new THREE.MeshStandardMaterial({
      map: canvasTexture(
        1440,
        984,
        (c, w, h) => {
          c.beginPath();
          c.roundRect(0, 0, w, h, 46);
          c.fillStyle = '#1b4f3c';
          c.fill();
          c.save();
          c.clip();
          let s = 5;
          const rnd = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
          for (let i = 0; i < 90000; i++) {
            c.fillStyle = rnd() < 0.5 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.09)';
            c.fillRect(rnd() * w, rnd() * h, 1.5, 1.5);
          }
          c.restore();
          c.setLineDash([16, 10]);
          c.lineWidth = 4;
          c.strokeStyle = 'rgba(244,236,216,0.75)';
          c.beginPath();
          c.roundRect(34, 34, w - 68, h - 68, 26);
          c.stroke();
        },
        aniso,
      ),
      roughness: 1,
      transparent: true,
      alphaTest: 0.5,
    }),
  );
  felt.rotation.x = FLAT;
  felt.position.set(0, FELT_Y - 0.001, -0.15);
  felt.receiveShadow = true;
  g.add(top, felt);
  return g;
}

/** Brass bars standing over a hand while a Cerrojo lasts. */
export function cage(width: number) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: '#c9a45a', metalness: 0.85, roughness: 0.3 });
  const bar = new THREE.CylinderGeometry(0.03, 0.03, 1.6, 8);
  const n = 11;
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(bar, mat);
    m.position.set(-width / 2 + (width * i) / (n - 1), 0.8, 0);
    m.castShadow = true;
    g.add(m);
  }
  const rail = new THREE.Mesh(new THREE.BoxGeometry(width + 0.2, 0.06, 0.06), mat);
  rail.position.y = 1.6;
  const low = rail.clone();
  low.position.y = 0.05;
  g.add(rail, low);
  g.visible = false;
  return g;
}

/** A soft smoke sheet laid over a hand while a Niebla lasts. */
export function fogSheet(width: number, depth: number) {
  const tex = canvasTexture(512, 256, (c, w, h) => {
    let s = 3;
    const rnd = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
    for (let i = 0; i < 70; i++) {
      const x = rnd() * w;
      const y = rnd() * h;
      const r = 30 + rnd() * 70;
      const grad = c.createRadialGradient(x, y, 0, x, y, r);
      grad.addColorStop(0, 'rgba(230,238,246,0.55)');
      grad.addColorStop(1, 'rgba(230,238,246,0)');
      c.fillStyle = grad;
      c.fillRect(x - r, y - r, r * 2, r * 2);
    }
  });
  tex.wrapS = THREE.RepeatWrapping;
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(width, depth),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false }),
  );
  m.rotation.x = FLAT;
  m.renderOrder = 5;
  m.visible = false;
  return m;
}

/** A flat glowing ring around a Montón: armed target, Ojo de lince or Espejismo hint. */
export function ring(color: string) {
  const m = new THREE.Mesh(
    new THREE.RingGeometry(0.95, 1.12, 48),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }),
  );
  m.rotation.x = FLAT;
  // An oval just around one card, narrow enough to clear the CHIN button beside each Montón.
  m.scale.set(0.68, 0.88, 1);
  m.renderOrder = 4;
  return m;
}
