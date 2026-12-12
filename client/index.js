import account from './scripts/accounts.js';
import { hasViewedWrapped } from './scripts/wrapped-viewed.js';

const username = await account.getUsername();
if (username) {
  document.getElementById('welcome-username').textContent = `, ${username}`;
  // these only exist in the HTML during Wrapped season, see ssi-middleware.js
  document.getElementById(hasViewedWrapped() ? 'wrapped-link' : 'wrapped-banner')?.classList.remove('d-none');
}
