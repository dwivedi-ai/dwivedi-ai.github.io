# Fonts of the reference design system

The families the Site and vanGogh brands name (`fixtures/ds/tokens`), registered by the build
script (`@fonts "fonts"`) and by `vangogh ds-check|render --fonts fixtures/ds/fonts`, so text is
measured and drawn the same on every machine. `fonts.json` maps each file to its family.
All are under the SIL Open Font License 1.1 (`OFL.txt`); install them to see the Site brand in
the editor.

| File | Family | Source | Changes |
|---|---|---|---|
| Merriweather-Regular/Bold.ttf | Merriweather | Google Fonts (static 400/700) | none (Reserved Font Name) |
| InstrumentSerif-Regular/Italic.ttf | Instrument Serif | github.com/google/fonts | Latin subset |
| InstrumentSans.ttf | Instrument Sans | github.com/google/fonts | Latin subset, wdth pinned to 100 |
| JetBrainsMono.ttf | JetBrains Mono | github.com/google/fonts | Latin subset |
| TiroDevanagariHindi.ttf | Tiro Devanagari Hindi (fallback for `hi`) | github.com/google/fonts | Devanagari subset |
| GeistMono.ttf | Geist Mono | packages/ui/src/fonts (WOFF2 → TTF) | none |

Copyrights: Merriweather © 2020 The Merriweather Project Authors; Instrument Serif and
Instrument Sans © 2022 The Instrument Serif / Instrument Sans Project Authors; JetBrains Mono
© 2020 The JetBrains Mono Project Authors; Tiro Devanagari Hindi © 2020 The Indigo Project
Authors; Geist Mono © Vercel.
