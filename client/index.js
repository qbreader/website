import account from './scripts/accounts.js';

const username = await account.getUsername();
if (username) {
  document.getElementById('welcome-username').textContent = `, ${username}`;
  document.getElementById('wrapped-banner')?.classList.remove('d-none');
}
