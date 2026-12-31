/* 404.JS — la trampa de la página que no existe. */
import { plantIn } from './specimen.js';

const $ = (s) => document.querySelector(s);
const EN = {
  state: { grow: 'growing', wait: 'waiting', fly: 'hunting', caught: 'caught', reopen: 'reopening' },
  open: 'The trap is <b>open</b>. It always is.',
  lean: 'It is <b>leaning</b> toward you.',
  got: (n) => `Got you. That’s <b>${n}</b> so far.`
};
const ES = {
  text: {
    caught: 'capturas',
    title: 'aquí no hay nada',
    asked: 'pediste',
    found: 'encontramos',
    nothing: 'nada',
    plant: 'planta',
    back: 'volver al portafolio →',
    hello: 'saluda',
    foot: 'aquí no hay nada, salvo eso que te ha estado mirando'
  },
  alt: 'Una atrapamoscas que se inclina hacia tu cursor y muerde',
  state: { grow: 'creciendo', wait: 'esperando', fly: 'cazando', caught: 'atrapado', reopen: 'reabriendo' },
  open: 'La trampa está <b>abierta</b>. Siempre lo está.',
  lean: 'Se está <b>inclinando</b> hacia ti.',
  got: (n) => `Te atrapé. Van <b>${n}</b>.`
};

let saved = null;
try {
  saved = localStorage.getItem('jh-lang');
} catch (e) {
  /* sin almacenamiento */
}
const es = location.pathname.startsWith('/es/') || saved === 'es',
  T = es ? ES : EN,
  say = $('[data-say]');
if (es) {
  document.documentElement.lang = 'es';
  document.querySelectorAll('[data-t]').forEach((el) => {
    el.textContent = ES.text[el.dataset.t];
  });
  document.querySelectorAll('[data-home]').forEach((a) => {
    a.href = '/es/';
  });
  $('[data-contact]').href = '/es/#contacto';
  $('[data-specimen]').setAttribute('aria-label', ES.alt);
}
$('[data-path]').textContent = location.pathname;
$('[data-status]').textContent = T.state.wait;
say.innerHTML = T.open;

plantIn($('[data-specimen]'), {
  state: (s) => {
    $('[data-status]').textContent = T.state[s];
    if (s === 'fly') say.innerHTML = T.lean;
    if (s === 'wait') say.innerHTML = T.open;
  },
  bite: (n) => {
    $('[data-catches]').textContent = n;
    say.innerHTML = T.got(n);
  }
});
