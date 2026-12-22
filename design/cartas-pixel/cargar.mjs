// Carga los módulos de src/ui/pixel desde Node.
//
// Node 24 ejecuta TypeScript quitando los tipos, pero no completa la extensión de los imports
// como hace Vite. Este gancho prueba con `.ts`, y con `/index.ts`, cuando un import relativo no la trae.
import { registerHooks } from 'node:module';

registerHooks({
  resolve(spec, ctx, next) {
    try {
      return next(spec, ctx);
    } catch (err) {
      if (!/^\.\.?\//.test(spec) || /\.[a-z]+$/i.test(spec)) throw err;
      try {
        return next(`${spec}.ts`, ctx);
      } catch {
        return next(`${spec}/index.ts`, ctx);
      }
    }
  },
});

const src = new URL('../../src/ui/pixel/', import.meta.url);

/** Importa un módulo de src/ui/pixel por su nombre de archivo, por ejemplo `layout.ts`. */
export const pixel = (file) => import(new URL(file, src).href);
