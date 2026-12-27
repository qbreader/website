import readPackets from './read-packets.js';
import getSetList from '../../scripts/api/get-set-list.js';
import { DIFFICULTIES } from '../../../shared/constants.js';
import parseSetYear from '../../../shared/parse-set-year.js';

const SET_LIST = await getSetList();
let preview = null;

function showResult (className, text) {
  const result = document.getElementById('result');
  result.className = `alert mt-3 ${className}`;
  result.textContent = text;
}

function showPackets (packets) {
  const table = document.getElementById('packets');
  table.tBodies[0].replaceChildren();
  for (const [index, { data, packetName }] of packets.entries()) {
    const row = table.tBodies[0].insertRow();
    for (const value of [index + 1, packetName, data?.tossups?.length, data?.bonuses?.length]) {
      row.insertCell().textContent = value ?? '';
    }
  }
  table.classList.remove('d-none');
}

function resetPreview () {
  preview = null;
  for (const id of ['upload', 'result', 'packets']) {
    document.getElementById(id).classList.add('d-none');
  }
}

document.getElementById('set-list').innerHTML = SET_LIST.map(setName => `<option>${setName}</option>`).join('');
document.getElementById('difficulty').innerHTML = DIFFICULTIES.map(difficulty => `<option>${difficulty}</option>`).join('');

document.getElementById('form').addEventListener('input', resetPreview);

document.getElementById('set-name').addEventListener('input', function () {
  this.setCustomValidity(parseSetYear(this.value.trim()) === null ? 'The set name must start with a year, e.g. "2024 ACF Fall".' : '');
  const isNewSet = this.value.length > 0 && !SET_LIST.includes(this.value.trim());
  document.getElementById('new-set').classList.toggle('d-none', !isNewSet);
});

document.getElementById('form').addEventListener('submit', async (event) => {
  event.preventDefault();

  resetPreview();
  const fields = document.getElementById('fields');
  fields.disabled = true;
  try {
    const setName = document.getElementById('set-name').value.trim();
    const packets = await readPackets(document.getElementById('packet-files').files);
    if (packets.length === 0) { throw new Error('No JSON files found.'); }

    preview = {
      difficulty: parseInt(document.getElementById('difficulty').value),
      packets,
      preserveCategory: document.getElementById('preserve-category').checked,
      setName,
      standard: document.getElementById('standard').checked,
      zeroIndexQuestions: document.getElementById('zero-index-questions').checked
    };
    const { numPackets } = await (await fetch(`/api/num-packets?${new URLSearchParams({ setName })}`)).json();
    showPackets(packets);
    showResult('alert-warning', SET_LIST.includes(setName)
      ? `${setName} already has ${numPackets} packets. Uploading overwrites questions with the same packet and question numbers.`
      : `${setName} is a new set and will be created.`);
    document.getElementById('upload').classList.remove('d-none');
  } catch (error) {
    showResult('alert-danger', error.message);
  } finally {
    fields.disabled = false;
  }
});

document.getElementById('upload').addEventListener('click', async function () {
  const fields = document.getElementById('fields');
  fields.disabled = true;
  this.classList.add('d-none');
  showResult('alert-info', 'Uploading...');
  try {
    const response = await fetch('/api/admin/question-management/upload-set', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(preview)
    });
    if (!response.ok) { throw new Error(await response.text()); }

    const { bonusesNotInUpload, tossupsNotInUpload } = await response.json();
    const leftovers = bonusesNotInUpload + tossupsNotInUpload;
    if (!SET_LIST.includes(preview.setName)) { SET_LIST.push(preview.setName); }
    let message = `Uploaded ${preview.packets.length} packets to ${preview.setName}.`;
    if (leftovers > 0) { message += ` ${leftovers} existing questions were not in the upload and were left alone.`; }
    showResult('alert-success', message);
  } catch (error) {
    showResult('alert-danger', `The upload failed: ${error.message}`);
  } finally {
    fields.disabled = false;
  }
});
