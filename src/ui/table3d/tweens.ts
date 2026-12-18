/** A hand-rolled tween list: objects fly along an arc from where they are to a target pose. */
import * as THREE from 'three';

interface Tween {
  obj: THREE.Object3D;
  p0: THREE.Vector3;
  q0: THREE.Quaternion;
  p1: THREE.Vector3;
  q1: THREE.Quaternion;
  t: number;
  delay: number;
  dur: number;
  arc: number;
  done?: () => void;
}

const ease = (k: number) => 1 - Math.pow(1 - k, 3);

export class Tweens {
  #list: Tween[] = [];
  /** With reduced motion every tween lands at once. */
  constructor(private instant: boolean) {}

  /** Flies `obj` to a pose. A tween already running on the same object is replaced. */
  fly(obj: THREE.Object3D, p1: THREE.Vector3, q1: THREE.Quaternion, o: { dur?: number; arc?: number; delay?: number; done?: () => void } = {}) {
    this.cancel(obj);
    if (this.instant) {
      obj.position.copy(p1);
      obj.quaternion.copy(q1);
      o.done?.();
      return;
    }
    this.#list.push({
      obj,
      p0: obj.position.clone(),
      q0: obj.quaternion.clone(),
      p1: p1.clone(),
      q1: q1.clone(),
      t: 0,
      delay: o.delay ?? 0,
      dur: o.dur ?? 0.32,
      arc: o.arc ?? 0.4,
      done: o.done,
    });
  }

  busy(obj: THREE.Object3D) {
    return this.#list.some((t) => t.obj === obj);
  }

  cancel(obj: THREE.Object3D) {
    this.#list = this.#list.filter((t) => t.obj !== obj);
  }

  update(dt: number) {
    for (let i = this.#list.length - 1; i >= 0; i--) {
      const tw = this.#list[i];
      if (tw.delay > 0) {
        tw.delay -= dt;
        continue;
      }
      tw.t += dt;
      const k = ease(Math.min(tw.t / tw.dur, 1));
      tw.obj.position.lerpVectors(tw.p0, tw.p1, k);
      tw.obj.position.y += Math.sin(k * Math.PI) * tw.arc;
      tw.obj.quaternion.slerpQuaternions(tw.q0, tw.q1, k);
      if (tw.t >= tw.dur) {
        this.#list.splice(i, 1);
        tw.done?.();
      }
    }
  }
}
