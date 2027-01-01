import { readdirSync, readFileSync, unlinkSync } from 'node:fs';
import { join, parse } from 'node:path';
import { fileURLToPath } from 'node:url';

// Astro keeps some frontmatter images alongside their optimized variants.
// Only remove generated originals with a matching WebP and no published reference.
export function pruneImages({ dir }) {
  const root = fileURLToPath(dir);
  const files = readdirSync(root, { recursive: true });
  const assets = files.filter((file) => parse(file).dir === '_astro');
  const originals = assets.filter((file) => {
    if (!/\.(png|jpe?g|webp)$/i.test(file)) return false;
    const prefix = parse(file).name + '_';
    return assets.some((other) => parse(other).base.startsWith(prefix) && other.endsWith('.webp'));
  });

  const references = files
    .filter((file) => /\.(html|css|m?js|json|xml|txt|svg|webmanifest)$/i.test(file))
    .map((file) => readFileSync(join(root, file), 'utf8'))
    .join('\n');
  for (const file of originals) {
    if (!references.includes(parse(file).base)) unlinkSync(join(root, file));
  }
}
