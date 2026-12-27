export default function showPackets (packets) {
  const table = document.getElementById('packets');
  table.tBodies[0].replaceChildren();
  for (const [index, { data, packetName }] of packets.entries()) {
    const row = table.tBodies[0].insertRow();
    row.insertCell().textContent = index + 1;
    row.insertCell().textContent = packetName;
    row.insertCell().textContent = data?.tossups?.length ?? '';
    row.insertCell().textContent = data?.bonuses?.length ?? '';
  }
  table.classList.remove('d-none');
}
