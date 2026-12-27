import { escapeHTML, titleCase } from '../../../../shared/string-utils.js';
import formatCelerity from '../../../scripts/utilities/format-celerity.js';
import recordProtest from '../record-protest.js';

const search = new URLSearchParams(window.location.search);
const packetName = search.get('packetName');
const packetTitle = titleCase(packetName);
const protestModal = document.getElementById('protest-modal');
const justificationInput = document.getElementById('protest-justification');

document.getElementById('compare-link').href = `./compare?packetName=${packetName}`;
document.getElementById('category-stats-link').href = `./category-stats?packetName=${packetName}`;
document.getElementById('packet-name').textContent = packetTitle;

fetch('/api/geoword/paid/results/stats?' + new URLSearchParams({ packetName }))
  .then(response => response.json())
  .then(data => {
    const { buzzArray, division, leaderboard } = data;
    document.getElementById('division').textContent = division;

    const numberCorrect = buzzArray.filter(buzz => buzz.points > 0).length;
    const points = buzzArray.reduce((total, buzz) => total + buzz.points, 0);
    const tossupsHeard = buzzArray.length;
    const totalCorrectCelerity = buzzArray.filter(buzz => buzz.points > 0).reduce((total, buzz) => total + buzz.celerity, 0);
    const averageCorrectCelerity = formatCelerity(numberCorrect === 0 ? 0 : totalCorrectCelerity / numberCorrect);
    const pointsPerTossup = (tossupsHeard === 0 ? 0 : points / tossupsHeard).toFixed(2);
    document.getElementById('statline').textContent = `${pointsPerTossup} points per question (${points} points / ${tossupsHeard} TUH), celerity: ${averageCorrectCelerity}`;

    document.getElementById('rank-note').classList.toggle('d-none', numberCorrect === tossupsHeard);

    let innerHTML = '<hr>';

    for (const i in buzzArray) {
      innerHTML += `
            <div class="row mb-3">
                <div class="col-6">
                    <div><b>#${buzzArray[i].questionNumber}</b></div>
                    <div><b>Your rank:</b> ${formatRank(leaderboard[i].rank, buzzArray[i].points)}</div>
                    <div><b>Celerity:</b> ${formatCelerity(buzzArray[i].celerity ?? 0)}</div>
                    <div><b>Points:</b> ${buzzArray[i].points}</div>
                    <div><b>Given answer:</b> ${escapeHTML(buzzArray[i].givenAnswer)} ${getPromptString(buzzArray[i])}</div>
                    <div id="protest-status-${buzzArray[i].questionNumber}">${getProtestStatusHTML(buzzArray[i])}</div>
                </div>
                <div class="col-6">
                    <div><b>Best buzz:</b> ${leaderboard[i].bestUsername}</div>
                    <div><b>Best celerity:</b> ${formatCelerity(leaderboard[i].bestCelerity ?? 0)}</div>
                    <div><b>Average correct celerity:</b> ${formatCelerity(leaderboard[i].averageCorrectCelerity ?? 0)}</div>
                    <div><b>Average points:</b> ${(leaderboard[i].averagePoints ?? 0.0).toFixed(2)}</div>
                    <div><b>Answer:</b> ${buzzArray[i].answer}</div>
                </div>
            </div>
            <hr>
            `;
    }
    document.getElementById('stats').innerHTML = innerHTML;
  });

function updateJustificationCount () {
  document.getElementById('protest-justification-count').textContent = `${justificationInput.value.length} / ${justificationInput.maxLength}`;
}

justificationInput.addEventListener('input', updateJustificationCount);

protestModal.addEventListener('show.bs.modal', event => {
  protestModal.dataset.questionNumber = event.relatedTarget.dataset.questionNumber;
  document.getElementById('protest-question-number').textContent = protestModal.dataset.questionNumber;
  justificationInput.value = '';
  updateJustificationCount();
});

document.getElementById('protest-submit').addEventListener('click', async () => {
  const { questionNumber } = protestModal.dataset;
  const justification = justificationInput.value.trim();

  const status = document.getElementById(`protest-status-${questionNumber}`);
  status.textContent = 'Submitting protest...';

  const recorded = await recordProtest({ packetName, questionNumber, justification });

  if (recorded) {
    status.innerHTML = getProtestStatusHTML({ pendingProtest: true, protestJustification: justification });
  } else {
    status.innerHTML = `Your protest could not be recorded. ${getProtestLinkString({ questionNumber })}`;
  }
});

document.getElementById('leaderboard-link').href = `./leaderboard?packetName=${packetName}`;
document.getElementById('team-leaderboard-link').href = `./team-leaderboard?packetName=${packetName}`;
document.getElementById('team-link').href = `./team?packetName=${packetName}`;
fetch('/api/geoword/paid/results/has-team?' + new URLSearchParams({ packetName }))
  .then(response => response.json())
  .then(({ hasTeam }) => document.getElementById('team-link-container').classList.toggle('d-none', !hasTeam));
document.getElementById('packet-link').href = `./packet/?packetName=${packetName}`;

function formatRank (rank, points) {
  if (rank == null) { return '—'; }
  return points > 0 ? rank : `(${rank})`;
}

function getPromptString (buzz) {
  if (!buzz?.prompts) {
    return '';
  }

  let string = '(prompted on: ';
  for (const answer of buzz.prompts) {
    string += escapeHTML(answer) + ', ';
  }
  string = string.slice(0, -2);
  string = string + ')';
  return string;
}

function getProtestLinkString (buzz) {
  return `<a href="#" data-bs-toggle="modal" data-bs-target="#protest-modal" data-question-number="${Number(buzz.questionNumber)}">Submit protest</a>`;
}

function getProtestStatusHTML (buzz) {
  if (buzz.pendingProtest === undefined) {
    return buzz.points <= 0 ? getProtestLinkString(buzz) : '';
  }

  let html = buzz.pendingProtest
    ? '<div><b>Protest:</b> pending review</div>'
    : `<div><b>Protest resolution:</b> ${escapeHTML(buzz.decision)}${buzz.reason ? ` (reason: ${escapeHTML(buzz.reason)})` : ''}</div>`;
  if (buzz.protestJustification) {
    html += `<div><b>Your justification:</b> ${escapeHTML(buzz.protestJustification)}</div>`;
  }
  return html;
}
