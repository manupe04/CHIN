/**
 * Inclina la carta hacia el puntero, como si se la sostuviera con la mano.
 * Solo escribe variables CSS (`--rx`, `--ry`, `--mx`, `--my`); el dibujo lo resuelve la hoja de estilos.
 */
export function tilt(node: HTMLElement) {
  const move = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    const r = node.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    node.style.setProperty('--ry', `${(x * 20).toFixed(1)}deg`);
    node.style.setProperty('--rx', `${(-y * 16).toFixed(1)}deg`);
    node.style.setProperty('--mx', `${((x + 0.5) * 100).toFixed(0)}%`);
    node.style.setProperty('--my', `${((y + 0.5) * 100).toFixed(0)}%`);
  };
  const leave = () => {
    for (const k of ['--rx', '--ry', '--mx', '--my']) node.style.removeProperty(k);
  };
  node.addEventListener('pointermove', move);
  node.addEventListener('pointerleave', leave);
  return {
    destroy() {
      node.removeEventListener('pointermove', move);
      node.removeEventListener('pointerleave', leave);
    },
  };
}

export const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
