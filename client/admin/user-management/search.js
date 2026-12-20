const form = document.getElementById('search-form');
const result = document.getElementById('result');
const submit = document.getElementById('submit');
const table = document.getElementById('table');
const tbody = document.getElementById('users');

function renderUsers (users) {
  tbody.replaceChildren();
  for (const user of users) {
    const row = tbody.insertRow(-1);
    row.insertCell(-1).textContent = user.username;
    row.insertCell(-1).textContent = user._id;
    row.insertCell(-1).textContent = user.email ?? '';
    row.insertCell(-1).textContent = user.verifiedEmail ? 'Yes' : 'No';
    row.insertCell(-1).textContent = user.admin ? 'Yes' : 'No';
  }
  table.classList.toggle('d-none', users.length === 0);
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const query = document.getElementById('query').value.trim();
  if (!query) { return; }

  submit.disabled = true;
  submit.textContent = 'Searching...';

  try {
    const response = await fetch('/api/admin/user-management/search?' + new URLSearchParams({
      q: query,
      regex: document.getElementById('regex').checked
    }));

    if (!response.ok) {
      renderUsers([]);
      result.textContent = await response.text() || 'An error occurred.';
      return;
    }

    const { users } = await response.json();
    renderUsers(users);
    result.textContent = `${users.length} matching ${users.length === 1 ? 'user' : 'users'} (showing at most 10)`;
  } catch {
    renderUsers([]);
    result.textContent = 'An error occurred.';
  } finally {
    submit.disabled = false;
    submit.textContent = 'Search';
  }
});
