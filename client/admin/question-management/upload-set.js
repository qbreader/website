import readPackets from './read-packets.js';
import api from '../../scripts/api/index.js';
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
    row.insertCell().textContent = index + 1;
    row.insertCell().textContent = packetName;
    row.insertCell().textContent = data?.tossups?.length ?? '';
    row.insertCell().textContent = data?.bonuses?.length ?? '';
  }
  table.classList.remove('d-none');
}

function resetPreview () {
  preview = null;
  document.getElementById('packets').classList.add('d-none');
  document.getElementById('result').classList.add('d-none');
  document.getElementById('upload').classList.add('d-none');
}

/** @returns {Promise<object>} the request body for `uploadSet` */
async function readForm () {
  const packets = await readPackets(document.getElementById('packet-files').files);
  if (packets.length === 0) { throw new Error('No JSON files found.'); }

  return {
    difficulty: parseInt(document.getElementById('difficulty').value),
    packets,
    preserveCategory: document.getElementById('preserve-category').checked,
    setName: document.getElementById('set-name').value.trim(),
    standard: document.getElementById('standard').checked,
    zeroIndexQuestions: document.getElementById('zero-index-questions').checked
  };
}

async function uploadSet (set) {
  const response = await fetch('/api/admin/question-management/upload-set', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(set)
  });
  if (!response.ok) { throw new Error(await response.text()); }
  return await response.json();
}

function getPreviewMessage ({ numPackets, setName }) {
  if (numPackets === 0) { return `${setName} is a new set and will be created.`; }
  return `${setName} already has ${numPackets} packets. Uploading overwrites questions with the same packet and question numbers.`;
}

function getSuccessMessage ({ bonusesNotInUpload, numPackets, setName, tossupsNotInUpload }) {
  const message = `Uploaded ${numPackets} packets to ${setName}.`;
  const leftovers = bonusesNotInUpload + tossupsNotInUpload;
  if (leftovers === 0) { return message; }
  return `${message} ${leftovers} existing questions were not in the upload and were left alone.`;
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
    const set = await readForm();
    const numPackets = await api.getNumPackets(set.setName);
    showPackets(set.packets);
    showResult('alert-warning', getPreviewMessage({ numPackets, setName: set.setName }));
    document.getElementById('upload').classList.remove('d-none');
    preview = set;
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
    const { bonusesNotInUpload, tossupsNotInUpload } = await uploadSet(preview);
    const { packets, setName } = preview;
    showResult('alert-success', getSuccessMessage({ bonusesNotInUpload, numPackets: packets.length, setName, tossupsNotInUpload }));
  } catch (error) {
    showResult('alert-danger', `The upload failed: ${error.message}`);
  } finally {
    fields.disabled = false;
  }
});
