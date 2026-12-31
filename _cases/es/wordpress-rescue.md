---
layout: work
title: Rescate WordPress
work: rescue
thesis: Todos culpaban al hosting. El log culpaba a 419 copias guardadas de la misma página.
description: Cómo rastreé un error 500 de Elementor hasta 419 revisiones guardadas y reduje a la mitad la memoria de cada visita.
lang: es
permalink: /es/cases/wordpress-rescue/
alternates:
  en: /cases/wordpress-rescue/
  es: /es/cases/wordpress-rescue/
facts:
  what: Sitio en Elementor de una empresa de servicios marítimos de EE. UU.
  role: Diagnóstico, medición y pruebas controladas
  stack: WordPress · Elementor Pro · Query Monitor
  period: '2026'
  outcome: −64 % de tiempo de generación y −51 % de memoria, en pruebas
---

El sitio es de una empresa de servicios marítimos de Estados Unidos. Entré en modalidad white-label, así que el cliente queda sin nombrar.

No había entorno de pruebas. En producción solo podía hacer cambios de bajo riesgo, así que las pruebas a fondo corrieron en una copia local, desde el administrador de WordPress, sin acceso a los archivos ni a la base de datos.

---

Cada vez que el equipo guardaba un cambio en Elementor, el editor respondía con un error 500. Los visitantes notaban otra cosa: la portada tardaba unos 4 segundos en generarse.

La explicación que todos tenían era que el hosting no daba más.

> La copia local no tenía ninguno de los límites del hosting, y ya era lenta.

---

### Leer el log antes de tocar el servidor

Reproduje el guardado fallido y capturé el error de PHP: memoria agotada. La portada había acumulado 419 revisiones, y Elementor las cargaba todas en cada guardado.

### Medir lo que se usa de verdad

Tres paquetes de widgets cargaban más de 100 widgets que el sitio nunca mostraba, con un costo de unos 80 MB por visita. Antes de quitar nada, recorrí las 93 páginas del sitemap buscando cada uno.

### Un cambio a la vez

Apagué los plugins en 28 grupos, medí y los volví a encender. Los tiempos de carga variaban un segundo entre pruebas, así que me fie de la memoria: esa no mentía.

---

El editor vuelve a guardar. Estos son los números de la portada, en la copia de pruebas:

{% include work/bar.html label="tiempo de generación" before="3,9 s" after="1,4 s" pct="36" %}
{% include work/bar.html label="memoria por visita" before="151 MB" after="74 MB" pct="49" %}

En producción, solo con la primera ronda de cambios rápidos, el HTML pasó de 797 KB a 341 KB y la carga completa, de 7,1 s a 5,8 s.

### Lo que sigue abierto

El próximo salto es la caché de página, y esa sí depende del hosting.
