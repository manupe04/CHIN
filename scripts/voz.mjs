// Graba la voz del Conserje con ElevenLabs y la deja en public/voz/<idioma>/<clave>.mp3 (ADR 0004).
//
//   VOZ_ES=<id de voz> VOZ_EN=<id de voz> node scripts/voz.mjs [--forzar] [--solo es|en]
//
// La clave de ElevenLabs no va en este archivo ni en el repositorio: se lee de ELEVENLABS_API_KEY.
// Los archivos que ya existen no se vuelven a grabar (cada carácter gasta créditos), salvo con --forzar.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const text = JSON.parse(readFileSync(join(root, 'src/game/tutorial-text.json'), 'utf8'));
const args = process.argv.slice(2);
const force = args.includes('--forzar');
const only = args.includes('--solo') ? args[args.indexOf('--solo') + 1] : null;
const voices = { es: process.env.VOZ_ES, en: process.env.VOZ_EN };
const key = process.env.ELEVENLABS_API_KEY;
const model = process.env.VOZ_MODELO ?? 'eleven_multilingual_v2';

/** Las mismas claves que arma voiceLines() en src/game/tutorial.ts. */
function lines(lang) {
  const t = text[lang];
  const out = [{ key: 'intro', text: t.intro }];
  for (const [id, l] of Object.entries(t.lessons)) {
    l.say.forEach((s, i) => out.push({ key: `${id}-${i + 1}`, text: s }));
    out.push({ key: `${id}-fin`, text: l.done });
  }
  out.push({ key: 'outro', text: t.outro });
  return out;
}

if (!key) throw new Error('Falta ELEVENLABS_API_KEY');
for (const lang of Object.keys(text)) {
  if (only && only !== lang) continue;
  const voice = voices[lang];
  if (!voice) throw new Error(`Falta el id de voz para "${lang}" (VOZ_${lang.toUpperCase()})`);
  const dir = join(root, 'public/voz', lang);
  mkdirSync(dir, { recursive: true });
  let spent = 0;
  for (const line of lines(lang)) {
    const file = join(dir, `${line.key}.mp3`);
    if (existsSync(file) && !force) continue;
    const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice}?output_format=mp3_44100_64`, {
      method: 'POST',
      headers: { 'xi-api-key': key, 'content-type': 'application/json' },
      body: JSON.stringify({ text: line.text, model_id: model, language_code: lang }),
    });
    if (!res.ok) throw new Error(`${lang}/${line.key}: ${res.status} ${await res.text()}`);
    writeFileSync(file, Buffer.from(await res.arrayBuffer()));
    spent += line.text.length;
    console.log(`${lang}/${line.key}.mp3`);
  }
  console.log(`${lang}: ${spent} caracteres grabados`);
}
