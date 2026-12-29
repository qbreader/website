function banIp (ip) {
  return changeIpBan('PUT', ip);
}

function unbanIp (ip) {
  return changeIpBan('DELETE', ip);
}

async function changeIpBan (method, ip) {
  const version = ip.includes(':') ? 'ipv6' : 'ipv4';
  const response = await fetch(`/api/admin/ip-bans?${new URLSearchParams({ [version]: ip })}`, { method });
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
      if (window.confirm(`Unban ${ip}?`)) { unbanIp(ip); }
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
  await banIp(input.value.trim());
  input.value = '';
});

showBans();
