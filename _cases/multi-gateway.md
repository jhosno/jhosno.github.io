---
layout: work
title: Multi-gateway
work: gateway
part_of:
  title: Creatienda
  slug: creatienda
thesis: The checkout should not know who is charging.
description: A payment layer for Creatienda where adding a provider no longer means opening the checkout.
permalink: /cases/multi-gateway/
alternates:
  en: /cases/multi-gateway/
  es: /es/cases/multi-gateway/
facts:
  what: Payment layer inside Creatienda
  role: Design and development
  stack: Laravel · PHP · Factory pattern
  period: '2025'
  outcome: A new provider in 1 to 2 days instead of 4 to 7
shots:
  - src: /assets/images/works/multi-gateway.png
    width: 1520
    height: 950
    alt: A checkout listing eight payment methods
    caption: The checkout in the test environment, with the methods a store can switch on.
---

Every merchant chooses how to get paid. In Chile that can be Transbank, Flow, Mercado Pago or a bank transfer.

Each provider arrives with its own contract, its own credentials and its own idea of what a successful payment looks like.

---

All of that had been added inside the checkout, one condition at a time. Adding a provider meant opening the one piece of code where the money moves.

> That is the worst place in any system to be editing against a deadline.

---

Every provider now sits behind the same interface. The checkout asks for a gateway and does not know which one it gets.

```php
interface PaymentGateway
{
    charge(Order $order): PaymentResult;
    refund(Payment $payment): PaymentResult;
}

// one place knows the map
$gateway = $factory->for($store);
$gateway->charge($order);
```

Illustrative, not production code.
{:.cap}

Around that shape came what makes payments hard for real: refunds, the cart that has to come back when a payment is cancelled, the reasons a card is rejected, and the codes each provider uses to say so.

---

Adding a provider is now a new class and one line in the factory. The checkout stays closed.

{% include work/bar.html label="time to add a provider" before="4 to 7 days" after="1 to 2 days" pct="29" %}

The same layer later carried the automatic charges of store subscriptions.
