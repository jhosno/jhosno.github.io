/* LANG.JS — recuerda el idioma, para que /labs/ y /services/ abran en el mismo. */
const keep = (lang) => {
  try {
    localStorage.setItem('jh-lang', lang);
  } catch (e) {
    /* sin almacenamiento */
  }
};

document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-lang]');
  if (a) keep(a.dataset.lang);
});
if (document.documentElement.lang === 'es') keep('es');
