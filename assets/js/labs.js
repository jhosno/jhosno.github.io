/* LABS.JS — /labs/: conecta el espécimen con los estados, el contador y el botón. */
import { plantIn } from './specimen.js';
import './lang.js';

const $ = (s) => document.querySelector(s),
  chips = [...document.querySelectorAll('[data-state]')];

const plant = plantIn($('[data-specimen]'), {
  state: (s) => chips.forEach((c) => c.classList.toggle('is-on', c.dataset.state === s)),
  bite: (n) => {
    $('[data-catches]').textContent = n;
    $('[data-hint]').hidden = true;
  }
});
$('[data-bite]').addEventListener('click', () => plant.snap());
