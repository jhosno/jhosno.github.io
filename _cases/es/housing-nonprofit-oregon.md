---
layout: work
title: Fundación de vivienda, Oregon
work: housing
thesis: El mockup tenía una opinión y el constructor de páginas tenía otra. Mi trabajo fue ponerlos de acuerdo.
description: La construcción del sitio de una organización de vivienda sin ánimo de lucro de Oregon, en WordPress y WPBakery, desde un mockup aprobado y medido sección por sección.
lang: es
permalink: /es/cases/housing-nonprofit-oregon/
alternates:
  en: /cases/housing-nonprofit-oregon/
  es: /es/cases/housing-nonprofit-oregon/
facts:
  what: Sitio de una organización de vivienda sin ánimo de lucro en Oregon
  role: Construcción en WordPress desde el mockup aprobado
  stack: WordPress · TheGem · WPBakery · CSS
  period: Octubre de 2026 — hoy
  outcome: En staging, a pocos píxeles del diseño
---

La organización construye vivienda en Oregon y acompaña a las personas en el camino a un hogar estable. Aquí queda sin nombrar.

El diseño ya estaba aprobado en Adobe XD y las herramientas ya estaban elegidas: TheGem como tema y WPBakery como constructor de páginas. Yo hice la implementación.

---

Un constructor de páginas trae sus propias costumbres, y ninguna estaba en el mockup.

- Los textos salían diminutos, porque el tema cambia lo que vale un «rem».
- Aparecían franjas blancas entre secciones que debían tocarse.
- Cada botón cargaba márgenes invisibles: cajas dibujadas a 230 px medían 274.
- El degradado sobre la foto principal estaba ahí, pero el propio constructor lo escondía.

> En pantalla se veía «casi bien». El casi es la parte cara.

---

### Lo global primero, la página al final

Fuentes, tamaños, colores y botones fueron a las opciones del tema. El tema hijo solo cubre lo que las opciones no pueden, y la página se construyó al final, encima de eso.

### Una línea de la que parte todo

El logo, el titular y el primer bloque comparten el mismo borde izquierdo en cualquier ancho de pantalla, porque los tres leen un solo valor.

```css
--edge: max(80px, calc((100vw - 1640px) / 2));
```

### Piezas, no páginas

La primera página de programa tiene nueve secciones y está hecha casi por completo con clases que ya existían para la portada. Lo nuevo se escribió para que sus dos páginas hermanas también puedan usarlo.

### El cliente puede editarlo

La portada son 11 filas en el constructor. Cualquier texto o foto se cambia sin tocar el código.

---

Medí la portada terminada contra el mockup a 1920 px. Todas las secciones quedaron a pocos píxeles.

```text
hero                    720 px
tres llamados           230 px
el problema             500 px
apoyar la vivienda      340 px
en sus palabras         271 px
impacto 2025            436 px
pie                      79 px
```

Alturas medidas en el navegador.
{:.cap}

El sitio sigue en staging, antes del lanzamiento.
