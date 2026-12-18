// Luxury Vanilla Coffee Room Scent Recipe — make.fun program/v1.
// One short English simmer-pot recipe from ordinary kitchen
// ingredients: exact quantities, simple steps, a vivid scent
// description, room-only and safe. Vanilla leads, coffee grounds
// it, orange and cardamom keep it bright. Deterministic output.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const CARD = [
  'VANILLA-COFFEE SIMMER SCENT (room only, makes 1 pot)',
  'You need: 750ml water, 2 tbsp whole coffee beans lightly cracked, 1 vanilla pod split lengthways, 1 tbsp cocoa nibs, peel of 1 orange in strips, 1 cinnamon stick, 4 cardamom pods bruised, 1 tsp brown sugar.',
  '1. Put everything in a small saucepan and bring just to a boil.',
  '2. Turn to the lowest simmer, lid half off, for 45-60 minutes; top up with hot water if it drops below half.',
  '3. Let it cool in the pan; the scent keeps unfolding for an hour after the heat is off.',
  'Scent: warm vanilla first, dark coffee underneath, then orange, cinnamon and a green cardamom lift — like a patisserie beside a roastery.',
  'Safety: room scent only, never on skin; never leave a simmering pan unattended.',
].join('\n');

function fail(message: string): never {
  console.error(`gate fail: ${message}`);
  process.exit(1);
}

function checkCard(text: string): number {
  const chars = [...text].length;
  if (chars < 1 || chars > 800) fail(`card is ${chars} characters, gate is 1..800`);
  if (text.trim().length === 0) fail('card must not be blank');
  if (/[\u0000-\u001f\u007f]/.test(text.replaceAll('\n', ''))) {
    fail('card contains control characters');
  }
  const lines = text.split('\n');
  if (lines.length !== 7) fail(`card must be 7 lines, got ${lines.length}`);
  const required = [
    'VANILLA-COFFEE SIMMER SCENT (room only',
    'You need: 750ml water',
    '1. Put everything',
    '2. Turn to the lowest simmer',
    '3. Let it cool',
    'Scent: warm vanilla first',
    'Safety: room scent only, never on skin',
  ];
  required.forEach((part, i) => {
    if (!lines[i].startsWith(part)) fail(`line ${i + 1} must start with: ${part}`);
  });
  // Exact, reproducible quantities for every ingredient.
  for (const measure of ['2 tbsp whole coffee beans', '1 vanilla pod split',
    '1 tbsp cocoa nibs', 'peel of 1 orange', '1 cinnamon stick',
    '4 cardamom pods', '1 tsp brown sugar', '45-60 minutes']) {
    if (!text.includes(measure)) fail(`card is missing measure: ${measure}`);
  }
  // Room-only safety: no skin use, no flammable solvent anywhere.
  for (const banned of ['alcohol', 'apply to skin', 'spray on']) {
    if (text.toLowerCase().includes(banned)) fail(`card must not mention: ${banned}`);
  }
  return chars;
}

mkdirSync(OUTPUT_DIR, { recursive: true });
const outPath = join(OUTPUT_DIR, 'entry.txt');
writeFileSync(outPath, CARD + '\n', 'utf8');

const written = readFileSync(outPath, 'utf8');
if (!written.endsWith('\n')) fail('entry.txt must end with a newline');
const text = written.slice(0, -1);
const chars = checkCard(text);
console.log(`entry.txt written: ${chars}/800 characters`);
console.log(text);
