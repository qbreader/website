const query = document.getElementById('query');
const submit = document.getElementById('submit');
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
  document.getElementById('table').classList.toggle('d-none', users.length === 0);
}

document.getElementById('search-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!query.value.trim()) { return; }

  submit.disabled = true;
  submit.textContent = 'Searching...';

  try {
    const response = await fetch('/api/admin/user-management/search?' + new URLSearchParams({
      q: query.value.trim(),
      regex: document.getElementById('regex').checked
    }));
    const { users } = await response.json();
    renderUsers(users);
    document.getElementById('result').textContent = `${users.length} matching ${users.length === 1 ? 'user' : 'users'} (showing at most 10)`;
  } finally {
    submit.disabled = false;
    submit.textContent = 'Search';
  }
});
