/* SERVICES.JS — /services/: las dos plantas y el botón de copiar correo. */
import { grow } from './dionaea.js';
import './lang.js';

grow();

const copy = document.querySelector('[data-copy]'),
  label = copy.textContent;
let back;
copy.addEventListener('click', () => {
  if (!navigator.clipboard) return;
  navigator.clipboard.writeText(copy.dataset.copy).then(
    () => {
      copy.textContent = copy.dataset.done;
      clearTimeout(back);
      back = setTimeout(() => {
        copy.textContent = label;
      }, 2000);
    },
    () => {}
  );
});
