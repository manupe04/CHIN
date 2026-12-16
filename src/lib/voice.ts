/**
 * La voz del Conserje. Son archivos de audio ya generados (ADR 0004): acá solo se reproducen.
 * Si un archivo falta o el navegador no deja sonar, el tutorial sigue igual con el texto.
 */
let current: HTMLAudioElement | null = null;

export function hush() {
  current?.pause();
  current = null;
}

/** Dice una línea y devuelve cómo callar esa línea, sin cortar otra que haya empezado después. */
export function speak(lang: string, key: string, volume: number): () => void {
  hush();
  if (volume <= 0 || typeof Audio === 'undefined') return () => {};
  const audio = new Audio(`${import.meta.env.BASE_URL}voz/${lang}/${key}.mp3`);
  audio.volume = Math.min(1, volume);
  current = audio;
  audio.play().catch(() => {
    if (current === audio) current = null;
  });
  return () => {
    audio.pause();
    if (current === audio) current = null;
  };
}
