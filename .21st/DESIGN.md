# Design direction

- Dark and English by default; light and French only once chosen.
- Space Grotesk for text, JetBrains Mono for code only. Teal (`--signal`) is the site; each project adds one color of its own (`data-accent`), shared by its cube, row, drawing and hero shape. Square corners, hairline rules, no cards, badges, gradients or emoji.
- Layout: section title in the margin, plain rows beside it. Projects, jobs and essays share the same row.
- Motion runs only in response to load, scroll or the cursor, and respects reduced motion.

## Decisions

- 2026-12-24: "Project Index" chosen for the whole site. Structure adapted from
  [Project Index by ssychui](https://21st.dev/@ssychui/components/project-index);
  colors, type and drawings are our own.
- 2026-12-24: hero became one screen with a single object that turns into each
  project, after block.xyz (one calm stage, names along the bottom that change
  what is in the middle, the name alone before the rest fades in). Ours is one
  set of voxels rearranging, not separate videos.
- 2026-12-24: the "How my interests connect" graph was removed as pretentious.
  Show, don't claim: a playable beat maker took its place. Its grid layout is
  adapted from [Beat Machine by emiralbayrak038](https://21st.dev/@emiralbayrak038/components/beat-machine).
- 2026-12-24: the beat maker was removed again; the About section stays plain.
- 2026-12-24: more color, with teal kept as the foundation. Color always means
  something: which project, which cluster, how high, what material.
- 2026-12-24: physicsforge's hero shape runs the real 2D wave equation. Written
  for this site, no code taken. [Isometric Wave Grid](https://21st.dev/@jahed/components/isometric-wave-grid-background)
  and [Kinetic Grid](https://21st.dev/@satoriui/components/kinetic-grid) were
  looked at for how a surface answers the cursor and a click.
- 2026-12-24: copy is first person, plain and warm in both languages. No em
  dashes, no big claims. French keeps "courriel" and spaces before : ; ? !.
- 2026-12-24: coursework became a list beside one drawing board. Each class
  plays its idea once (descent, convolution, Fourier, a phase portrait) and
  rests, with its formula in MathML. The drawings are computed, not traced.
  Behavior after [Interactive List Preview](https://21st.dev/@hyperiux/components/interactive-list-preview)
  and [Hover Image List](https://21st.dev/@educalvolpz/components/hover-image-list).
- 2026-12-24: "Ties" shows one landmark per place, built from the hero's blocks:
  the Clemente Bridge, the Château Frontenac, the Eiffel Tower. Only flags and
  names beside it; no summaries, and no "in blocks" in captions.
- 2026-12-24: tools are a real matrix (cube = used there, dot = not) that can be
  transposed. A cube needs proof in the code or the résumé.
- 2026-12-24: award rosettes are rose curves, r = cos(kθ), and turn by one petal.
- 2026-12-24: math shows up as working drawings, never as decoration or a boast.
  Copy leans toward theory (what models learn and why), not GPU work.
- 2026-12-24: the board also covers linear algebra, differential equations,
  optimization, probability and formal methods; tools used only in class get
  their own "Classes" row.
- 2026-12-24: page changes clear the old page before the new one settles in, so
  text never overlaps. Theme and language dissolve in place, after the fade in
  [Theme Transition](https://21st.dev/@goosen-x/components/gooseui-theme-transition).
  Nothing may block a click: pressing during an animation ends it.
- 2026-12-24: formulas are set in display style, so fractions and sums stay full
  size. Accents (a hat, a bar) use no `accent` attribute: it drops them onto the
  letter. Exponents get no space around their operators.
- 2026-12-24: classes carry no dates; dating only some of them looked
  inconsistent. "At ENSEA" stays, since it is a place. Never publish instructors, rooms, times or class numbers.
- 2026-12-24: the cryptography board runs a real cipher (XTEA) in ECB and CTR
  mode on one picture.
- 2026-12-24: "Email me" buttons are gone. The address in Contact copies itself
  on a click with a mouse and opens the mail app on a phone, after
  [Copy email](https://21st.dev/@xevrion/components/xevrion-copy-email).
- 2026-12-24: a shelf of games was tried in About and taken out again.
- 2026-12-24: the 404 page is a 4, a ghost and a 4 ("This page ghosted you."),
  in the hero's cubes. The ghost is ghosteau. It loads only on that page.
- 2026-12-24: the name follows the reader's language: Manny McGrail in English,
  Emmanuel McGrail in French (`NAME` in content.ts). Never mix them on a page.
  The link preview exists in both: og.png, and og-fr.png for French essays.
- 2026-12-24: say what a thing is and stop. No "drawn live", no punchline after
  the fact, no "not just X", no tools with feelings, no question answered in the
  next line. Class captions name the method (Buffon's needle, ECB and CTR).
