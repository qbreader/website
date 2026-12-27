/**
 * Fills and shows the preview table: one row per packet about to be uploaded, with its number, name and question counts.
 * @param {{ data: object, packetName: string }[]} packets - in upload order
 */
export default function showPacketPreview (packets) {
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
