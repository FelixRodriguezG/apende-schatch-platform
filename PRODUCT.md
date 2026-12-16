# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Hugo, a 7-year-old learning Scratch, always together with his teacher. The teacher gives him Scratch classes and uses the site during or right after a class so Hugo can review block structures he finds hard to understand and remember, and practise building small programs. Hugo is still learning to read. The site greets him by name ("Hugo").

## Product Purpose

A place to review and practise Scratch through small chained tutorials ("crear una web que sir de plataforma para aprender scratch"). Each program teaches something that is applied in the next one, until every Scratch element is known. The difficulty grows progressively along several paths while exploring blocks and logic structures. Success: Hugo understands and remembers blocks and structures, and can build the programs himself in Scratch.

## Positioning

Built for one specific child and his teacher's lessons, not a generic course: the site shows each step with drawn blocks and what will happen on the stage, and Hugo builds it in the real Scratch editor ("Ver bloques + hacerlo en Scratch"). It links cause and effect: what you put in, what you will see.

## Operating Context

- Used in session with the teacher present, on a laptop/desktop or a tablet, next to the real Scratch editor (same device or a separate one).
- Sections: welcome page with path selection (Iniciación, Animación, Juegos, Creador), adventure map per path, lesson pages with steps and stage, block cards ("fichas"), logic structures ladder ("estructuras"), and a physics lab ("Física").
- Uses the official Scratch library assets.

## Capabilities and Constraints

- Astro static site (`astro` 7.5.1); progress (stars) saved locally.
- Read-aloud button: the Scratch cat appears with a speech bubble that also shows the spoken text.
- Stars / saved progress; review cards per block; minimal text, very visual.
- Games path includes many mini games (Snake, Flappy Bird, piano, dinosaur runner, simple spaceship game) and the Creator path builds more complex games from structures built in the mini games; also a personalised Christmas card and a quiz.
- Física is the most technical section (gravity, inertia, collisions…) and needs an adult alongside.
- Language of the interface: Spanish.

## Brand Commitments

- Name: Aprende Scratch. Greeting addresses Hugo by name; welcome message is large.
- Scratch cat as the helper character; official Scratch block category colors.
- Existing visual system documented in `design/system.md`.

## Evidence on Hand

- Curriculum and lessons: `src/data/lessons.ts`, `src/data/paths.ts`, `src/data/structures.ts`, `src/data/blocks.ts`.
- Requirements log: `odd/tasks/aprende-scratch.md`.
- Official Scratch assets: `src/data/assets.ts`, `public/`.
- No testimonials, metrics or other learners; do not invent them.

## Product Principles

1. Visual first: pictures, drawn blocks and read-aloud carry the meaning; text is short and secondary.
2. Each step links cause and effect: the blocks you place and what the stage will show.
3. Every lesson builds on the previous one; difficulty grows gradually.
4. Practice happens in the real Scratch editor; the site guides and reviews.
5. Designed for a 7-year-old with his teacher beside him, not for unsupervised self-study.

## Accessibility & Inclusion

- Pre-reader / early reader: every instruction must be available through read-aloud and understandable from images.
- Large touch targets and text; works with touch (tablet) and mouse (computer).
- Visible focus outline (`--focus`).
