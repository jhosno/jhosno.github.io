---
layout: work
title: Creatienda
work: creatienda
thesis: A system that crashes tells you. The one that worried me was the one that stopped working and said nothing.
description: 'Two and a half years on a multi-tenant e-commerce SaaS: isolated stores, instant sign-up, and tools that make silent failures visible.'
permalink: /cases/creatienda/
alternates:
  en: /cases/creatienda/
  es: /es/cases/creatienda/
facts:
  what: Multi-tenant e-commerce SaaS for merchants in Chile
  role: Lead contributor, in a core team of two
  stack: Laravel · Livewire · React · MySQL · Redis
  period: 2024 — 2026
  outcome: 117 releases between May and October 2026
shots:
  - src: /assets/images/works/creatienda-editor.png
    width: 1520
    height: 950
    alt: The Creatienda store editor with its style panel
    caption: 'The store editor: themes, fonts, colors and sections, with a live preview.'
---

Creatienda lets a merchant open and run an online store. Each store lives in its own database, with its own domain, theme, payment methods and sales channels.

I joined in May 2024, on code someone else had started a year before. There was no window to stop it: taking the system down takes down every store at once.

By October 2026, about 79 % of the repository's commits were mine. It was never solo work: I shared the core with another developer, and we split the tests almost evenly.

---

The hardest problems did not throw errors.

- A queue with no worker behind it. The panel says “connected” and nothing is ever sent.
- A 502 from the web server that leaves no exception and no line in the log.
- Two stores created weeks apart, born with different settings.
- A misspelled permission. It does not fail, it just answers “no” to everyone.

> A quiet log reads as “nothing is failing”. Sometimes it meant nothing had even been tried.

---

### The storefront first, then everything behind it

In 2024 the work was what a shopper sees: themes, catalog, cart, checkout and the first payment providers. In 2025 it moved to running a store: shipping quotes, custom domains, plans and platform metrics. Only then, with dozens of stores in production, came the part nobody sees, and in 2026 the outside channels.

### Default settings travel as migrations

They used to be seeders, which only run on the day a database is born. As migrations they reach every store still waiting to be claimed, and they never overwrite what a merchant has edited.

### Stores are ready before anyone asks for them

Signing up meant building a database on the spot. Now there is a pool of finished ones, and opening a store means claiming one.

### Every integration has its own queue, and a command that explains the silence

Instead of guessing why a message never left, you ask, and the system tells you the reason it skipped it.

### Tests people actually run

About 12,500 cases over real databases took more than 25 minutes. Now each worker has its own database, and only the tables that changed are restored.

{% include work/bar.html label="full test suite" before="25 min" after="3.5 min" pct="14" %}

---

Moving the critical modules into a service layer made responses 20 % faster. Formal releases started at the end of May 2026: 117 in four and a half months, 55 of them in September alone.

The platform now talks to Mercado Libre in both directions, sends WhatsApp messages from each store and measures sales from the server.

### What is still open

Nine dedicated queues mean nine workers someone has to keep alive. The diagnostics soften that, they do not remove it. Electronic invoicing and multi-branch stores were still in progress in October 2026.
