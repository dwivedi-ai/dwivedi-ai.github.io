import { readFileSync } from 'node:fs';
import type { ImageMetadata } from 'astro';
import { Resvg } from '@resvg/resvg-js';
import { createElement as h } from 'react';
import satori, { type Font } from 'satori';
import sharp from 'sharp';
import { socialImage, site } from '@/config/site';

export type CardInput = {
  title: string;
  label: string;
  ending?: string;
  footer: string;
  image?: ImageMetadata;
};

const fonts: Font[] = [
  { name: 'Serif', data: readFileSync('src/assets/fonts/InstrumentSerif-Regular.ttf') },
  {
    name: 'Serif',
    style: 'italic',
    data: readFileSync('src/assets/fonts/InstrumentSerif-Italic.ttf'),
  },
  { name: 'Mono', data: readFileSync('src/assets/fonts/JetBrainsMono-Regular.ttf') },
];
const { width, height } = socialImage;
const inset = 72;
const paper = '#030508';

// Keep the artwork on the right and fade it into the title area.
async function artwork(image: ImageMetadata) {
  const source = (image as ImageMetadata & { fsPath: string }).fsPath;
  if (!source) throw new Error('Missing source path for social image: ' + image.src);
  const mask =
    Buffer.from(`<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
    <linearGradient id="fade">
      <stop offset="32%" stop-color="white" stop-opacity="0"/>
      <stop offset="52%" stop-color="white" stop-opacity=".12"/>
      <stop offset="76%" stop-color="white"/>
    </linearGradient>
    <rect width="100%" height="100%" fill="url(#fade)"/>
  </svg>`);
  const artWidth = Math.round(width * 0.68);
  return sharp(source)
    .rotate()
    .resize(artWidth, Math.round(height * 1.25))
    .extract({ left: 0, top: Math.round(height * 0.125), width: artWidth, height })
    .extend({ left: width - artWidth, background: paper })
    .composite([{ input: mask, blend: 'dest-in' }])
    .png()
    .toBuffer();
}

async function lettering({ title, label, ending, footer, image }: CardInput) {
  const maxWidth = image ? 656 : width - 2 * inset;
  const words = title.split(/\s+/);
  const italicStart =
    ending && title.endsWith(ending) ? words.length - ending.split(' ').length : words.length;

  // Measure the actual glyphs so wide names and multi-line titles fit the same canvas.
  for (let size = image ? 136 : 156; size >= 32; size -= 4) {
    let fits = true;
    const heading = h(
      'div',
      {
        id: 'title',
        style: {
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          width: maxWidth,
          fontFamily: 'Serif',
          fontSize: size,
          letterSpacing: '-0.035em',
          lineHeight: 1.02,
          columnGap: size * 0.17,
        },
      },
      words.map((word, i) =>
        h(
          'span',
          {
            style: {
              whiteSpace: 'nowrap',
              flexShrink: 0,
              fontStyle: i >= italicStart ? 'italic' : 'normal',
            },
          },
          word,
        ),
      ),
    );
    const card = h(
      'div',
      {
        style: {
          width,
          height,
          padding: inset,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          color: '#fff',
          fontFamily: 'Mono',
        },
      },
      h(
        'div',
        {
          style: { fontSize: 26, letterSpacing: 1.8, color: '#bad5f3', textTransform: 'uppercase' },
        },
        site.name + '   /   ' + label,
      ),
      heading,
      h('div', { style: { fontSize: 26, color: '#d6e5f7' } }, footer),
    );
    const svg = await satori(card, {
      width,
      height,
      fonts,
      onNodeDetected(node) {
        if (node.props.id === 'title' && node.height > height * 0.53) fits = false;
        if (node.type === 'span' && node.width > maxWidth) fits = false;
      },
    });
    if (fits) return new Resvg(svg).render().asPng();
  }
  throw new Error('Social title does not fit: ' + title);
}

export async function renderCard(input: CardInput) {
  const layers: sharp.OverlayOptions[] = [];
  if (input.image) layers.push({ input: await artwork(input.image) });
  layers.push({ input: Buffer.from(await lettering(input)) });
  return sharp({ create: { width, height, channels: 3, background: paper } })
    .composite(layers)
    .jpeg({ quality: 92, mozjpeg: true })
    .toBuffer();
}
