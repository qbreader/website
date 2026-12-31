import account from '../../scripts/accounts.js';

account.deleteUsername();

const form = document.getElementById('forgot-password-form');
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  event.stopPropagation();
  form.classList.add('was-validated');

  if (!form.checkValidity()) {
    return;
  }

  document.getElementById('submission').textContent = 'Submitting...';

  const username = document.getElementById('username').value;
  const response = await fetch('/auth/send-password-reset-email?' + new URLSearchParams({ username }));
  if (response.status === 429) {
    document.getElementById('submission').textContent = 'Submit';
    window.alert('Too many password reset requests. Please try again in an hour.');
    return;
  }
  window.location.href = '/';
}, false);
