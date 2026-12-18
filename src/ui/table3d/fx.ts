/**
 * Power up activation effects on the bodegón table, rebuilt in real time after `blender/scripts/fx.py`: the piece
 * lifts and moves (spin, guard or coin flip), with a glow pool, shockwave rings, a flash, a light burst and the
 * particles of its kind; attacks send a projectile to where they hit, or to the Escudo that stops them.
 * Everything glows through additive sprites and meshes (no post-processing); rigs are built once per kind on first
 * use and reused. Timing and curves live in `fxTimeline.ts`.
 */
import * as THREE from 'three';
import type { PowerKind } from '../../engine/types';
import { FELT_Y } from './layout';
import { FLAT, canvasTexture } from './meshes';
import {
  CALM_ALPHA,
  CALM_FRAMES,
  CURVES,
  FX_COLORS,
  FX_FPS,
  FX_FRAMES,
  FX_FRAMES_TRAVEL,
  FX_SETTLED,
  FX_TINTS,
  IMPACT,
  REGAIN,
  REGAIN_FRAMES,
  TRAVEL,
  arcPoint,
  motes,
  pieceMotion,
  sample,
  sparks,
  type FxAim,
  type Key,
  type PieceMotion,
} from './fxTimeline';

/** Overall size of the effects against fx.py, so the rings stay clear of the Montones. */
const FX_SCALE = 0.85;
/** Light intensities at the peak of a burst (fx.py's 500 W origin light). */
const ORIGIN_LIGHT = 45;
const IMPACT_LIGHT = 30;
/** Size of the projectile's head and of its impact, in world units. */
const HEAD_SIZE = { attack: 1.0, glint: 0.5 };
const IMPACT_SIZE = { attack: 1.5, glint: 0.7 };
/** At most this many rigs of one kind play together; a third restarts the oldest. */
const MAX_RIGS = 2;
const TRAIL = 7;

/** One activation to play. */
export interface FxJob {
  kind: PowerKind;
  /** The piece's outer group: its `userData.piece` is what moves. Null plays the effect without a piece. */
  piece: THREE.Group | null;
  /** The piece's spot on the felt. */
  at: THREE.Vector3;
  aim: FxAim;
  /** Where the travel ends (null when it stays on the piece). */
  target: THREE.Vector3 | null;
  /** Called once the piece is back at rest, or when its rig is taken over. */
  done?: () => void;
}

// Scratch objects: the update loop allocates nothing.
const _p = new THREE.Vector3();
const _s = new THREE.Vector3();
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();
const _m = new THREE.Matrix4();
const _a = new THREE.Vector3();
const _motion: PieceMotion = { lift: 0, tiltX: 0, spin: 0, flip: 0, scale: 1 };
const Y_AXIS = new THREE.Vector3(0, 1, 0);
const LIGHT_OFFSET = new THREE.Vector3(0.3, 1.1, -0.2).multiplyScalar(FX_SCALE);

/** Light colours of each kind, parsed once. */
const LIGHT_TINT = {
  ataque: new THREE.Color(FX_COLORS.ataque.main),
  defensa: new THREE.Color(FX_COLORS.defensa.main),
  ventaja: new THREE.Color(FX_COLORS.ventaja.main),
};
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** Geometries and textures shared by every rig. */
class Kit {
  readonly glow = canvasTexture(128, 128, (g, w) => {
    const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    r.addColorStop(0, 'rgba(255,255,255,1)');
    r.addColorStop(0.3, 'rgba(255,255,255,0.7)');
    r.addColorStop(0.65, 'rgba(255,255,255,0.22)');
    r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, w, w);
  });
  /** Opaque at the bottom, fading out toward the top (beam and sunburst rays). */
  readonly fade = canvasTexture(4, 128, (g, w, h) => {
    const r = g.createLinearGradient(0, h, 0, 0);
    r.addColorStop(0, 'rgba(255,255,255,1)');
    r.addColorStop(0.35, 'rgba(255,255,255,0.5)');
    r.addColorStop(0.7, 'rgba(255,255,255,0.14)');
    r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, w, h);
  });
  // Flat shapes lying on the felt.
  readonly disc = new THREE.CircleGeometry(1, 48).rotateX(FLAT);
  readonly ring = new THREE.RingGeometry(0.87, 1, 64).rotateX(FLAT);
  readonly ringThin = new THREE.RingGeometry(0.92, 1, 64).rotateX(FLAT);
  readonly hexRing = new THREE.RingGeometry(0.87, 1, 6, 1, Math.PI / 2).rotateX(FLAT);
  readonly hexRingThin = new THREE.RingGeometry(0.92, 1, 6, 1, Math.PI / 2).rotateX(FLAT);
  // Upright shapes facing +z.
  readonly hexPlate = new THREE.CircleGeometry(1, 6, Math.PI / 6);
  readonly hexEdge = new THREE.RingGeometry(0.82, 1, 6, 1, Math.PI / 6);
  readonly star = starGeometry();
  readonly rays = rayGeometry();
  readonly beam = new THREE.CylinderGeometry(0.36, 0.36, 3, 40, 1, true).translate(0, 1.5, 0);
  readonly cone = new THREE.ConeGeometry(0.035, 0.32, 6);
  readonly mote = new THREE.IcosahedronGeometry(0.035, 0);
  readonly dome = hexDome();

  dispose() {
    this.glow.dispose();
    this.fade.dispose();
    for (const g of [this.disc, this.ring, this.ringThin, this.hexRing, this.hexRingThin, this.hexPlate, this.hexEdge, this.star]) g.dispose();
    for (const g of [this.rays, this.beam, this.cone, this.mote, this.dome.frames, this.dome.fill]) g.dispose();
  }
}

/** The 8-point star flash: three crossed star planes (flat, facing the player, facing the side). */
function starGeometry() {
  const pts: [number, number][] = [];
  for (let i = 0; i < 16; i++) {
    const a = (2 * Math.PI * i) / 16;
    const r = i % 2 ? 0.22 : 1;
    pts.push([r * Math.cos(a), r * Math.sin(a)]);
  }
  const pos: number[] = [];
  const uv: number[] = [];
  const turns = [new THREE.Euler(FLAT, 0, 0), new THREE.Euler(0, 0, 0), new THREE.Euler(0, Math.PI / 2, 0)];
  const v = new THREE.Vector3();
  for (const turn of turns) {
    for (let i = 0; i < 16; i++) {
      const tri: [number, number][] = [[0, 0], pts[i], pts[(i + 1) % 16]];
      for (const [x, y] of tri) {
        v.set(x, y, 0).applyEuler(turn);
        pos.push(v.x, v.y, v.z);
        uv.push((x + 1) / 2, (y + 1) / 2);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  return g;
}

/** The Ventaja sunburst: 14 tapered blades standing around the piece, leaning outwards (fx.py: 62° from flat). */
function rayGeometry() {
  const pos: number[] = [];
  const uv: number[] = [];
  const v = new THREE.Vector3();
  const lean = -(Math.PI / 2 - (62 * Math.PI) / 180);
  for (let j = 0; j < 14; j++) {
    const turn = new THREE.Euler(lean, (2 * Math.PI * j) / 14, 0, 'YXZ');
    const w = j % 2 ? 0.07 : 0.11;
    const ln = j % 2 ? 0.75 : 1;
    const tri: [number, number, number, number][] = [
      [-w, 0, 0, 0],
      [w, 0, 1, 0],
      [0, ln, 0.5, 1],
    ];
    for (const [x, y, s, t] of tri) {
      v.set(x, y, 0).applyEuler(turn);
      pos.push(v.x, v.y, v.z);
      uv.push(s, t);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  return g;
}

/**
 * The Defensa shield dome (fx.py `hex_dome_meshes`): the dual of an icosphere, upper half only. Each vertex of the
 * icosphere becomes a hexagonal (or pentagonal) cell; `frames` are the bright cell borders, `fill` the cell faces.
 */
function hexDome() {
  const src = new THREE.IcosahedronGeometry(1, 1);
  const at = src.attributes.position;
  // The icosphere comes unindexed: weld its corners.
  const verts: THREE.Vector3[] = [];
  const index = new Map<string, number>();
  const corner: number[] = [];
  for (let i = 0; i < at.count; i++) {
    const v = new THREE.Vector3().fromBufferAttribute(at, i);
    const k = `${v.x.toFixed(4)},${v.y.toFixed(4)},${v.z.toFixed(4)}`;
    let n = index.get(k);
    if (n === undefined) {
      n = verts.length;
      verts.push(v);
      index.set(k, n);
    }
    corner.push(n);
  }
  src.dispose();
  const faces = new Map<number, THREE.Vector3[]>();
  for (let f = 0; f < corner.length; f += 3) {
    const c = new THREE.Vector3().add(verts[corner[f]]).add(verts[corner[f + 1]]).add(verts[corner[f + 2]]).divideScalar(3);
    for (let j = 0; j < 3; j++) {
      const list = faces.get(corner[f + j]) ?? [];
      list.push(c);
      faces.set(corner[f + j], list);
    }
  }
  const frames: number[] = [];
  const fill: number[] = [];
  const push = (out: number[], ...ps: THREE.Vector3[]) => ps.forEach((p) => out.push(p.x, p.y, p.z));
  verts.forEach((v, i) => {
    if (v.y < -0.02) return;
    const n = v.clone().normalize();
    const cs = faces.get(i)!;
    const ref = cs[0].clone().sub(v).normalize();
    const side = n.clone().cross(ref);
    const ang = (c: THREE.Vector3) => {
      const d = c.clone().sub(v);
      return Math.atan2(d.dot(side), d.dot(ref));
    };
    cs.sort((a, b) => ang(a) - ang(b));
    const o1 = cs.map((c) => v.clone().lerp(c, 0.9));
    const o2 = cs.map((c) => v.clone().lerp(c, 0.74));
    for (let k = 0; k < cs.length; k++) {
      const j = (k + 1) % cs.length;
      push(frames, o1[k], o1[j], o2[j], o1[k], o2[j], o2[k]);
      push(fill, v, o1[k], o1[j]);
    }
  });
  const geo = (p: number[]) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    return g;
  };
  return { frames: geo(frames), fill: geo(fill) };
}

/** A glowing material: added light, never writes depth, untouched by tone mapping and fog. */
function glowMat(color: string, map: THREE.Texture | null = null, additive = true) {
  return new THREE.MeshBasicMaterial({
    color,
    map,
    transparent: true,
    opacity: 0,
    blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    depthWrite: false,
    toneMapped: false,
    fog: false,
    side: THREE.DoubleSide,
  });
}
function glowSprite(color: string, map: THREE.Texture) {
  const s = new THREE.Sprite(
    new THREE.SpriteMaterial({ color, map, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false }),
  );
  s.renderOrder = 7;
  return s;
}
/** Sets a part's opacity and hides it when it is fully transparent. */
function alpha(o: THREE.Mesh | THREE.Sprite, a: number) {
  (o.material as THREE.MeshBasicMaterial).opacity = a;
  o.visible = a > 0.002;
}
function ownMaterials(root: THREE.Object3D, into: Set<THREE.Material>) {
  root.traverse((o) => {
    const m = (o as THREE.Mesh).material;
    if (m) (Array.isArray(m) ? m : [m]).forEach((x) => into.add(x));
  });
}

/** The two lights every effect shares (adding lights at run time would recompile every material). */
interface Lights {
  origin: THREE.PointLight;
  impact: THREE.PointLight;
}
/** Drives a shared light: the brightest effect this frame wins it. */
function drive(l: THREE.PointLight, peak: number, k: number, at: THREE.Vector3, color: THREE.Color) {
  const v = peak * k;
  if (v <= l.intensity) return;
  l.intensity = v;
  l.position.copy(at);
  l.color.copy(color);
}

/** Particles of one InstancedMesh, positioned through a scratch matrix. */
function place(mesh: THREE.InstancedMesh, i: number, p: THREE.Vector3, q: THREE.Quaternion, s: THREE.Vector3) {
  mesh.setMatrixAt(i, _m.compose(p, q, s));
}

/** One activation rig: every part of one kind's effect, plus its travel and impact parts. */
class Rig {
  readonly root = new THREE.Group();
  readonly world = new THREE.Group();
  active = false;
  frame = 0;
  len = FX_FRAMES;
  order = 0;
  job: FxJob | null = null;
  #settled = false;
  #dim = 1;
  #yaw = new THREE.Quaternion();
  #yawInv = new THREE.Quaternion();
  #from = new THREE.Vector3();
  #to = new THREE.Vector3();
  #stop = new THREE.Vector3();
  #pt = { x: 0, y: 0, z: 0 };
  #glow: THREE.Mesh;
  #shock: THREE.Mesh;
  #shock2: THREE.Mesh;
  #bloom: THREE.Sprite;
  #star?: THREE.Group;
  #sparks?: { mesh: THREE.InstancedMesh; dirs: THREE.Vector3[]; turns: THREE.Quaternion[] };
  #dome?: { group: THREE.Group; fill: THREE.Mesh; frames: THREE.Mesh };
  #hexFlash?: THREE.Mesh;
  #beam?: THREE.Mesh;
  #rays?: THREE.Mesh;
  #motes?: { mesh: THREE.InstancedMesh; list: ReturnType<typeof motes> };
  #head?: THREE.Sprite;
  #core?: THREE.Sprite;
  #trail: THREE.Sprite[] = [];
  #hitRing?: THREE.Mesh;
  #hitFlash?: THREE.Sprite;
  #hitSparks?: { mesh: THREE.InstancedMesh; dirs: THREE.Vector3[]; turns: THREE.Quaternion[] };
  #shield?: { group: THREE.Group; plate: THREE.Mesh; edge: THREE.Mesh; cells: THREE.Mesh[] };
  #blockRing?: THREE.Mesh;
  #shards?: { mesh: THREE.InstancedMesh; dirs: THREE.Vector3[]; turns: THREE.Quaternion[] };

  constructor(
    readonly kind: PowerKind,
    kit: Kit,
    private lights: Lights,
  ) {
    const { main, light } = FX_COLORS[kind];
    const r = this.root;
    r.scale.setScalar(FX_SCALE);
    const add = <T extends THREE.Object3D>(o: T, parent: THREE.Object3D = r, y = 0) => {
      o.position.y = y;
      parent.add(o);
      return o;
    };
    this.#glow = add(new THREE.Mesh(kit.disc, glowMat(main, kit.glow)), r, 0.006);
    const hex = kind === 'defensa';
    this.#shock = add(new THREE.Mesh(hex ? kit.hexRing : kit.ring, glowMat(light)), r, 0.012);
    this.#shock2 = add(new THREE.Mesh(hex ? kit.hexRingThin : kit.ringThin, glowMat(main)), r, 0.014);
    this.#bloom = add(glowSprite(light, kit.glow));

    if (kind === 'ataque') {
      const star = add(new THREE.Group(), r, 0.95);
      star.add(new THREE.Mesh(kit.star, glowMat(light, kit.glow)));
      this.#star = star;
      this.#sparks = this.#particles(kit.cone, FX_TINTS.spark, sparks(), r);
      this.#travel(kit, 'attack');
      // The Escudo that stops a blocked attack, in the Defensa's hexagons.
      const blue = FX_COLORS.defensa;
      const group = add(new THREE.Group(), this.world);
      const plate = new THREE.Mesh(kit.hexPlate, glowMat(blue.main));
      const edge = new THREE.Mesh(kit.hexEdge, glowMat(FX_TINTS.cellEdge));
      group.add(plate, edge);
      const cells = [0, 1, 2, 3, 4, 5].map((i) => {
        const a = (Math.PI / 3) * i;
        const c = new THREE.Mesh(kit.hexEdge, glowMat(blue.light));
        // A honeycomb of seven: pointy-top neighbours sit √3 apart.
        c.position.set(Math.cos(a) * 1.74, Math.sin(a) * 1.74, -0.05);
        c.scale.setScalar(0.97);
        group.add(c);
        return c;
      });
      this.#shield = { group, plate, edge, cells };
      this.#blockRing = add(new THREE.Mesh(kit.hexRing, glowMat(blue.main)), this.world);
      this.#shards = this.#particles(kit.cone, FX_TINTS.shard, sparks(10, 7), this.world, false);
    } else if (kind === 'defensa') {
      const group = add(new THREE.Group(), r, 0);
      const fill = new THREE.Mesh(kit.dome.fill, glowMat(FX_TINTS.cellFill));
      const frames = new THREE.Mesh(kit.dome.frames, glowMat(FX_TINTS.cellEdge));
      group.add(fill, frames);
      this.#dome = { group, fill, frames };
      const flash = add(new THREE.Mesh(kit.hexPlate, glowMat(FX_TINTS.hexFlash, kit.glow)), r, 0.95);
      flash.position.z = 0.3;
      flash.rotation.x = -(20 * Math.PI) / 180;
      this.#hexFlash = flash;
    } else {
      this.#beam = add(new THREE.Mesh(kit.beam, glowMat(FX_TINTS.beam, kit.fade)));
      this.#rays = add(new THREE.Mesh(kit.rays, glowMat(main, kit.fade)), r, 0.6);
      const list = motes();
      const mesh = new THREE.InstancedMesh(kit.mote, glowMat(FX_TINTS.mote), list.length);
      mesh.frustumCulled = false;
      r.add(mesh);
      this.#motes = { mesh, list };
      this.#travel(kit, 'glint');
    }
    r.visible = this.world.visible = false;
  }

  /** Spark cones: one InstancedMesh, each cone pointing along its flight. */
  #particles(geo: THREE.BufferGeometry, color: string, list: ReturnType<typeof sparks>, parent: THREE.Object3D, additive = true) {
    const mesh = new THREE.InstancedMesh(geo, glowMat(color, null, additive), list.length);
    mesh.frustumCulled = false;
    parent.add(mesh);
    const dirs = list.map((s) => new THREE.Vector3(Math.cos(s.angle) * s.dist, 0, -Math.sin(s.angle) * s.dist));
    const turns = list.map((s) => new THREE.Quaternion().setFromUnitVectors(Y_AXIS, new THREE.Vector3(Math.cos(s.angle), s.rise, -Math.sin(s.angle)).normalize()));
    return { mesh, dirs, turns };
  }

  /** The travelling comet (head, core and trail) and the burst where it lands. */
  #travel(kit: Kit, style: 'attack' | 'glint') {
    const { main, light } = FX_COLORS[this.kind];
    const w = this.world;
    this.#head = glowSprite(light, kit.glow);
    this.#core = glowSprite('#fff6e6', kit.glow);
    this.#trail = Array.from({ length: TRAIL }, () => glowSprite(main, kit.glow));
    this.#hitRing = new THREE.Mesh(kit.ring, glowMat(light));
    this.#hitFlash = glowSprite(light, kit.glow);
    w.add(this.#head, this.#core, ...this.#trail, this.#hitRing, this.#hitFlash);
    if (style === 'attack') this.#hitSparks = this.#particles(kit.cone, FX_TINTS.spark, sparks(8, 5), w);
  }

  play(job: FxJob, order: number) {
    this.job = job;
    this.order = order;
    this.active = true;
    this.frame = 0;
    this.#settled = false;
    this.#dim = job.aim.style === 'subtle' ? 0.45 : 1;
    this.len = job.target && job.aim.style !== 'none' ? FX_FRAMES_TRAVEL : FX_FRAMES;
    this.root.position.set(job.at.x, FELT_Y, job.at.z);
    this.root.visible = this.world.visible = true;
    // The piece moves in world axes (the tilt faces the player) while keeping its own turn on the table.
    if (job.piece) this.#yaw.copy(job.piece.quaternion);
    else this.#yaw.identity();
    this.#yawInv.copy(this.#yaw).invert();
    this.#from.set(job.at.x, FELT_Y + 0.95 * FX_SCALE, job.at.z);
    if (job.target) {
      this.#to.copy(job.target);
      const tr = this.#trip();
      arcPoint(this.#pt, this.#from, this.#to, (TRAVEL.stop - tr.start) / (tr.land - tr.start), tr.height);
      this.#stop.set(this.#pt.x, this.#pt.y, this.#pt.z);
      if (this.#shield) {
        const s = this.#shield.group;
        s.position.copy(this.#stop);
        // Face the incoming projectile.
        arcPoint(this.#pt, this.#from, this.#to, 0.6, tr.height);
        s.lookAt(this.#pt.x, this.#stop.y, this.#pt.z);
      }
    }
  }

  #trip() {
    return this.job?.aim.style === 'glint' ? TRAVEL.glint : TRAVEL.attack;
  }

  /** Puts the piece back at rest and hands it back to the scene; the rig may keep fading its glows. */
  settle() {
    if (this.#settled) return;
    this.#settled = true;
    const piece = this.job?.piece?.userData.piece as THREE.Object3D | undefined;
    if (piece) {
      piece.position.set(0, 0, 0);
      piece.quaternion.identity();
      piece.scale.setScalar(1);
    }
    this.job?.done?.();
  }

  stop() {
    this.settle();
    this.active = false;
    this.job = null;
    this.root.visible = this.world.visible = false;
  }

  update(dt: number) {
    this.frame += dt * FX_FPS;
    const f = this.frame;
    if (f >= this.len) return this.stop();
    const job = this.job!;
    const c = CURVES;
    const kind = this.kind;
    const tint = LIGHT_TINT[kind];

    // The piece itself.
    const motion = pieceMotion(kind, f, _motion);
    const piece = job.piece?.userData.piece as THREE.Object3D | undefined;
    if (f >= FX_SETTLED) this.settle();
    else if (piece) {
      piece.position.set(0, motion.lift * FX_SCALE, 0);
      _q.setFromEuler(_e.set(motion.tiltX, motion.spin, -motion.flip, 'YZX'));
      piece.quaternion.copy(this.#yawInv).multiply(_q).multiply(this.#yaw);
      piece.scale.setScalar(motion.scale);
    }

    // Shared family: glow pool, two shockwaves, a soft bloom on the lifted piece and the light burst.
    this.#glow.scale.setScalar(sample(c.glowScale, f));
    alpha(this.#glow, sample(c.glowAlpha, f));
    this.#shock.scale.setScalar(sample(kind === 'ventaja' ? c.shockScaleSmall : c.shockScale, f));
    alpha(this.#shock, sample(c.shockAlpha, f));
    this.#shock2.scale.setScalar(sample(c.shock2Scale, f));
    alpha(this.#shock2, sample(c.shock2Alpha, f) * 0.85);
    const burst = sample(c.light, f);
    this.#bloom.position.y = motion.lift + 0.1;
    this.#bloom.scale.setScalar(1.4 + burst * 1.4);
    alpha(this.#bloom, burst * 0.75);
    _p.copy(this.root.position).add(LIGHT_OFFSET);
    drive(this.lights.origin, ORIGIN_LIGHT, burst, _p, tint);

    if (this.#star) {
      this.#star.scale.setScalar(sample(c.starScale, f));
      this.#star.rotation.y = sample(c.starTurn, f);
      alpha(this.#star.children[0] as THREE.Mesh, sample(c.starAlpha, f));
    }
    if (this.#sparks) {
      const { mesh, dirs, turns } = this.#sparks;
      const on = f >= 10 && f <= 24;
      mesh.visible = on;
      if (on) {
        const out = sample(c.sparkOut, f);
        const s = sample(c.sparkScale, f);
        _s.set(s, s * 1.33, s);
        for (let i = 0; i < dirs.length; i++) {
          _p.copy(dirs[i]).multiplyScalar(out);
          _p.y = sample(c.sparkHeight, f);
          place(mesh, i, _p, turns[i], _s);
        }
        mesh.instanceMatrix.needsUpdate = true;
        (mesh.material as THREE.MeshBasicMaterial).opacity = sample(c.sparkAlpha, f);
      }
    }
    if (this.#dome) {
      const d = this.#dome;
      const wide = sample(c.domeWide, f);
      d.group.scale.set(wide, sample(c.domeTall, f), wide);
      d.group.rotation.y = sample(c.domeTurn, f);
      alpha(d.fill, sample(c.domeFill, f) * 0.22);
      // After the impact the frames shimmer on top of their keyed flicker.
      const shimmer = f > 15 && f < 30 ? 0.8 + 0.2 * Math.sin(f * 3.1) : 1;
      alpha(d.frames, sample(c.domeEdge, f) * 0.9 * shimmer);
    }
    if (this.#hexFlash) {
      this.#hexFlash.scale.setScalar(sample(c.hexFlashScale, f));
      alpha(this.#hexFlash, sample(c.hexFlashAlpha, f));
    }
    if (this.#beam) {
      const w = sample(c.beamWide, f);
      this.#beam.scale.set(w, sample(c.beamTall, f), w);
      alpha(this.#beam, sample(c.beamAlpha, f));
    }
    if (this.#rays) {
      this.#rays.scale.setScalar(sample(c.rayScale, f));
      this.#rays.rotation.y = sample(c.rayTurn, f);
      alpha(this.#rays, sample(c.rayAlpha, f));
    }
    if (this.#motes) {
      const { mesh, list } = this.#motes;
      for (let i = 0; i < list.length; i++) {
        const m = list[i];
        const life = f - 10 - m.delay;
        const t = clamp01(life / 20);
        const s = life < 0 || life > 20 ? 0 : sample(c.moteScale, life);
        const rad = m.radius * (1 - 0.4 * t);
        const ang = m.angle + 2.4 * t;
        _p.set(rad * Math.cos(ang), 0.1 + m.height * t, -rad * Math.sin(ang));
        _s.set(s, s * 3.2, s);
        place(mesh, i, _p, _q.identity(), _s);
      }
      mesh.instanceMatrix.needsUpdate = true;
      mesh.visible = f >= 10;
      (mesh.material as THREE.MeshBasicMaterial).opacity = sample(c.moteAlpha, f);
    }
    this.#updateTravel(f, tint);
  }

  /** The projectile or glint, and what happens where it ends. */
  #updateTravel(f: number, color: THREE.Color) {
    const job = this.job!;
    if (!this.#head) return;
    const travels = !!job.target && job.aim.style !== 'none';
    const tr = this.#trip();
    const glint = job.aim.style === 'glint';
    const blocked = job.aim.blocked;
    const end = blocked ? TRAVEL.stop : tr.land;
    const span = tr.land - tr.start;
    const k = (f - tr.start) / span;
    const flying = travels && f >= tr.start && f < end;
    const size = HEAD_SIZE[glint ? 'glint' : 'attack'] * (this.#dim < 1 ? 0.6 : 1);
    if (flying) {
      arcPoint(this.#head.position, this.#from, this.#to, k, tr.height);
      this.#core!.position.copy(this.#head.position);
      this.#head.scale.setScalar(size);
      this.#core!.scale.setScalar(size * 0.4);
      alpha(this.#head, this.#dim);
      alpha(this.#core!, this.#dim);
    } else {
      alpha(this.#head, 0);
      alpha(this.#core!, 0);
    }
    for (let i = 0; i < this.#trail.length; i++) {
      const s = this.#trail[i];
      const ki = k - (i + 1) * 0.035;
      if (!flying || ki < 0) {
        alpha(s, 0);
        continue;
      }
      arcPoint(s.position, this.#from, this.#to, ki, tr.height);
      const fadeOut = 1 - (i + 1) / (this.#trail.length + 1);
      s.scale.setScalar(size * (0.35 + 0.6 * fadeOut));
      alpha(s, 0.7 * fadeOut * this.#dim);
    }
    // Where it lands: a ring on the felt, a flash and a few sparks.
    const g = f - tr.land;
    const lands = travels && !blocked && g >= 0;
    const big = IMPACT_SIZE[glint ? 'glint' : 'attack'] * (this.#dim < 1 ? 0.6 : 1);
    if (lands) {
      this.#hitRing!.position.set(this.#to.x, FELT_Y + 0.016, this.#to.z);
      this.#hitRing!.scale.setScalar(sample(IMPACT.ringScale, g) * big);
      alpha(this.#hitRing!, sample(IMPACT.ringAlpha, g) * this.#dim);
      this.#hitFlash!.position.copy(this.#to);
      this.#hitFlash!.scale.setScalar(sample(IMPACT.flashScale, g) * big * 1.6);
      alpha(this.#hitFlash!, sample(IMPACT.flashAlpha, g) * this.#dim);
      drive(this.lights.impact, IMPACT_LIGHT * this.#dim * (glint ? 0.5 : 1), sample(IMPACT.light, g), this.#to, color);
    } else {
      alpha(this.#hitRing!, 0);
      alpha(this.#hitFlash!, 0);
    }
    if (this.#hitSparks) {
      const { mesh, dirs, turns } = this.#hitSparks;
      const e = g / 12;
      const on = lands && this.#dim === 1 && e <= 1;
      mesh.visible = on;
      if (on) {
        _s.setScalar(1 - e);
        for (let i = 0; i < dirs.length; i++) {
          _p.copy(dirs[i]).multiplyScalar(0.45 * e).add(this.#to);
          _p.y += 0.9 * e - 0.8 * e * e;
          place(mesh, i, _p, turns[i], _s);
        }
        mesh.instanceMatrix.needsUpdate = true;
        (mesh.material as THREE.MeshBasicMaterial).opacity = 1 - e * 0.6;
      }
    }
    this.#updateBlock(f, travels && blocked);
  }

  /** A blocked attack: an Escudo of hexagons flashes up in front of the victim's Mano and the projectile shatters. */
  #updateBlock(f: number, on: boolean) {
    const sh = this.#shield;
    if (!sh) return;
    const g = f - TRAVEL.stop;
    const live = on && g >= 0;
    sh.group.visible = live;
    if (live) {
      const up = sample(BLOCK.scale, g);
      sh.group.scale.setScalar(up);
      const a = sample(BLOCK.alpha, g);
      alpha(sh.plate, a * 0.3);
      alpha(sh.edge, a);
      sh.cells.forEach((cell, i) => alpha(cell, sample(BLOCK.alpha, g - 1 - (i % 3)) * 0.8));
      this.#blockRing!.position.set(this.#stop.x, FELT_Y + 0.016, this.#stop.z);
      this.#blockRing!.scale.setScalar(sample(BLOCK.ring, g));
      alpha(this.#blockRing!, sample(BLOCK.ringAlpha, g));
      drive(this.lights.impact, IMPACT_LIGHT, sample(IMPACT.light, g), this.#stop, LIGHT_TINT.defensa);
    } else {
      alpha(this.#blockRing!, 0);
    }
    const { mesh, dirs, turns } = this.#shards!;
    const e = g / 16;
    const fall = live && e <= 1;
    mesh.visible = fall;
    if (!fall) return;
    _s.setScalar(0.8 * (1 - e * 0.5));
    for (let i = 0; i < dirs.length; i++) {
      // Dull bits bounce back off the shield and drop to the felt.
      _a.copy(dirs[i]).multiplyScalar(0.3 * e);
      _p.copy(this.#stop).add(_a);
      _p.y = Math.max(FELT_Y + 0.02, this.#stop.y + 0.35 * e - 1.6 * e * e);
      place(mesh, i, _p, turns[i], _s);
    }
    mesh.instanceMatrix.needsUpdate = true;
    (mesh.material as THREE.MeshBasicMaterial).opacity = 0.9 * (1 - e);
  }
}

/** The Escudo that stops a blocked attack (frames after the stop). */
const BLOCK = {
  scale: [
    [0, 0.25],
    [3, 0.62],
    [16, 0.7],
  ],
  alpha: [
    [0, 0],
    [1, 1],
    [6, 0.8],
    [16, 0],
  ],
  ring: [
    [0, 0.3],
    [14, 1.5],
  ],
  ringAlpha: [
    [0, 1],
    [14, 0],
  ],
} satisfies Record<string, Key[]>;

/** The reduced-motion highlight: a soft glow disc and one ring fading in and out in place, nothing moves. */
class Calm {
  readonly group = new THREE.Group();
  active = false;
  frame = 0;
  order = 0;
  #disc: THREE.Mesh;
  #ring: THREE.Mesh;
  #hex: THREE.Mesh;
  #hexUp: boolean = false;

  constructor(kit: Kit) {
    this.#disc = new THREE.Mesh(kit.disc, glowMat('#ffffff', kit.glow));
    this.#disc.position.y = 0.006;
    this.#ring = new THREE.Mesh(kit.ring, glowMat('#ffffff'));
    this.#ring.position.y = 0.012;
    this.#hex = new THREE.Mesh(kit.hexRing, glowMat('#ffffff'));
    this.#hex.position.y = 0.012;
    this.group.add(this.#disc, this.#ring, this.#hex);
    this.group.visible = false;
  }

  play(at: THREE.Vector3, color: string, size: number, hex: boolean, order: number) {
    this.active = true;
    this.frame = 0;
    this.order = order;
    this.#hexUp = hex;
    this.group.position.set(at.x, FELT_Y, at.z);
    this.group.scale.setScalar(size);
    for (const m of [this.#disc, this.#ring, this.#hex]) (m.material as THREE.MeshBasicMaterial).color.set(color);
    this.group.visible = true;
  }

  update(dt: number) {
    this.frame += dt * FX_FPS;
    if (this.frame >= CALM_FRAMES) {
      this.active = false;
      this.group.visible = false;
      return;
    }
    const a = sample(CALM_ALPHA, this.frame);
    alpha(this.#disc, a * 0.6);
    alpha(this.#ring, this.#hexUp ? 0 : a * 0.9);
    alpha(this.#hex, this.#hexUp ? a * 0.9 : 0);
  }
}

/** A recovered piece's flourish: a gold ring on the felt, a soft glow and a few rising sparkles. */
class Flourish {
  readonly group = new THREE.Group();
  active = false;
  frame = 0;
  order = 0;
  #ring: THREE.Mesh;
  #glow: THREE.Mesh;
  #sparkles: THREE.InstancedMesh;
  #list = motes(8, 23);

  constructor(kit: Kit) {
    const { main, light } = FX_COLORS.ventaja;
    this.#ring = new THREE.Mesh(kit.ring, glowMat(light));
    this.#ring.position.y = 0.012;
    this.#glow = new THREE.Mesh(kit.disc, glowMat(main, kit.glow));
    this.#glow.position.y = 0.006;
    this.#sparkles = new THREE.InstancedMesh(kit.mote, glowMat(FX_TINTS.mote), this.#list.length);
    this.#sparkles.frustumCulled = false;
    this.group.add(this.#ring, this.#glow, this.#sparkles);
    this.group.scale.setScalar(FX_SCALE);
    this.group.visible = false;
  }

  play(at: THREE.Vector3, order: number) {
    this.active = true;
    this.frame = 0;
    this.order = order;
    this.group.position.set(at.x, FELT_Y, at.z);
    this.group.visible = true;
  }

  update(dt: number) {
    this.frame += dt * FX_FPS;
    const f = this.frame;
    if (f >= REGAIN_FRAMES) {
      this.active = false;
      this.group.visible = false;
      return;
    }
    const a = sample(REGAIN.ringAlpha, f);
    this.#ring.scale.setScalar(sample(REGAIN.ringScale, f));
    alpha(this.#ring, a);
    this.#glow.scale.setScalar(0.9);
    alpha(this.#glow, a * 0.6);
    const t = sample(REGAIN.rise, f);
    for (let i = 0; i < this.#list.length; i++) {
      const m = this.#list[i];
      const ang = m.angle + 2 * t;
      const s = Math.sin(Math.PI * clamp01(t * 1.2 - m.delay * 0.03)) * 0.9;
      _p.set(m.radius * Math.cos(ang), 0.15 + m.height * 0.5 * t, -m.radius * Math.sin(ang));
      _s.set(s, s * 2.4, s);
      place(this.#sparkles, i, _p, _q.identity(), _s);
    }
    this.#sparkles.instanceMatrix.needsUpdate = true;
    (this.#sparkles.material as THREE.MeshBasicMaterial).opacity = a;
  }
}

/** All the power up effects of one table: rigs, highlights, flourishes and their two shared lights. */
export class PowerFx {
  /** Multiplies effect time only (for inspecting the effects slowed down). */
  timeScale = 1;
  readonly root = new THREE.Group();
  #kit: Kit | null = null;
  #lights: Lights;
  #rigs = new Map<PowerKind, Rig[]>();
  #calm: Calm[] = [];
  #flourish: Flourish[] = [];
  #order = 0;

  constructor(
    private scene: THREE.Scene,
    private reduced: boolean,
  ) {
    const light = () => {
      const l = new THREE.PointLight('#ffffff', 0, 9, 2);
      l.castShadow = false;
      return l;
    };
    this.#lights = { origin: light(), impact: light() };
    this.root.name = 'PowerFx';
    scene.add(this.root, this.#lights.origin, this.#lights.impact);
  }

  get #k() {
    return (this.#kit ??= new Kit());
  }

  /** Plays an activation. With reduced motion the piece stays still and only highlights fade in and out. */
  play(job: FxJob) {
    if (this.reduced) {
      const { main } = FX_COLORS[job.kind];
      this.#highlight(job.at, main, 1, false);
      if (job.target && job.aim.style !== 'none') {
        const blue = job.aim.blocked;
        this.#highlight(job.target, blue ? FX_COLORS.defensa.main : main, job.aim.style === 'attack' ? 1.1 : 0.6, blue);
      }
      job.done?.();
      return;
    }
    const list = this.#rigs.get(job.kind) ?? [];
    this.#rigs.set(job.kind, list);
    let rig = list.find((r) => !r.active);
    if (!rig && list.length < MAX_RIGS) {
      rig = new Rig(job.kind, this.#k, this.#lights);
      this.root.add(rig.root, rig.world);
      list.push(rig);
    }
    if (!rig) {
      rig = list.reduce((a, b) => (a.order < b.order ? a : b));
      rig.stop();
    }
    rig.play(job, ++this.#order);
  }

  /** The flourish of a recovered piece at its spot on the felt. */
  flourish(at: THREE.Vector3) {
    if (this.reduced) return this.#highlight(at, FX_COLORS.ventaja.main, 0.8, false);
    let f = this.#flourish.find((x) => !x.active);
    if (!f && this.#flourish.length < MAX_RIGS) {
      f = new Flourish(this.#k);
      this.root.add(f.group);
      this.#flourish.push(f);
    }
    f ??= this.#flourish.reduce((a, b) => (a.order < b.order ? a : b));
    f.play(at, ++this.#order);
  }

  #highlight(at: THREE.Vector3, color: string, size: number, hex: boolean) {
    let c = this.#calm.find((x) => !x.active);
    if (!c && this.#calm.length < 6) {
      c = new Calm(this.#k);
      this.root.add(c.group);
      this.#calm.push(c);
    }
    c ??= this.#calm.reduce((a, b) => (a.order < b.order ? a : b));
    c.play(at, color, size, hex, ++this.#order);
  }

  /** Whether an effect is moving this piece right now. */
  holds(piece: THREE.Group) {
    for (const list of this.#rigs.values()) for (const r of list) if (r.active && r.job?.piece === piece) return true;
    return false;
  }

  update(dt: number) {
    const d = dt * this.timeScale;
    this.#lights.origin.intensity = 0;
    this.#lights.impact.intensity = 0;
    for (const list of this.#rigs.values()) for (const r of list) if (r.active) r.update(d);
    for (const c of this.#calm) if (c.active) c.update(d);
    for (const f of this.#flourish) if (f.active) f.update(d);
  }

  dispose() {
    for (const list of this.#rigs.values()) for (const r of list) r.stop();
    const mats = new Set<THREE.Material>();
    ownMaterials(this.root, mats);
    mats.forEach((m) => m.dispose());
    this.root.traverse((o) => (o as THREE.InstancedMesh).isInstancedMesh && (o as THREE.InstancedMesh).dispose());
    this.#kit?.dispose();
    this.scene.remove(this.root, this.#lights.origin, this.#lights.impact);
    this.#lights.origin.dispose();
    this.#lights.impact.dispose();
  }
}
