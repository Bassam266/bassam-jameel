/* ============================================================
   BASSAM JAMEEL — SITE SCRIPT (redesign)
   ============================================================ */

/* footer year */
document.querySelectorAll('[data-year]').forEach(el => el.textContent = new Date().getFullYear());

/* mobile menu */
const menuBtn = document.querySelector('.menu');
const nav = document.querySelector('.nav');
if (menuBtn && nav) {
  menuBtn.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open);
  });
}

/* light / dark toggle — remembers the visitor's choice */
const themeBtn = document.querySelector('.theme');
if (themeBtn) {
  const root = document.documentElement;
  const label = () => themeBtn.setAttribute('aria-label',
    root.dataset.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
  label();
  themeBtn.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {}
    label();
  });
}
