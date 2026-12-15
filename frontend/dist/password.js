// Проверка пароля остаётся на сервере. В браузере сохраняется только выбор темы.
async function createSession(password) {
  const options = {credentials: 'same-origin', cache: 'no-store', redirect: 'error'};
  const response = await fetch('/site-api/session', {
    ...options, method: 'POST', headers: {Authorization: 'Bearer ' + password}
  });
  if (response.status === 401) throw new Error('Неверный пароль. Попробуйте ещё раз.');
  if (!response.ok) throw new Error('Не удалось войти. Попробуйте позже.');
  const check = await fetch('/site-api/auth', options);
  if (!check.ok) throw new Error('Сессия недоступна. Проверьте HTTPS и разрешение cookie.');
}

function bindLogin(root, done, dialog) {
  const form = root.querySelector('form');
  const input = form.querySelector('input');
  const eye = form.querySelector('.eye');
  const submit = form.querySelector('.submit');
  const message = form.querySelector('.error');
  const theme = root.querySelector('.switch');
  function setTheme(value) {
    root.dataset.theme = value;
    theme.setAttribute('aria-checked', String(value === 'dark'));
  }
  try {
    if (localStorage.getItem('rail-theme') === 'light') setTheme('light');
  } catch {}
  theme.onclick = () => {
    setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
    if (!dialog) {
      try { localStorage.setItem('rail-theme', root.dataset.theme); } catch {}
    }
  };

  function showPassword(show) {
    input.type = show ? 'text' : 'password';
    eye.setAttribute('aria-pressed', String(show));
    eye.setAttribute('aria-label', show ? 'Скрыть пароль' : 'Показать пароль');
  }
  eye.onclick = () => showPassword(input.type === 'password');
  function error(text, invalid = false) {
    form.classList.toggle('invalid', invalid);
    input.setAttribute('aria-invalid', String(invalid));
    message.querySelector('span').textContent = text;
    message.hidden = !text;
    if (invalid) {
      input.focus();
      input.select();
    }
  }
  input.oninput = () => error('');
  const cancel = root.querySelector('.cancel');
  function busy(value) {
    cancel.disabled = input.readOnly = eye.disabled = submit.disabled = value;
    submit.querySelector('span').textContent = value ? 'Проверяем пароль…' : 'Войти';
    form.setAttribute('aria-busy', String(value));
  }
  if (dialog) {
    cancel.hidden = false;
    cancel.onclick = () => dialog.close();
    dialog.oncancel = event => { if (submit.disabled) event.preventDefault(); };
  }
  form.onsubmit = async event => {
    event.preventDefault();
    if (submit.disabled) return;
    if (!input.value) return error('Введите пароль API', true);
    if (!/^[!-~]{16}$/.test(input.value)) {
      return error('Нужно 16 символов. Используйте латинские буквы, цифры и знаки без пробелов.', true);
    }
    error('');
    showPassword(false);
    busy(true);
    try {
      await createSession(input.value);
      input.value = '';
      done();
    } catch (reason) {
      busy(false);
      input.value = '';
      const unavailable = reason instanceof TypeError;
      error(unavailable ? 'Нет связи с сервером. Попробуйте ещё раз.' : reason.message, !unavailable);
      input.focus();
    }
  };
  if (matchMedia('(pointer: fine)').matches) input.focus({preventScroll:true});
}

// При повторном входе сохраняем вкладку и фильтры. Стили окна изолированы от дашборда.
async function renewSession() {
  const response = await fetch('/login.html', {cache: 'no-store', redirect: 'error'});
  if (!response.ok) throw new Error('Не удалось открыть окно входа.');
  const page = new DOMParser().parseFromString(await response.text(), 'text/html');
  const dialog = document.createElement('dialog');
  dialog.setAttribute('aria-label', 'Повторный вход в дашборд');
  dialog.style.cssText = 'padding:0;border:0;width:100%;height:100%;max-width:none;max-height:none;margin:0';
  const host = document.createElement('div');
  const shadow = host.attachShadow({mode:'open'});
  const root = page.querySelector('.login');
  shadow.append(page.querySelector('#login-style'), root);
  // За границей Shadow DOM поле выглядит как div. Не передаём сочетания
  // поиска дашборду, чтобы символ / можно было ввести в пароле.
  function isolateKeys(event) {
    if (event.target === host && (event.key === '/' || event.ctrlKey || event.metaKey)) {
      event.stopPropagation();
    }
  }
  window.addEventListener('keydown', isolateKeys, true);
  dialog.append(host);
  document.body.append(dialog);
  try {
    await new Promise((resolve, reject) => {
      dialog.onclose = () => reject(new Error('Ввод пароля отменён.'));
      dialog.showModal();
      bindLogin(root, resolve, dialog);
    });
  } finally {
    window.removeEventListener('keydown', isolateKeys, true);
    dialog.remove();
  }
}

let loginPending;
async function protectedFetch(url) {
  const target = new URL(url, location.href);
  if (target.origin !== location.origin) throw new Error('Запрос разрешён только на адрес сайта.');
  const options = {credentials: 'same-origin', cache: 'no-store', redirect: 'error'};
  let response = await fetch(target, options);
  if (response.status === 401) {
    if (!loginPending) loginPending = renewSession().finally(() => { loginPending = null; });
    await loginPending;
    response = await fetch(target, options);
    if (response.status === 401) throw new Error('Сессия недоступна. Проверьте HTTPS и разрешение cookie.');
  }
  return response;
}

const loginPage = document.querySelector('.login');
if (loginPage) {
  bindLogin(loginPage, () => {
    if (location.pathname === '/login.html') location.replace('/');
    else location.reload();
  });
}
