/* globals Option */

import getSetList from '../../scripts/api/get-set-list.js';

const SET_LIST = await getSetList();
document.getElementById('set-list').replaceChildren(...SET_LIST.map(setName => new Option(setName)));

function showResult (className, text) {
  const result = document.getElementById('result');
  result.className = `alert mt-3 ${className}`;
  result.textContent = text;
}

function showErrors (errors) {
  const list = document.getElementById('errors');
  list.replaceChildren(...errors.map(error => {
    const item = document.createElement('li');
    item.textContent = error;
    return item;
  }));
  list.classList.toggle('d-none', errors.length === 0);
}

function resetPreview () {
  document.getElementById('upload').classList.add('d-none');
  document.getElementById('result').classList.add('d-none');
  showErrors([]);
}

async function submit (dryRun) {
  const file = document.getElementById('packet-file').files[0];

  let data;
  try {
    data = JSON.parse(await file.text());
  } catch {
    showResult('alert-danger', 'The file is not valid JSON.');
    return null;
  }

  const response = await fetch('/api/admin/question-management/upload-packet', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      data,
      dryRun,
      packetName: document.getElementById('packet-name').value,
      packetNumber: parseInt(document.getElementById('packet-number').value),
      preserveCategory: document.getElementById('preserve-category').checked,
      setName: document.getElementById('set-name').value,
      zeroIndexQuestions: document.getElementById('zero-index-questions').checked
    })
  });

  if (response.ok) { return await response.json(); }

  const contentType = response.headers.get('content-type') ?? '';
  if (contentType.includes('application/json')) {
    showResult('alert-danger', 'The packet has problems:');
    showErrors((await response.json()).errors);
  } else {
    showResult('alert-danger', await response.text());
  }
  return null;
}

function describe ({ existing, uploading }) {
  const incoming = `${uploading.tossups} tossups and ${uploading.bonuses} bonuses`;
  if (!existing.packetExists) { return `This creates a new packet with ${incoming}.`; }
  return `This packet already has ${existing.tossupCount} tossups and ${existing.bonusCount} bonuses. Uploading ${incoming} overwrites questions with the same numbers.`;
}

document.getElementById('form').addEventListener('input', resetPreview);

document.getElementById('set-name').addEventListener('input', function () {
  this.classList.toggle('is-invalid', this.value.length > 0 && !SET_LIST.includes(this.value));
});

document.getElementById('form').addEventListener('submit', async function (event) {
  event.preventDefault();
  event.stopPropagation();
  this.classList.add('was-validated');
  if (!this.checkValidity()) { return; }

  resetPreview();
  document.getElementById('preview').disabled = true;
  const summary = await submit(true);
  document.getElementById('preview').disabled = false;
  if (!summary) { return; }

  showResult('alert-warning', describe(summary));
  document.getElementById('upload').classList.remove('d-none');
});

document.getElementById('upload').addEventListener('click', async function () {
  this.disabled = true;
  const summary = await submit(false);
  this.disabled = false;
  if (!summary) { return; }

  this.classList.add('d-none');
  const leftovers = summary.tossupsNotInUpload + summary.bonusesNotInUpload;
  showResult('alert-success', `Uploaded ${summary.uploading.tossups} tossups and ${summary.uploading.bonuses} bonuses.` + (leftovers > 0 ? ` ${leftovers} existing questions were not in the upload and were left alone.` : ''));
});
