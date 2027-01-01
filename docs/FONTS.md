# Editorial fonts

These fonts are served from `public/fonts/editorial/`. The directory includes their SIL Open Font License.

| File | Family | Source | Changes |
|---|---|---|---|
| InstrumentSerif-Regular/Italic.woff2 | Instrument Serif | github.com/google/fonts | Latin subset |
| JetBrainsMono.woff2 | JetBrains Mono | github.com/google/fonts | Latin subset |
| TiroDevanagariHindi.woff2 | Tiro Devanagari Hindi (fallback for `hi`) | github.com/google/fonts | Devanagari subset |
| GeistMono.woff2 | Geist Mono | packages/ui/src/fonts | Regular, Latin and punctuation |

The homepage also uses `Signature.woff2`, a subset of Tiro for the Hindi name.
Keep the full Devanagari fallback in place. If the name changes, regenerate the subset
from `public/fonts/editorial/` with FontTools using the new value of `identity.nameHi`.

```sh
pyftsubset TiroDevanagariHindi.woff2 --text='अंकित द्विवेदी' --flavor=woff2 --output-file=Signature.woff2
```

The embedded `src/assets/fonts/PortfolioDisplay.woff2` is an uppercase display subset
of Six Caps (U+0020–005F). Its license is in `public/fonts/six-caps/`.
The TTF files in `src/assets/fonts/` are used only to generate social cards.

Copyrights: Merriweather © 2020 The Merriweather Project Authors; Instrument Serif and
Instrument Sans © 2022 The Instrument Serif / Instrument Sans Project Authors; JetBrains Mono
© 2020 The JetBrains Mono Project Authors; Tiro Devanagari Hindi © 2020 The Indigo Project
Authors; Geist Mono © Vercel.
