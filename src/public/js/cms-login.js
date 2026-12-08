const form = document.getElementById('login-form');
const pw = document.getElementById('password');
const toggle = document.getElementById('pw-toggle');
const caps = document.getElementById('caps');
const submit = document.getElementById('login-submit');

toggle.addEventListener('click', () => {
  const show = pw.type === 'password';
  pw.type = show ? 'text' : 'password';
  toggle.textContent = show ? 'Verberg' : 'Toon';
  toggle.setAttribute('aria-pressed', String(show));
  pw.focus();
});

const checkCaps = (e) => {
  if (typeof e.getModifierState === 'function') caps.hidden = !e.getModifierState('CapsLock');
};
pw.addEventListener('keydown', checkCaps);
pw.addEventListener('keyup', checkCaps);
pw.addEventListener('blur', () => { caps.hidden = true; });

form.addEventListener('submit', () => {
  submit.classList.add('is-busy');
  submit.setAttribute('aria-busy', 'true');
  submit.querySelector('.login__submit-text').textContent = 'Bezig met inloggen…';
});

window.addEventListener('pageshow', (e) => {
  if (!e.persisted) return;
  submit.classList.remove('is-busy');
  submit.removeAttribute('aria-busy');
  submit.querySelector('.login__submit-text').textContent = 'Inloggen';
});
