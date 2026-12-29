async function sendBan (method, ip) {
  const response = await fetch('/api/admin/ip-bans', {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ip })
  });
  if (!response.ok) { return window.alert(await response.text()); }
  await showBans();
}

async function showBans () {
  const { ips } = await fetch('/api/admin/ip-bans').then(response => response.json());
  const items = ips.map(ip => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'btn btn-sm btn-outline-secondary';
    button.textContent = 'Unban';
    button.addEventListener('click', () => {
      if (window.confirm(`Unban ${ip}?`)) { sendBan('DELETE', ip); }
    });

    const item = document.createElement('li');
    item.className = 'list-group-item d-flex justify-content-between align-items-center';
    item.append(ip, button);
    return item;
  });
  document.getElementById('ban-list').replaceChildren(...items);
}

document.getElementById('ban-form').addEventListener('submit', async event => {
  event.preventDefault();
  const input = document.getElementById('ip');
  await sendBan('PUT', input.value.trim());
  input.value = '';
});

showBans();
