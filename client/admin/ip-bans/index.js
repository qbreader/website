function banIp ({ ip, reason }) {
  return changeIpBan({ ip, method: 'PUT', reason });
}

function unbanIp (ip) {
  return changeIpBan({ ip, method: 'DELETE' });
}

async function changeIpBan ({ ip, method, reason = '' }) {
  const version = ip.includes(':') ? 'ipv6' : 'ipv4';
  const response = await fetch(`/api/admin/ip-bans?${new URLSearchParams({ [version]: ip, reason })}`, { method });
  if (!response.ok) { return window.alert(await response.text()); }
  await showBans();
}

async function showBans () {
  const { bans } = await fetch('/api/admin/ip-bans').then(response => response.json());
  const items = bans.map(({ ip, reason }) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'btn btn-sm btn-outline-secondary';
    button.textContent = 'Unban';
    button.addEventListener('click', () => {
      if (window.confirm(`Unban ${ip}?`)) { unbanIp(ip); }
    });

    const item = document.createElement('li');
    item.className = 'list-group-item d-flex justify-content-between align-items-center';
    const description = document.createElement('div');
    description.className = 'text-break me-3';
    description.append(ip);
    if (reason) {
      const reasonLine = document.createElement('div');
      reasonLine.className = 'small text-body-secondary';
      reasonLine.textContent = reason;
      description.append(reasonLine);
    }
    item.append(description, button);
    return item;
  });
  document.getElementById('ban-list').replaceChildren(...items);
}

document.getElementById('ban-form').addEventListener('submit', async event => {
  event.preventDefault();
  const ip = document.getElementById('ip').value.trim();
  const reason = document.getElementById('reason').value.trim();
  await banIp({ ip, reason });
  event.target.reset();
});

showBans();
