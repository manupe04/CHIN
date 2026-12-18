/**
 * The bodegón table as a live Three.js scene. It only draws: every snapshot of the game comes in
 * through `sync`, and pointer questions go out through `hit` / drag helpers. Rules and orders stay
 * in the Svelte shell and the session.
 */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { isChin } from '../../engine/rules';
import { POWER_KIND, type GameState, type PowerId } from '../../engine/types';
import { ANCHORS } from './anchors';
import { Art, CHIN_KEY_NODE, MODELS, pieceNode } from './assets';
import { CARD_T, CHIN_POS, DECKS, FELT_Y, FOE_HAND, MY_HAND, PILE_SHOWN, PILE_X, PILE_Z, UNDER_STEP, cameraFor, handFan, powerPos, scatter, slotX } from './layout';
import { CardKit, FLAT, Label, cage, chinPlaque, fogSheet, modelPiece, powerPiece, quat, ring, setUsed, tableTop, type CardObject } from './meshes';
import { deckOf, diff, places, zoneKey, type Place } from './places';
import { Tweens } from './tweens';
import { barajaOf } from './baraja';
import { PowerFx } from './fx';
import { fxAim, type FxAim } from './fxTimeline';

export type Hit =
  | { kind: 'card'; slot: number }
  | { kind: 'pile'; pile: 0 | 1 }
  | { kind: 'deck' }
  | { kind: 'chin' }
  | { kind: 'power'; index: number };

export interface SyncInput {
  view: GameState;
  now: number;
  /** My selected Mano slot. */
  selected: number | null;
  /** Text shown over each Montón when it ends in a comodín ("pide 4 · 5"), or ''. */
  needs: [string, string];
}

/** A Power up just used (the session's notice): `n` tells one use from the next. */
export interface PowerNotice {
  n: number;
  who: 0 | 1;
  power: PowerId;
  blocked: boolean;
}

/** My Mano leans in the rack like the Blender cards: tilted back from the table, each slot turned a little. */
const HAND_TILT = FLAT + MY_HAND.tilt;
const HAND_Q = quat(HAND_TILT, 0, 0);
const handQ = (slot: number, n: number) => quat(HAND_TILT, 0, handFan(slot, n));
/** Directions of a tilted hand card: its face normal and its "up" along the card. */
const HAND_N = new THREE.Vector3(0, 0, 1).applyQuaternion(HAND_Q);
const HAND_UP = new THREE.Vector3(0, 1, 0).applyQuaternion(HAND_Q);
const FACE_UP_Q = quat(FLAT, 0, 0);
const FACE_DOWN_Q = quat(-FLAT, 0, 0);

interface Live {
  obj: CardObject;
  place: Place;
  lift: number;
}

export class TableScene {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(35, 16 / 9, 0.1, 100);
  #kit: CardKit;
  #tweens: Tweens;
  #reduced: boolean;
  #cards = new Map<number, Live>();
  #keys = new Map<number, string>();
  #last: SyncInput | null = null;
  #decks: THREE.Group[];
  #deckLabels: Label[];
  #pileBodies: THREE.Group[];
  #pileHits: THREE.Mesh[];
  #armRings: THREE.Mesh[];
  #eyeRings: THREE.Mesh[];
  #hazeRings: THREE.Mesh[];
  #needLabels: Label[];
  #slotLabels: Label[] = [];
  #chin: THREE.Group;
  /** The CHIN key of the loaded button, its rest height and how far it sinks. */
  #chinKey: { node: THREE.Object3D; y: number; travel: number } | null = null;
  #press = 0;
  #art: Art;
  #table: THREE.Object3D;
  #pieces: THREE.Object3D | null = null;
  #keyLabels: Label[] = [];
  #powers: [THREE.Group[], THREE.Group[]] = [[], []];
  #powerSig = ['', ''];
  #shields: THREE.Group[];
  #cages: THREE.Group[];
  #fogs: THREE.Mesh[];
  #shakes = new Map<number, number>();
  #hover: Hit | null = null;
  #drag: { live: Live; pile: 0 | 1 | null } | null = null;
  #ray = new THREE.Raycaster();
  #pointer = new THREE.Vector2();
  #cam = { pos: new THREE.Vector3(), look: new THREE.Vector3() };
  #time = 0;
  #prevT = 0;
  #aniso: number;
  #fx: PowerFx;
  /** Pieces an activation effect is moving: their spent flip waits until it ends. */
  #held = new Set<THREE.Group>();
  #seenNotice = 0;
  #seenRegain = 0;
  /** Pieces recovered by a Chin that still have to turn back up, with their flourish. */
  #regains: { who: 0 | 1; index: number }[] = [];

  constructor(canvas: HTMLCanvasElement, reduced: boolean) {
    this.#reduced = reduced;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    // Blender renders through Khronos PBR Neutral; three has the same curve.
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.toneMappingExposure = 1.0;
    this.#aniso = this.renderer.capabilities.getMaxAnisotropy();
    this.#art = new Art(this.#aniso);
    this.#kit = new CardKit(this.#aniso, this.#art);
    this.#tweens = new Tweens(reduced);
    this.#fx = new PowerFx(this.scene, reduced);

    const s = this.scene;
    s.background = new THREE.Color('#0d0907');
    // The tavern fades into the dark behind the table instead of a depth of field blur.
    s.fog = new THREE.Fog('#0d0907', 15, 40);
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    s.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    s.environmentIntensity = 0.16;
    pmrem.dispose();
    this.#table = tableTop(this.#aniso);
    s.add(this.#table);
    this.#lights(s);

    this.#decks = DECKS.map((d) => {
      const g = this.#kit.deck();
      g.quaternion.copy(quat(FLAT, 0, d.yaw));
      g.position.set(d.x, FELT_Y, d.z);
      s.add(g);
      return g;
    });
    this.#deckLabels = DECKS.map((d) => {
      const l = new Label(0.9, { bg: 'rgba(20,18,14,0.85)' });
      l.position.set(d.x, FELT_Y + 0.2, d.z + 1);
      s.add(l);
      return l;
    });
    this.#pileBodies = PILE_X.map((x) => {
      const g = this.#kit.deck();
      g.quaternion.copy(FACE_UP_Q);
      g.position.set(x, FELT_Y, PILE_Z);
      s.add(g);
      return g;
    });
    this.#pileHits = PILE_X.map((x, i) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2.1), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }));
      m.rotation.x = FLAT;
      m.position.set(x, FELT_Y + 0.05, PILE_Z);
      m.userData.hit = { kind: 'pile', pile: i as 0 | 1 } satisfies Hit;
      s.add(m);
      return m;
    });
    const rings = (color: string) =>
      PILE_X.map((x) => {
        const m = ring(color);
        m.position.set(x, FELT_Y + 0.008, PILE_Z);
        s.add(m);
        return m;
      });
    this.#armRings = rings('#f2b705');
    this.#eyeRings = rings('#9fe3b0');
    this.#hazeRings = rings('#c7a6ff');
    this.#needLabels = PILE_X.map((x) => {
      const l = new Label(1.9, { bg: 'rgba(20,18,14,0.88)', font: '400 40px Limelight, Georgia, serif' });
      l.position.set(x, FELT_Y + 0.3, PILE_Z + 1.25);
      s.add(l);
      return l;
    });

    this.#chin = new THREE.Group();
    this.#chin.add(chinPlaque(this.#aniso));
    this.#chin.children[0].position.y = 0.06;
    this.#chin.position.set(CHIN_POS.x, CHIN_POS.y, CHIN_POS.z);
    this.#chin.userData.hit = { kind: 'chin' } satisfies Hit;
    s.add(this.#chin);

    this.#shields = [0, 1].map((who) => {
      const g = powerPiece('escudo', 'defensa', '', this.#aniso);
      g.scale.setScalar(who ? 0.8 : 1.1);
      g.position.set(-6.2, 0.9, who ? -2.2 : 1.1);
      g.quaternion.copy(quat(0.9, 0, 0));
      g.visible = false;
      s.add(g);
      return g;
    });
    this.#cages = [0, 1].map((who) => {
      const c = cage(who ? 5.4 : 5.8);
      c.position.set(who ? FOE_HAND.x : MY_HAND.x, FELT_Y, who ? FOE_HAND.z : MY_HAND.z + 0.25);
      if (!who) c.rotation.x = -0.3;
      s.add(c);
      return c;
    });
    this.#fogs = [0, 1].map((who) => {
      const f = fogSheet(6.2, 2.4);
      if (who) f.position.set(FOE_HAND.x, FELT_Y + 0.25, FOE_HAND.z);
      else {
        // Laid over my tilted Mano, a little in front of the cards.
        f.position.set(MY_HAND.x, MY_HAND.y, MY_HAND.z).addScaledVector(HAND_N, 0.15);
        f.rotation.x = HAND_TILT;
      }
      s.add(f);
      return f;
    });
    this.#loadArt();
  }

  /** Real-time stand-ins for the Blender lights: the hanging lamp as key, a dim warm tavern behind. */
  #lights(s: THREE.Scene) {
    const L = ANCHORS.lamp;
    const warm = new THREE.Color(...L.color);
    s.add(new THREE.HemisphereLight('#ffdcae', '#1c120b', 0.18));
    const lamp = new THREE.SpotLight(warm, 330, 0, L.angle, L.blend, 2);
    lamp.position.set(L.pos[0], L.pos[1] - 0.4, L.pos[2]);
    lamp.target.position.set(L.pos[0] * 0.3, 0, L.pos[2] * 0.3 + 0.3);
    lamp.castShadow = true;
    lamp.shadow.mapSize.set(2048, 2048);
    lamp.shadow.focus = 0.72;
    lamp.shadow.bias = -0.0004;
    lamp.shadow.normalBias = 0.01;
    lamp.shadow.radius = 5;
    lamp.shadow.camera.near = 4;
    lamp.shadow.camera.far = 24;
    s.add(lamp, lamp.target);
    // A soft fill from the player's side, so the leaning Mano reads (Blender's Front_Fill).
    const front = new THREE.DirectionalLight('#ffd9b0', 0.55);
    front.position.set(0, 4, 11);
    s.add(front);
    // Cool rim from the left (Blender's Rim_Cool).
    const rim = new THREE.DirectionalLight('#9fbcff', 0.35);
    rim.position.set(-14, 8, 6);
    s.add(rim);
    // The tavern: warm sconces and the shelf lights, kept low so the background never competes with the table.
    for (const l of ANCHORS.lights) {
      if (l.kind === 'area' && l.name !== 'Shelf_Light_1') continue;
      const p = new THREE.PointLight(new THREE.Color(...l.color), l.kind === 'area' ? 24 : 14, 16, 1.6);
      p.position.set(l.pos[0], l.pos[1], l.pos[2] + (l.kind === 'area' ? 0.8 : 0.4));
      s.add(p);
    }
  }

  /** Swaps the drawn stand-ins for the Blender models as each file arrives; a failed file keeps its stand-in. */
  #loadArt() {
    const live = () => this.renderer.getContext() && !this.#disposed;
    this.#art
      .model(MODELS.env)
      .then((env) => {
        if (!live()) return;
        env.traverse((o) => {
          const m = o as THREE.Mesh;
          if (!m.isMesh) return;
          const back = m.name.startsWith('Back_');
          m.receiveShadow = !back;
          // Blender's depth of field and darker exposure keep the tavern behind the game; here it is dimmed.
          if (back) dim(m, /Tiles|Plaster/.test(m.name) ? 0.12 : 0.42);
          // Props cast; the table top and the felt only receive.
          m.castShadow = !back && !/Felt|TableTop|Thread|Cream|Tiles/.test(m.name);
        });
        this.scene.remove(this.#table);
        disposeTree(this.#table);
        this.#table = env;
        this.scene.add(env);
      })
      .catch(() => {});
    this.#art
      .model(MODELS.chin)
      .then((chin) => {
        if (!live()) return;
        chin.traverse((o) => {
          if ((o as THREE.Mesh).isMesh) o.castShadow = o.receiveShadow = true;
        });
        const key = chin.getObjectByName(CHIN_KEY_NODE);
        for (const c of [...this.#chin.children]) {
          this.#chin.remove(c);
          disposeTree(c);
        }
        this.#chin.add(chin);
        if (key) this.#chinKey = { node: key, y: key.position.y, travel: (key.userData.press_travel as number) ?? 0.05 };
      })
      .catch(() => {});
    this.#art
      .model(MODELS.powers)
      .then((pieces) => {
        if (!live()) return;
        this.#pieces = pieces;
        this.#shields.forEach((g, who) => {
          const shield = this.#piece('escudo');
          if (!shield) return;
          shield.scale.copy(g.scale);
          shield.position.copy(g.position);
          shield.quaternion.copy(g.quaternion);
          shield.visible = g.visible;
          this.scene.remove(g);
          disposeTree(g);
          this.scene.add(shield);
          this.#shields[who] = shield;
        });
        this.#powerSig = ['', ''];
        if (this.#last) this.#syncPowers(this.#last.view);
      })
      .catch(() => {});
  }

  /** A loaded piece (`null`: the Rival's neutral face-down piece), or null while powerups.glb is missing. */
  #piece(id: Parameters<typeof pieceNode>[0]) {
    const node = this.#pieces?.getObjectByName(pieceNode(id));
    return node ? modelPiece(node) : null;
  }

  /** Where a card of `place` rests, before hover lift or shake. */
  #target(place: Place, view: GameState): { p: THREE.Vector3; q: THREE.Quaternion } {
    const z = place.zone;
    if (z.kind === 'hand' && z.who === 0) {
      const n = view.players[0].hand.length;
      const p = new THREE.Vector3(slotX(z.slot, n, MY_HAND.gap, MY_HAND.x), MY_HAND.y, MY_HAND.z);
      p.addScaledVector(HAND_UP, z.depth * UNDER_STEP * 1.3).addScaledVector(HAND_N, -z.depth * CARD_T * 1.2);
      return { p, q: handQ(z.slot, n) };
    }
    if (z.kind === 'hand') {
      // The Rival's cards lie flat, turned toward the Rival as in the art; an Apilar stack peeks out toward the
      // Rival, top card highest.
      const n = view.players[1].hand.length;
      const height = view.players[1].under[z.slot].length - z.depth;
      const p = new THREE.Vector3(
        slotX(z.slot, n, FOE_HAND.gap, FOE_HAND.x),
        FELT_Y + CARD_T / 2 + 0.006 + height * CARD_T,
        FOE_HAND.z - z.depth * UNDER_STEP,
      );
      return { p, q: quat(FLAT, 0, Math.PI + scatter(place.card.id).rot * 0.15) };
    }
    const sc = scatter(place.card.id);
    const p = new THREE.Vector3(PILE_X[z.pile] + sc.dx, FELT_Y + z.index * CARD_T + CARD_T / 2 + 0.006, PILE_Z + sc.dz);
    return { p, q: quat(FLAT, 0, sc.rot) };
  }

  #deckPose(who: 0 | 1) {
    const d = this.#decks[who];
    const n = this.#last?.view.players[who].deck.length ?? 0;
    return { p: new THREE.Vector3(d.position.x, FELT_Y + Math.max(n, 1) * CARD_T + 0.02, d.position.z), q: FACE_DOWN_Q.clone() };
  }

  sync(input: SyncInput) {
    const { view, now } = input;
    const prev = this.#last;
    this.#last = input;
    const ps = places(view, now);
    const d = diff(this.#keys, ps);
    const countdown = view.phase === 'countdown';

    for (const place of d.enter) {
      const obj = this.#kit.card(place.card, barajaOf(place.card, view.options.decks));
      this.scene.add(obj);
      const live: Live = { obj, place, lift: 0 };
      this.#cards.set(place.card.id, live);
      const to = this.#target(place, view);
      const z = place.zone;
      if (place.fake) {
        // The Espejismo card turns over in place: it never travelled.
        obj.position.copy(to.p).add(new THREE.Vector3(0, 0.25, 0));
        obj.quaternion.copy(FACE_DOWN_Q);
        this.#tweens.fly(obj, to.p, to.q, { dur: 0.22, arc: 0.1 });
      } else {
        const from = (prev && deckOf(prev.view, place.card.id)) ?? (z.kind === 'hand' ? z.who : z.pile);
        const start = this.#deckPose(from);
        obj.position.copy(start.p);
        obj.quaternion.copy(start.q);
        const delay = countdown && z.kind === 'hand' ? z.slot * 0.07 + z.who * 0.05 : 0;
        this.#tweens.fly(obj, to.p, to.q, { dur: 0.42, arc: 0.6, delay });
      }
    }
    for (const place of d.move) {
      const live = this.#cards.get(place.card.id)!;
      const was = live.place.zone;
      live.place = place;
      if (this.#drag?.live === live) this.#drag = null;
      const to = this.#target(place, view);
      const arc = was.kind !== place.zone.kind ? 0.55 : 0.25;
      this.#tweens.fly(live.obj, to.p, to.q, { dur: 0.32, arc });
    }
    for (const place of d.stay) this.#cards.get(place.card.id)!.place = place;
    for (const place of ps)
      this.#kit.show(this.#cards.get(place.card.id)!.obj, place.card, place.faceUp, barajaOf(place.card, view.options.decks));

    for (const id of d.leave) {
      const live = this.#cards.get(id)!;
      this.#cards.delete(id);
      if (this.#drag?.live === live) this.#drag = null;
      const obj = live.obj;
      const remove = () => this.scene.remove(obj);
      const buried = view.piles.some((p) => p.some((c) => c.id === id));
      if (buried || live.place.fake) {
        this.#tweens.cancel(obj);
        remove();
        continue;
      }
      const owner = deckOf(view, id);
      if (owner !== null) {
        const to = this.#deckPose(owner);
        this.#tweens.fly(obj, to.p, to.q, { dur: 0.42, arc: 0.7, delay: Math.random() * 0.08, done: remove });
      } else {
        // Out of play (the Escudo saved a Chin): the cards slide off the table.
        const to = obj.position.clone().add(new THREE.Vector3(0, 0.6, -7));
        this.#tweens.fly(obj, to, obj.quaternion.clone(), { dur: 0.5, arc: 0.5, done: remove });
      }
    }
    this.#keys = new Map(ps.map((p) => [p.card.id, zoneKey(p.zone)]));

    // Mazos, the hidden part of each Montón, and the labels.
    view.players.forEach((pl, who) => {
      const top = pl.deck.at(-1);
      this.#kit.setDeck(this.#decks[who], pl.deck.length, top ? barajaOf(top, view.options.decks) : 0);
      this.#deckLabels[who].set(pl.deck.length ? String(pl.deck.length) : '');
    });
    view.piles.forEach((pile, i) => {
      const hidden = Math.max(0, pile.length - PILE_SHOWN);
      const under = pile[hidden - 1];
      this.#kit.setDeck(this.#pileBodies[i], hidden, under ? barajaOf(under, view.options.decks) : 0);
      this.#needLabels[i].set(input.needs[i]);
    });
    this.#syncSlotLabels(view);
    this.#syncPowers(view);

    view.players.forEach((pl, who) => {
      this.#shields[who].visible = pl.shield;
      this.#cages[who].visible = now < pl.lockedUntil;
      this.#fogs[who].visible = now < pl.fogUntil;
    });
  }

  #syncSlotLabels(view: GameState) {
    const hand = view.players[0].hand;
    while (this.#slotLabels.length < hand.length) {
      const l = new Label(0.7, { color: '#f3d88c' });
      this.scene.add(l);
      this.#slotLabels.push(l);
    }
    hand.forEach((_, i) => {
      const l = this.#slotLabels[i];
      l.position.set(slotX(i, hand.length, MY_HAND.gap, MY_HAND.x), FELT_Y + 0.05, MY_HAND.z + 0.95);
      const extra = view.players[0].under[i].length;
      l.set(extra ? `${i + 1}  ×${extra + 1}` : String(i + 1));
    });
  }

  #syncPowers(view: GameState) {
    view.players.forEach((pl, w) => {
      const who = w as 0 | 1;
      const sig = pl.powers.map((p) => p.id).join(',');
      if (sig !== this.#powerSig[who]) {
        for (const g of this.#powers[who]) {
          this.scene.remove(g);
          disposeTree(g);
        }
        this.#powers[who] = pl.powers.map((p, i) => {
          // The Rival's pieces are a neutral face-down token: which power ups it holds stays hidden (the three kinds
          // have different shapes, so its real pieces would give them away).
          const id = who === 0 ? p.id : null;
          const g =
            this.#piece(id) ??
            (who === 0 ? powerPiece(p.id, POWER_KIND[p.id], '', this.#aniso) : powerPiece(null, null, '', this.#aniso));
          const at = powerPos(who, i);
          g.position.set(at.x, at.y + (g.userData.base as number), at.z);
          g.rotation.y = at.yaw;
          g.userData.hit = who === 0 ? ({ kind: 'power', index: i } satisfies Hit) : null;
          this.scene.add(g);
          return g;
        });
        this.#powerSig[who] = sig;
        if (who === 0) this.#syncKeyLabels();
      }
      pl.powers.forEach((p, i) => this.#settlePower(who, i, p.used, view));
    });
  }

  /** Shows a piece spent or ready. Waits while an activation effect moves it, and while the Chin veil is up. */
  #settlePower(who: 0 | 1, i: number, used: boolean, view: GameState) {
    const g = this.#powers[who][i];
    if (!g || this.#held.has(g)) return;
    const back = !used && (g.userData.used as boolean);
    // A piece recovered by a Chin turns back up once the veil lifts, so the player sees it.
    if (back && view.phase === 'chin') return;
    if (!setUsed(g, used)) return;
    // Spent: the piece turns over and lies dull, face down.
    const piece = g.userData.piece as THREE.Group;
    const h = g.userData.height as number;
    const down = g.userData.base ? new THREE.Vector3() : new THREE.Vector3(0, h, 0);
    this.#tweens.fly(piece, used ? down : new THREE.Vector3(), used ? quat(Math.PI, 0, 0.4) : new THREE.Quaternion(), {
      dur: 0.5,
      arc: 0.6,
    });
    const r = back ? this.#regains.findIndex((x) => x.who === who && x.index === i) : -1;
    if (r >= 0) {
      this.#regains.splice(r, 1);
      this.#fx.flourish(g.position);
    }
  }

  /** The piece of `who` that played `power`: preferably one the snapshot shows spent and that has not turned yet. */
  #pieceFor(who: 0 | 1, power: PowerId, view: GameState) {
    let best = -1;
    let score = -1;
    view.players[who].powers.forEach((p, i) => {
      const g = this.#powers[who][i];
      if (p.id !== power || !g || this.#held.has(g)) return;
      const fresh = !(g.userData.used as boolean) || this.#tweens.busy(g.userData.piece as THREE.Object3D);
      const s = (p.used ? 2 : 0) + (fresh ? 1 : 0);
      if (s > score) {
        score = s;
        best = i;
      }
    });
    return best;
  }

  /** Where an effect travels to on the table (null: it stays on the piece). */
  #aimPoint(aim: FxAim): THREE.Vector3 | null {
    switch (aim.to) {
      case 'self':
        return null;
      case 'hand':
        return aim.who === 0 ? new THREE.Vector3(MY_HAND.x, MY_HAND.y, MY_HAND.z) : new THREE.Vector3(FOE_HAND.x, FELT_Y + 0.15, FOE_HAND.z);
      case 'piles':
        return new THREE.Vector3((PILE_X[0] + PILE_X[1]) / 2, FELT_Y + 0.2, PILE_Z);
      case 'deck': {
        const d = DECKS[aim.who];
        return new THREE.Vector3(d.x, FELT_Y + 0.3, d.z);
      }
    }
  }

  /**
   * Plays a Power up's activation on the piece of whoever used it (the Rival's stays its neutral token), and sends
   * it to where it hits. The piece stays bright through the effect and turns over spent once it lands. Once per `n`.
   */
  activate(n: PowerNotice) {
    const view = this.#last?.view;
    if (!view || n.n === this.#seenNotice) return;
    this.#seenNotice = n.n;
    const who = n.who;
    const i = this.#pieceFor(who, n.power, view);
    const g = i >= 0 ? this.#powers[who][i] : null;
    const spot = g ? g.position : powerPos(who, 0);
    const aim = fxAim(n.power, who, n.blocked);
    const moves = g && !this.#reduced ? g : null;
    if (moves) {
      // Whichever came first: a spent flip already under way is undone, the piece lights up again.
      const piece = moves.userData.piece as THREE.Object3D;
      this.#tweens.cancel(piece);
      piece.position.set(0, 0, 0);
      piece.quaternion.identity();
      setUsed(moves, false);
      this.#held.add(moves);
    }
    this.#fx.play({
      kind: POWER_KIND[n.power],
      piece: moves,
      at: new THREE.Vector3(spot.x, FELT_Y, spot.z),
      aim,
      target: this.#aimPoint(aim),
      done: () => {
        if (!moves) return;
        this.#held.delete(moves);
        const at = this.#powers[who].indexOf(moves);
        const now = this.#last?.view;
        if (at >= 0 && now) this.#settlePower(who, at, now.players[who].powers[at]?.used ?? false, now);
      },
    });
  }

  /** A piece recovered by a Chin: it turns back up with a small flourish when the Chin veil lifts. Once per `n`. */
  regain(r: { n?: number; who: 0 | 1; index: number }) {
    if (r.n !== undefined) {
      if (r.n === this.#seenRegain) return;
      this.#seenRegain = r.n;
    }
    this.#regains = [...this.#regains.filter((x) => x.who !== r.who || x.index !== r.index), { who: r.who, index: r.index }].slice(-4);
    const view = this.#last?.view;
    if (view) view.players[r.who].powers.forEach((p, i) => this.#settlePower(r.who, i, p.used, view));
  }

  /** The power up effects (dev tools slow them down through its `timeScale`). */
  get fx() {
    return this.#fx;
  }

  /** The Q W E key under each of my pieces. */
  #syncKeyLabels() {
    for (const l of this.#keyLabels) {
      this.scene.remove(l);
      l.dispose();
    }
    this.#keyLabels = this.#powers[0].map((g, i) => {
      const l = new Label(0.42, { color: '#f3d88c', bg: 'rgba(20,18,14,0.8)' });
      l.set('QWE'[i] ?? '');
      l.position.set(g.position.x, FELT_Y + 0.05, g.position.z + 0.72);
      this.scene.add(l);
      return l;
    });
  }

  /** A short wiggle on a Mano slot after a rejected order. */
  shake(slot: number) {
    if (!this.#reduced) this.#shakes.set(slot, 0.32);
  }
  pressChin() {
    this.#press = 1;
  }

  #setPointer(x: number, y: number) {
    const r = this.renderer.domElement.getBoundingClientRect();
    this.#pointer.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
    this.#ray.setFromCamera(this.#pointer, this.camera);
  }

  /** What is under a screen point: one of my cards, a Montón, my Mazo, the CHIN plaque or a power up. */
  hit(x: number, y: number, opts: { skipDragged?: boolean } = {}): Hit | null {
    this.#setPointer(x, y);
    const mine = [...this.#cards.values()].filter(
      (l) => l.place.zone.kind === 'hand' && l.place.zone.who === 0 && !(opts.skipDragged && this.#drag?.live === l),
    );
    const owner = new Map<THREE.Object3D, Hit>();
    for (const l of mine) if (l.place.zone.kind === 'hand') owner.set(l.obj, { kind: 'card', slot: l.place.zone.slot });
    owner.set(this.#decks[0], { kind: 'deck' });
    const targets: THREE.Object3D[] = [...mine.map((l) => l.obj), ...this.#pileHits, this.#decks[0], this.#chin, ...this.#powers[0]];
    for (const h of this.#ray.intersectObjects(targets, true)) {
      let o: THREE.Object3D | null = h.object;
      while (o) {
        const found = owner.get(o) ?? (o.userData.hit as Hit | undefined);
        if (found) return found;
        o = o.parent;
      }
    }
    return null;
  }

  hover(x: number, y: number) {
    this.#hover = this.hit(x, y);
    return this.#hover;
  }
  clearHover() {
    this.#hover = null;
  }

  /** Starts dragging the visible card of one of my slots. */
  beginDrag(slot: number) {
    for (const l of this.#cards.values()) {
      const z = l.place.zone;
      if (z.kind === 'hand' && z.who === 0 && z.slot === slot && z.depth === 0) {
        this.#tweens.cancel(l.obj);
        this.#drag = { live: l, pile: null };
        return true;
      }
    }
    return false;
  }
  /** Moves the dragged card under the pointer; returns the Montón it is over, if any. */
  dragTo(x: number, y: number): 0 | 1 | null {
    if (!this.#drag) return null;
    this.#setPointer(x, y);
    const at = new THREE.Vector3();
    if (this.#ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.9), at)) this.#drag.live.obj.position.copy(at);
    const hit = this.#ray.intersectObjects(this.#pileHits, false)[0];
    this.#drag.pile = hit ? (hit.object.userData.hit as { pile: 0 | 1 }).pile : null;
    return this.#drag.pile;
  }
  /** Lets go of the dragged card; if nothing took it, it flies back to its slot. */
  endDrag() {
    const d = this.#drag;
    this.#drag = null;
    if (!d || !this.#last || !this.#cards.has(d.live.place.card.id)) return;
    const to = this.#target(d.live.place, this.#last.view);
    this.#tweens.fly(d.live.obj, to.p, to.q, { dur: 0.25, arc: 0.1 });
  }
  get dragging() {
    return this.#drag !== null;
  }

  resize(w: number, h: number) {
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    const c = cameraFor(this.camera.aspect);
    this.camera.fov = c.fov;
    this.#cam.pos.set(c.pos.x, c.pos.y, c.pos.z);
    this.#cam.look.set(c.look.x, c.look.y, c.look.z);
    this.camera.updateProjectionMatrix();
    if (this.camera.position.lengthSq() === 0) this.camera.position.copy(this.#cam.pos);
    // The fog starts just past the table, wherever the camera had to stand.
    const fog = this.scene.fog as THREE.Fog;
    const dist = this.#cam.pos.distanceTo(this.#cam.look);
    fog.near = dist + 3;
    fog.far = dist + 26;
  }

  start() {
    this.#prevT = performance.now();
    this.renderer.setAnimationLoop((t) => this.#frame(t));
  }

  #frame(t: number) {
    const dt = Math.min((t - this.#prevT) / 1000, 0.05);
    this.#prevT = t;
    this.#time += dt;
    const k = (rate: number) => Math.min(1, dt * rate);
    this.#tweens.update(dt);
    this.#fx.update(dt);
    const input = this.#last;
    if (input) this.#animate(input, dt, k);

    const sway = this.#reduced ? 0 : 1;
    const want = new THREE.Vector3(this.#cam.pos.x + this.#pointer.x * 0.45 * sway, this.#cam.pos.y + this.#pointer.y * 0.2 * sway, this.#cam.pos.z);
    this.camera.position.lerp(want, this.#reduced ? 1 : k(3));
    this.camera.lookAt(this.#cam.look);
    this.renderer.render(this.scene, this.camera);
  }

  #animate(input: SyncInput, dt: number, k: (rate: number) => number) {
    const { view, now, selected } = input;
    const calm = this.#reduced;
    for (const [slot, left] of this.#shakes) {
      if (left - dt <= 0) this.#shakes.delete(slot);
      else this.#shakes.set(slot, left - dt);
    }
    for (const l of this.#cards.values()) {
      if (this.#tweens.busy(l.obj)) continue;
      const z = l.place.zone;
      if (this.#drag?.live === l) {
        l.obj.quaternion.slerp(FACE_UP_Q, k(12));
        continue;
      }
      const to = this.#target(l.place, view);
      if (z.kind === 'hand' && z.who === 0 && z.depth === 0) {
        const hovered = this.#hover?.kind === 'card' && this.#hover.slot === z.slot;
        const wantLift = selected === z.slot ? 0.55 : hovered ? 0.22 : 0;
        l.lift = calm ? wantLift : l.lift + (wantLift - l.lift) * k(14);
        to.p.y += l.lift + (calm ? 0 : Math.sin(this.#time * 1.6 + z.slot) * 0.012);
        to.p.z -= l.lift * 0.45;
        const shake = this.#shakes.get(z.slot);
        if (shake) to.p.x += Math.sin(shake * 60) * 0.06;
      }
      l.obj.position.copy(to.p);
      l.obj.quaternion.copy(to.q);
    }

    // Montones: armed target, Ojo de lince and the Espejismo still fooling the Rival.
    const armed = selected !== null || this.#drag !== null;
    const overPile = this.#drag?.pile ?? (this.#hover?.kind === 'pile' ? this.#hover.pile : null);
    const me = view.players[0];
    const foe = view.players[1];
    const eye = now < me.eyeUntil;
    const glow = eye && view.phase === 'playing' && isChin(view);
    const pulse = calm ? 0.5 : 0.5 + Math.sin(this.#time * 6) * 0.5;
    this.#armRings.forEach((r, i) => fade(r, armed ? (overPile === i ? 0.7 : 0.3) : 0, k(10)));
    this.#eyeRings.forEach((r) => fade(r, eye ? (glow ? 0.5 + pulse * 0.5 : 0.3) : 0, k(8)));
    const haze = foe.mirage && now < foe.mirage.until ? foe.mirage.pile : null;
    this.#hazeRings.forEach((r, i) => fade(r, haze === i ? 0.25 + pulse * 0.35 : 0, k(8)));

    for (const f of this.#fogs) {
      if (!f.visible) {
        (f.material as THREE.MeshBasicMaterial).opacity = 0;
        continue;
      }
      fade(f, 0.85, k(6));
      const map = (f.material as THREE.MeshBasicMaterial).map!;
      if (!calm) map.offset.x = (map.offset.x + dt * 0.04) % 1;
    }
    for (const s of this.#shields) if (s.visible && !calm) s.rotation.y += dt * 1.2;

    if (this.#press > 0) this.#press = Math.max(0, this.#press - dt * 4);
    const press = calm ? 0 : Math.sin(this.#press * Math.PI);
    const hoverChin = this.#hover?.kind === 'chin' ? 1 : 0;
    if (this.#chinKey) {
      // The key sinks into its brass collar; the board stays put.
      const key = this.#chinKey;
      key.node.position.y = key.y - key.travel * Math.max(press, hoverChin * 0.25);
      this.#chin.scale.setScalar(1 + hoverChin * 0.02);
    } else {
      this.#chin.position.y = CHIN_POS.y - press * 0.05;
      this.#chin.scale.setScalar(1 + hoverChin * 0.05 + press * 0.06);
    }
    this.#powers[0].forEach((g, i) => {
      const on = this.#hover?.kind === 'power' && this.#hover.index === i && !(g.userData.used as boolean);
      const rest = FELT_Y + (g.userData.base as number);
      g.position.y += ((on ? rest + 0.14 : rest) - g.position.y) * k(12);
    });
  }

  #disposed = false;

  dispose() {
    this.#disposed = true;
    this.#fx.dispose();
    this.#art.dispose();
    this.renderer.setAnimationLoop(null);
    const geos = new Set<THREE.BufferGeometry>();
    const mats = new Set<THREE.Material>();
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.geometry) geos.add(m.geometry);
      if (m.material) (Array.isArray(m.material) ? m.material : [m.material]).forEach((x) => mats.add(x));
    });
    for (const l of this.#cards.values()) this.scene.remove(l.obj);
    geos.forEach((g) => g.dispose());
    mats.forEach((m) => {
      (m as THREE.MeshStandardMaterial).map?.dispose();
      m.dispose();
    });
    this.#kit.dispose();
    if (this.#pieces) disposeTree(this.#pieces);
    (this.scene.environment as THREE.Texture | null)?.dispose();
    this.renderer.dispose();
  }
}

/** Frees what an object owns. Loaded pieces share geometry and textures with powerups.glb: only their own
 * material copies go. */
/** Darkens a background mesh's surface colour; its glow (lamps, the sign) stays. */
function dim(m: THREE.Mesh, k: number) {
  for (const mat of Array.isArray(m.material) ? m.material : [m.material]) {
    const std = mat as THREE.MeshStandardMaterial;
    std.color?.multiplyScalar(k);
  }
}

function disposeTree(root: THREE.Object3D) {
  const shared = root.userData.mats as { mat: THREE.Material }[] | undefined;
  if (shared) {
    for (const { mat } of shared) mat.dispose();
    return;
  }
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    m.geometry.dispose();
    for (const mat of Array.isArray(m.material) ? m.material : [m.material]) {
      (mat as THREE.MeshStandardMaterial).map?.dispose();
      mat.dispose();
    }
  });
}

function fade(m: THREE.Mesh, to: number, k: number) {
  const mat = m.material as THREE.MeshBasicMaterial;
  mat.opacity += (to - mat.opacity) * k;
}
