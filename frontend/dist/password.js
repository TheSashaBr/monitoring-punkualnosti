// Пароль вводится при создании сессии.
async function requestPassword(label) {
  const dialog = document.createElement('dialog');
  dialog.innerHTML = '<form method="dialog" autocomplete="off"><p></p><label>Пароль API <input type="password" minlength="16" maxlength="16" required autocomplete="off"></label> <button value="ok">Продолжить</button> <button value="cancel" formnovalidate>Отмена</button></form>';
  dialog.querySelector('p').textContent = label;
  const input = dialog.querySelector('input');
  document.body.append(dialog);
  const closed = new Promise(resolve => dialog.addEventListener('close', resolve, {once:true}));
  dialog.showModal();
  input.focus();
  await closed;
  const value = input.value;
  input.value = '';
  dialog.remove();
  if (dialog.returnValue !== 'ok') throw new Error('Ввод пароля отменён.');
  return value;
}

async function signIn() {
  const response = await fetch('/site-api/session', {
    method: 'POST', credentials: 'same-origin', cache: 'no-store', redirect: 'error',
    headers: {Authorization: 'Bearer ' + await requestPassword('Вход на сайт')}
  });
  if (!response.ok) throw new Error(response.status === 401 ? 'Неверный пароль.' : 'Не удалось войти.');
}

async function protectedFetch(url) {
  const target = new URL(url, location.href);
  if (target.origin !== location.origin) throw new Error('Запрос разрешён только на адрес сайта.');
  const options = {credentials: 'same-origin', cache: 'no-store', redirect: 'error'};
  let response = await fetch(target, options);
  if (response.status === 401) {
    await signIn();
    response = await fetch(target, options);
    if (response.status === 401) throw new Error('Сессия недоступна. Проверьте HTTPS и разрешение cookie.');
  }
  return response;
}
