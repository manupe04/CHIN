<!--
  LogroCap: the bottle cap of a Logro, 32 x 32 art pixels (design/pixel/sources/logros/, `npm run logros`). One that is
  hidden shows a question mark; one still to be won is in shadow. It is decoration: whoever shows it says the rest.

  Props
    id       the Logro.
    won      it was won.
    scale    CSS pixels for each art pixel, a whole number.
-->
<script lang="ts">
  import { logroOf, type LogroId } from '../logros/logros';

  let { id, won, scale = 1 }: { id: LogroId; won: boolean; scale?: number } = $props();

  const art = import.meta.glob('../assets/pixel/logros/*.png', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
  const secret = $derived(!won && !!logroOf(id).hidden);
</script>

<img src={art[`../assets/pixel/logros/${secret ? 'oculto' : id}.png`]} class:shut={!won && !secret} width={32 * scale} height={32 * scale} alt="" />

<style>
  img {
    display: block;
    flex: none;
    image-rendering: pixelated;
  }
  .shut {
    filter: brightness(0.45) saturate(0.35);
  }
</style>
