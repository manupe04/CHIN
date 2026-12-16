/**
 * La voz del Conserje. Son archivos de audio ya generados (ADR 0004): acá solo se reproducen.
 * Si un archivo falta o el navegador no deja sonar, el tutorial sigue igual con el texto.
 */
let current: HTMLAudioElement | null = null;

export function hush() {
  current?.pause();
  current = null;
}

export function speak(lang: string, key: string, volume: number) {
  hush();
  if (volume <= 0 || typeof Audio === 'undefined') return;
  const audio = new Audio(`${import.meta.env.BASE_URL}voz/${lang}/${key}.mp3`);
  audio.volume = Math.min(1, volume);
  current = audio;
  audio.play().catch(() => {
    if (current === audio) current = null;
  });
}
