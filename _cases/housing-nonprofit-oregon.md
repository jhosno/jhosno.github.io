---
layout: work
title: Housing nonprofit, Oregon
work: housing
thesis: The mockup had one opinion and the page builder had another. My job was to make them agree.
description: Building an Oregon housing nonprofit’s website in WordPress and WPBakery, from an approved Adobe XD mockup, measured section by section.
permalink: /cases/housing-nonprofit-oregon/
alternates:
  en: /cases/housing-nonprofit-oregon/
  es: /es/cases/housing-nonprofit-oregon/
facts:
  what: Website of a housing nonprofit in Oregon
  role: WordPress build from the approved mockup
  stack: WordPress · TheGem · WPBakery · CSS
  period: October 2026 — now
  outcome: In staging, a few pixels from the design
---

The organization builds housing in Oregon and supports people on the way to a stable home. It stays unnamed here.

The design was already approved in Adobe XD, and the tools were already chosen: TheGem as the theme and WPBakery as the page builder. I did the implementation.

---

A page builder brings its own habits, and none of them were in the mockup.

- Text came out tiny, because the theme changes what a “rem” is worth.
- White gaps showed up between sections that should touch.
- Every button carried invisible margins: boxes drawn at 230 px measured 274.
- The gradient over the main photo was there, but hidden by the builder itself.

> On screen it looked “almost right”. Almost is the expensive part.

---

### Global first, page last

Fonts, sizes, colors and buttons went into the theme options. The child theme only covers what the options cannot, and the page was built at the end, on top of that.

### One line that everything starts from

The logo, the headline and the first block share the same left edge at any screen width, because all three read a single value.

```css
--edge: max(80px, calc((100vw - 1640px) / 2));
```

### Pieces, not pages

The first program page has nine sections and is made almost entirely of classes that already existed for the home. What was new was written so its two sister pages can use it too.

### The client can edit it

The home is 11 rows in the builder. Any text or photo can be changed without touching the code.

---

I measured the finished home against the mockup at 1920 px. Every section landed within a few pixels.

```text
hero                 720 px
three calls to act   230 px
the problem          500 px
support housing      340 px
in their words       271 px
2025 impact          436 px
footer                79 px
```

Heights measured in the browser.
{:.cap}

The site is still in staging, ahead of launch.
