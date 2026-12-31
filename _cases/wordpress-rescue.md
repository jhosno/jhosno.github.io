---
layout: work
title: WordPress rescue
work: rescue
thesis: Everyone blamed the hosting. The log blamed 419 saved copies of the same page.
description: How I traced a 500 error in Elementor to 419 stored revisions, and halved the memory of every visit.
permalink: /cases/wordpress-rescue/
alternates:
  en: /cases/wordpress-rescue/
  es: /es/cases/wordpress-rescue/
facts:
  what: Elementor site of a US marine services company
  role: Diagnosis, profiling, controlled tests
  stack: WordPress · Elementor Pro · Query Monitor
  period: '2026'
  outcome: −64 % generation time, −51 % memory, in testing
---

The site belongs to a marine services company in the United States. I came in white-label, so the client stays unnamed.

There was no staging environment. In production I could only make low-risk changes, so the deep tests ran on a local copy, through the WordPress admin, without access to the files or the database.

---

Every time the team saved a change in Elementor, the editor answered with a 500 error. Visitors noticed something else: the home took about 4 seconds to generate.

The explanation everyone had was that the hosting could not take it.

> The local copy had none of the hosting's limits, and it was already slow.

---

### Read the log before touching the server

I reproduced the failed save and captured the PHP error: memory exhausted. The home had piled up 419 revisions, and Elementor loaded all of them on every save.

### Measure what is really used

Three widget packs were loading more than 100 widgets the site never showed, at a cost of about 80 MB per visit. Before removing anything I went through the 93 pages of the sitemap looking for each one.

### One change at a time

I switched off plugins in 28 groups, measured, and switched them back on. Load times moved by a second between runs, so I trusted memory instead: it did not lie.

---

The editor saves again. These are the numbers for the home, on the test copy:

{% include work/bar.html label="generation time" before="3.9 s" after="1.4 s" pct="36" %}
{% include work/bar.html label="memory per visit" before="151 MB" after="74 MB" pct="49" %}

In production, with only the first round of quick changes, the HTML went from 797 KB to 341 KB and the full load from 7.1 s to 5.8 s.

### What is still open

The next jump is page caching, and that one does belong to the hosting.
