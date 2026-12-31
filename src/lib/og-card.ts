import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import satori from 'satori';
import { createElement, type CSSProperties, type ReactNode } from 'react';
import { socialImage, site } from '@/config/site';
import { Resvg } from '@resvg/resvg-js';

const font = (file: string) => readFileSync(resolve(process.cwd(), 'src/assets/fonts', file));

const serif = font('InstrumentSerif-Regular.ttf');
const mono = font('JetBrainsMono-Regular.ttf');

// Satori renders without a browser or CSS custom properties.
const PAPER = '#fbfbf8';
const INK = '#202420';
const MUTED = '#5f6066';
const FAINT = '#919195';
const TERTIARY = '#456451';
const RULE = '#d7d7e3';

// Satori lays out social previews in image pixels during the build.
const cardStyle = {
  padding: '72px 80px',
  labelSize: 22,
  labelTracking: 3,
  titleTracking: -1,
  gap: 26,
  ruleWidth: 96,
  stroke: 2,
} as const;

function element(type: 'div', style: CSSProperties, children?: ReactNode) {
  return createElement(type, { style }, children);
}

export type CardInput = {
  eyebrow: string;
  title: string;
  footerLeft?: string;
  footerRight?: string;
};

const titleSize = (title: string) => (title.length > 58 ? 62 : title.length > 38 ? 74 : 88);

export async function renderCard({
  eyebrow,
  title,
  footerLeft = site.name,
  footerRight = '',
}: CardInput): Promise<Buffer> {
  const card = element(
    'div',
    {
      width: '100%',
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      background: PAPER,
      padding: cardStyle.padding,
      fontFamily: 'Instrument Serif',
    },
    [
      // Eyebrow + short rule
      element('div', { display: 'flex', flexDirection: 'column' }, [
        element(
          'div',
          {
            display: 'flex',
            fontFamily: 'JetBrains Mono',
            fontSize: cardStyle.labelSize,
            letterSpacing: cardStyle.labelTracking,
            textTransform: 'uppercase',
            color: TERTIARY,
          },
          eyebrow,
        ),
        element('div', {
          marginTop: cardStyle.gap,
          width: cardStyle.ruleWidth,
          height: cardStyle.stroke,
          background: RULE,
          display: 'flex',
        }),
      ]),

      element(
        'div',
        {
          display: 'flex',
          fontSize: titleSize(title),
          lineHeight: 1.1,
          color: INK,
          letterSpacing: cardStyle.titleTracking,
        },
        title,
      ),

      element(
        'div',
        {
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontFamily: 'JetBrains Mono',
          fontSize: cardStyle.labelSize,
          color: MUTED,
          borderTop: `${cardStyle.stroke}px solid ${RULE}`,
          paddingTop: cardStyle.gap,
        },
        [
          element('div', { display: 'flex' }, footerLeft),
          element('div', { display: 'flex', color: FAINT }, footerRight),
        ],
      ),
    ],
  );

  const svg = await satori(card, {
    width: socialImage.width,
    height: socialImage.height,
    fonts: [
      { name: 'Instrument Serif', data: serif, weight: 400, style: 'normal' },
      { name: 'JetBrains Mono', data: mono, weight: 400, style: 'normal' },
    ],
  });

  return Buffer.from(
    new Resvg(svg, { fitTo: { mode: 'width', value: socialImage.width } }).render().asPng(),
  );
}
