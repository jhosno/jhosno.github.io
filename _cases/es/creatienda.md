---
layout: work
title: Creatienda
work: creatienda
thesis: Un sistema que se cae te avisa. El que me preocupaba era el que dejaba de funcionar y no decía nada.
description: 'Dos años y medio en un SaaS de comercio electrónico multi-tenant: tiendas aisladas, registro inmediato y herramientas que hacen visibles los fallos silenciosos.'
lang: es
permalink: /es/cases/creatienda/
alternates:
  en: /cases/creatienda/
  es: /es/cases/creatienda/
facts:
  what: SaaS multi-tenant de comercio electrónico para comerciantes de Chile
  role: Contribuidor principal, en un núcleo de dos personas
  stack: Laravel · Livewire · React · MySQL · Redis
  period: 2024 — 2026
  outcome: 117 versiones entre mayo y octubre de 2026
shots:
  - src: /assets/images/works/creatienda-editor.png
    width: 1520
    height: 950
    alt: El editor de tiendas de Creatienda, con su panel de estilo
    caption: 'El editor de tiendas: temas, fuentes, colores y secciones, con vista previa en vivo.'
---

Creatienda permite que un comerciante abra y administre su tienda en línea. Cada tienda vive en su propia base de datos, con su dominio, su tema, sus medios de pago y sus canales de venta.

Entré en mayo de 2024, sobre código que otra persona había empezado un año antes. No había ventana para detenerlo: bajar el sistema baja todas las tiendas a la vez.

En octubre de 2026, cerca del 79 % de los commits del repositorio eran míos. Nunca fue trabajo en solitario: compartí el núcleo con otro desarrollador, y nos repartimos las pruebas casi a la mitad.

---

Los problemas más difíciles no lanzaban errores.

- Una cola sin ningún proceso que la atienda. El panel dice «conectado» y nunca se envía nada.
- Un 502 del servidor web que no deja ni excepción ni línea en el log.
- Dos tiendas creadas con semanas de diferencia que nacen con ajustes distintos.
- Un permiso mal escrito. No falla: solo le responde «no» a todo el mundo.

> Un log en silencio se lee como «nada está fallando». A veces significaba que nada se había intentado.

---

### Primero la tienda, luego todo lo que hay detrás

En 2024 el trabajo fue lo que ve quien compra: temas, catálogo, carrito, checkout y los primeros proveedores de pago. En 2025 pasó a lo que necesita una tienda para operar: cotización de envíos, dominios propios, planes y métricas de la plataforma. Solo entonces, con decenas de tiendas en producción, llegó la parte que nadie ve, y en 2026 los canales externos.

### Los ajustes por defecto viajan como migraciones

Antes eran seeders, que solo corren el día en que nace una base de datos. Como migraciones llegan a todas las tiendas que aún esperan dueño, y nunca pisan lo que un comerciante ya editó.

### Las tiendas están listas antes de que alguien las pida

Registrarse significaba construir una base de datos en ese momento. Ahora hay un grupo de tiendas terminadas, y abrir una es reclamarla.

### Cada integración tiene su cola, y un comando que explica el silencio

En vez de adivinar por qué un mensaje nunca salió, preguntas, y el sistema te dice por qué lo saltó.

### Pruebas que la gente sí corre

Unos 12.500 casos sobre bases de datos reales tardaban más de 25 minutos. Ahora cada proceso tiene su propia base, y solo se restauran las tablas que cambiaron.

{% include work/bar.html label="suite completa de pruebas" before="25 min" after="3,5 min" pct="14" %}

---

Pasar los módulos críticos a una capa de servicios hizo las respuestas un 20 % más rápidas. Las versiones formales empezaron a finales de mayo de 2026: 117 en cuatro meses y medio, 55 de ellas solo en septiembre.

La plataforma ya habla con Mercado Libre en las dos direcciones, envía mensajes de WhatsApp desde cada tienda y mide las ventas desde el servidor.

### Lo que sigue abierto

Nueve colas dedicadas son nueve procesos que alguien tiene que mantener vivos. Los diagnósticos lo alivian, no lo eliminan. La facturación electrónica y las tiendas con varias sucursales seguían en curso en octubre de 2026.
