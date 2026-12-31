---
layout: work
title: Multipasarela
work: gateway
part_of:
  title: Creatienda
  slug: creatienda
thesis: El checkout no debería saber quién está cobrando.
description: Una capa de pagos para Creatienda en la que sumar un proveedor ya no obliga a abrir el checkout.
lang: es
permalink: /es/cases/multi-gateway/
alternates:
  en: /cases/multi-gateway/
  es: /es/cases/multi-gateway/
facts:
  what: Capa de pagos dentro de Creatienda
  role: Diseño y desarrollo
  stack: Laravel · PHP · patrón Factory
  period: '2025'
  outcome: Un proveedor nuevo en 1 o 2 días, en vez de 4 a 7
shots:
  - src: /assets/images/works/multi-gateway.png
    width: 1520
    height: 950
    alt: Un checkout con ocho medios de pago
    caption: El checkout en el entorno de pruebas, con los medios de pago que una tienda puede activar.
---

Cada comerciante elige cómo cobrar. En Chile puede ser Transbank, Flow, Mercado Pago o una transferencia bancaria.

Cada proveedor llega con su propio contrato, sus credenciales y su idea de cómo se ve un pago exitoso.

---

Todo eso se había ido sumando dentro del checkout, una condición a la vez. Agregar un proveedor era abrir justo el código por donde se mueve el dinero.

> Es el peor lugar de cualquier sistema para estar editando contra reloj.

---

Ahora todos los proveedores están detrás de la misma interfaz. El checkout pide una pasarela y no sabe cuál le toca.

```php
interface PaymentGateway
{
    charge(Order $order): PaymentResult;
    refund(Payment $payment): PaymentResult;
}

// un solo lugar conoce el mapa
$gateway = $factory->for($store);
$gateway->charge($order);
```

Ilustrativo, no es código de producción.
{:.cap}

Alrededor de esa forma vino lo que hace difíciles los pagos de verdad: los reembolsos, el carrito que tiene que volver cuando se cancela un pago, los motivos por los que se rechaza una tarjeta y los códigos con que cada proveedor lo dice.

---

Sumar un proveedor es ahora una clase nueva y una línea en el factory. El checkout no se abre.

{% include work/bar.html label="tiempo para sumar un proveedor" before="de 4 a 7 días" after="de 1 a 2 días" pct="29" %}

La misma capa sostuvo después los cobros automáticos de las suscripciones de las tiendas.
