/* globals Option */

import getSetList from '../../scripts/api/get-set-list.js';
import { DIFFICULTIES } from '../../../shared/constants.js';
import parseSetYear from '../../../shared/parse-set-year.js';

import JSZip from 'https://cdn.jsdelivr.net/npm/jszip@3.10.1/+esm';

const SET_LIST = await getSetList();
let preview = null;

/**
 * @param {File[]} files - JSON files and zips of JSON files
 * @returns {Promise<{ data: object, packetName: string }[]>} sorted so that "Packet 2" precedes "Packet 10"
 */
async function readPackets (files) {
  const jsonFiles = [];
  for (const file of files) {
    if (!file.name.endsWith('.zip')) {
      jsonFiles.push({ name: file.name, text: await file.text() });
      continue;
    }

    for (const entry of Object.values((await JSZip.loadAsync(file)).files)) {
      const name = entry.name.split('/').pop();
      // names starting with a dot include the metadata files that macOS adds to zips
      if (
        entry.dir ||
        name.startsWith('.') ||
        !name.endsWith('.json')
      ) {
        continue;
      }
      jsonFiles.push({ name, text: await entry.async('string') });
    }
  }

  return jsonFiles
    .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }))
    .map(({ name, text }) => {
      try {
        return { data: JSON.parse(text), packetName: name.replace(/\.json$/, '') };
      } catch {
        throw new Error(`${name} is not valid JSON.`);
      }
    });
}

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

document.getElementById('set-list').replaceChildren(...SET_LIST.map(setName => new Option(setName)));
document.getElementById('difficulty').replaceChildren(...DIFFICULTIES.map(difficulty => new Option(difficulty)));

document.getElementById('form').addEventListener('input', resetPreview);

document.getElementById('set-name').addEventListener('input', function () {
  this.setCustomValidity(parseSetYear(this.value.trim()) === null ? 'Missing year' : '');
  const isNewSet = this.value.length > 0 && !SET_LIST.includes(this.value.trim());
  document.getElementById('new-set').classList.toggle('d-none', !isNewSet);
});

document.getElementById('form').addEventListener('submit', async function (event) {
  event.preventDefault();
  event.stopPropagation();
  this.classList.add('was-validated');
  if (!this.checkValidity()) { return; }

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
    showResult('alert-danger', `The upload failed:\n${error.message}`);
  } finally {
    fields.disabled = false;
  }
});
