import downloadZip from '../../scripts/download-zip.js';

function parseDoNotReadToDirective (text) {
  const regex = /.*Do not read to ([^.]*).*/;
  const match = text.match(regex);
  return match?.at(1)?.replace(/ /, '-');
}

document.getElementById('submit').addEventListener('click', function (e) {
  e.preventDefault();
  e.stopPropagation();

  const files = document.getElementById('file-input').files;
  const file = files[0];
  if (!file) { return; }

  const zipFiles = [];
  const reader = new window.FileReader();
  reader.onload = function (e) {
    try {
      const packet = JSON.parse(e.target.result);
      for (const [index, tossup] of packet.tossups.entries()) {
        const team = parseDoNotReadToDirective(tossup.question);
        const filename = `TB-Tossup-${index + 1}${team ? `-${team}` : ''}.json`;
        const data = { tossups: [tossup], bonuses: [] };
        zipFiles.push({ content: JSON.stringify(data, null, 4), name: filename });
      }
      for (const [index, bonus] of packet.bonuses.entries()) {
        const team = parseDoNotReadToDirective(bonus.leadin);
        const filename = `TB-Bonus-${index + 1}${team ? `-${team}` : ''}.json`;
        const data = { tossups: [], bonuses: [bonus] };
        zipFiles.push({ content: JSON.stringify(data, null, 4), name: filename });
      }
      downloadZip({ filename: 'individual-tbs.zip', files: zipFiles });
    } catch (error) {
      window.alert('Invalid packet format');
      throw error;
    }
  };
  reader.readAsText(file);
});
