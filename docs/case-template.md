# Casos de estudio

Cada caso es un archivo Markdown. En inglés vive en `_cases/<slug>.md` y en español en `_cases/es/<slug>.md`. El diseño lo pone `_layouts/work.html`; las etiquetas («my role», «What I did»…) salen de `_data/home.yml`.

## Agregar un proyecto

1. **La ficha de la landing:** una entrada en `_data/works.yml`, con sus textos en `en` y `es`. El orden del archivo es el orden en pantalla, y también el de «next case».
2. **El caso en inglés:** `_cases/<slug>.md`, con el mismo `slug` que pusiste en la ficha.
3. **El caso en español:** `_cases/es/<slug>.md`.

La landing, el sitemap, `llms.txt` y los datos estructurados se actualizan solos.

## El archivo

```markdown
---
layout: work
title: Moss Spa Yoga
work: moss                 # el id de la ficha en works.yml
thesis: Una frase. Sale grande, debajo del título.
description: Para buscadores y redes.
permalink: /cases/moss-spa-yoga/
alternates:
  en: /cases/moss-spa-yoga/
  es: /es/cases/moss-spa-yoga/
facts: { what: …, role: …, stack: …, period: '2026', outcome: … }
links:                     # opcional
  - { text: live ↗, url: https://… }
shots:                     # opcional, una o dos capturas de 1520 × 950
  - { src: /assets/images/works/x.png, width: 1520, height: 950, alt: …, caption: … }
---

Lo que ya estaba (wait).

---

El problema (fly).

---

Lo que hice (caught).

---

Lo que cambió (reopen).
```

El español lleva además `lang: es` y su propio `permalink`. Las cuatro partes van separadas por `---`, siempre en ese orden.

## Piezas del texto

| Pieza | Cómo se escribe |
| --- | --- |
| Subtítulo | `### Texto` |
| Frase destacada, en rosa | `> Texto` |
| Lista con bichos | `- Texto` |
| Código | bloque con tres acentos graves |
| Pie de un código | un párrafo seguido de una línea `{:.cap}` |
| Barra antes / después | `{% include work/bar.html label="memory" before="151 MB" after="74 MB" pct="49" %}` |

`pct` es el valor de después como porcentaje del de antes.

## La captura del «antes»

Los rediseños llevan un bloque `before`. Mientras no tenga `image`, se muestra el marcador de la semilla enterrada:

```yaml
before:
  site: moss-spayoga.com
  date: June 2026
  url: https://web.archive.org/…
  image: /assets/images/works/moss-spa-yoga-before.png   # agrégala y reemplaza al marcador
```

## Un caso dentro de otro

Multi-gateway y BackOffice son partes de Creatienda: se listan en `parts` de su ficha en `works.yml`, y su archivo lleva `part_of: { title: Creatienda, slug: creatienda }`.
