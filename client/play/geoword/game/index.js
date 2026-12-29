/* globals Audio */

import { titleCase } from '../../../../shared/string-utils.js';
import scoreBuzz from '../../../../shared/geoword-scoring.js';
import formatCelerity from '../../../scripts/utilities/format-celerity.js';
import recordProtest from '../record-protest.js';
import audio from '../../audio.js';

const search = new URLSearchParams(window.location.search);
const packetName = search.get('packetName');
const packetTitle = titleCase(packetName);

let packetLength = 20;

let currentAudio;
let autoplay = window.localStorage.getItem('geoword-autoplay') === 'true';
let questionNumber = 0;
const sampleAudio = new Audio('/api/geoword/play/sample-audio?' + new URLSearchParams({ packetName }));

let division;
let numberCorrect = 0;
let points = 0;
let prompts = [];
let scoring;
let teamsEnabled;
let totalCorrectCelerity = 0;
let tossupsHeard = 0;

document.getElementById('geoword-stats').href = '../results/?packetName=' + packetName;

fetch('/api/geoword/play/get-progress?' + new URLSearchParams({ packetName }))
  .then(response => response.json())
  .then(data => {
    ({ division, numberCorrect, points, scoring, teamsEnabled, totalCorrectCelerity, tossupsHeard } = data);

    document.getElementById('team-notice').classList.toggle('d-none', !teamsEnabled);
    document.getElementById('packet-name').textContent = `${packetTitle} (${division})`;

    if (tossupsHeard > 0) {
      questionNumber = tossupsHeard;
      document.getElementById('progress-info').textContent = `You have already read ${tossupsHeard} tossups and will start on question ${tossupsHeard + 1}.`;
      updateStatline(numberCorrect, points, tossupsHeard, totalCorrectCelerity);
    } else {
      numberCorrect = 0;
      points = 0;
      totalCorrectCelerity = 0;
      tossupsHeard = 0;
    }

    fetch('/api/geoword/play/get-question-count?' + new URLSearchParams({ packetName, division }))
      .then(response => response.json())
      .then(data => {
        packetLength = data.questionCount;
        document.getElementById('packet-length').textContent = packetLength;
      });
  });

async function checkGeowordAnswer (givenAnswer, questionNumber, celerity, prompts) {
  return await fetch('/api/geoword/play/check-answer?' + new URLSearchParams({
    givenAnswer,
    packetName,
    questionNumber,
    division,
    celerity,
    prompts
  }))
    .then(response => response.json())
    .then(data => {
      const { actualAnswer, directive, directedPrompt, saved } = data;
      return { actualAnswer, directive, directedPrompt, saved };
    });
}

async function giveAnswer (givenAnswer) {
  // The browser's MP3 duration is an estimate, so audio can end short of it; trust `ended` instead.
  const celerity = currentAudio.ended ? 0 : Math.max(0, 1 - currentAudio.currentTime / currentAudio.duration);
  const { actualAnswer, directive, directedPrompt, saved } = await checkGeowordAnswer(givenAnswer, questionNumber, celerity, prompts);

  switch (directive) {
    case 'accept':
      updateScore(true, givenAnswer, actualAnswer, celerity, saved);
      prompts = [];
      break;
    case 'prompt':
      document.getElementById('answer-input-group').classList.remove('d-none');
      document.getElementById('answer-input').value = givenAnswer;
      document.getElementById('answer-input').focus();
      document.getElementById('answer-input').placeholder = directedPrompt ? `Prompt: "${directedPrompt}"` : 'Prompt';
      prompts.push(givenAnswer);
      break;
    case 'reject':
      updateScore(false, givenAnswer, actualAnswer, celerity, saved);
      prompts = [];
      break;
  }
}

function startAudio (audioToPlay) {
  document.getElementById('play').disabled = true;
  audioToPlay.play()
    .then(() => { document.getElementById('buzz').disabled = false; })
    .catch(console.error);
}

function next () {
  sampleAudio.pause();
  sampleAudio.currentTime = 0;

  document.getElementById('start-content').classList.add('d-none');
  document.getElementById('record-protest-confirmation').classList.add('d-none');
  document.getElementById('protest-text').classList.add('d-none');
  document.getElementById('question-info').classList.add('d-none');
  document.getElementById('instructions').classList.add('d-none');
  document.getElementById('question-ended').classList.add('d-none');
  document.getElementById('next').disabled = true;
  document.getElementById('play').disabled = true;

  questionNumber++;

  if (questionNumber > packetLength) {
    document.getElementById('end-content').classList.remove('d-none');
    return;
  }

  document.getElementById('start').disabled = true;

  currentAudio = new Audio(encodeURI(
    '/api/geoword/play/audio?' +
    new URLSearchParams({ packetName, division, questionNumber })
  ));
  const audioToPlay = currentAudio;
  audioToPlay.addEventListener('ended', () => {
    if (audioToPlay === currentAudio && !document.getElementById('buzz').disabled) {
      document.getElementById('question-ended').classList.remove('d-none');
    }
  });

  audioToPlay.play().catch(() => {});
  audioToPlay.pause();

  showInstructions(questionNumber).then(pauseMs => {
    if (autoplay) {
      setTimeout(() => startAudio(audioToPlay), pauseMs);
    } else {
      document.getElementById('play').disabled = false;
    }
  });
}

/**
 * Shows the question's instructions, if it has any.
 * Instructions are optional, so a missing one leaves the section hidden.
 * @param {number} number - the question number
 * @returns {Promise<number>} how long to wait before starting the audio, in milliseconds
 */
async function showInstructions (number) {
  const { instructions } = await fetch('/api/geoword/play/get-instructions?' + new URLSearchParams({ packetName, division, questionNumber: number }))
    .then(response => response.json())
    .catch(() => ({}));

  if (!instructions) { return 0; }

  const text = document.getElementById('instructions-text');
  text.innerHTML = instructions;
  document.getElementById('instructions').classList.remove('d-none');

  const wordsPerSecond = 5;
  const paddingMs = 500;
  const maxPauseMs = 10000;

  const wordCount = text.textContent.split(/\s+/).filter(Boolean).length;
  return Math.min(maxPauseMs, paddingMs + 1000 * wordCount / wordsPerSecond);
}

function updateScore (isCorrect, givenAnswer, actualAnswer, celerity, saved) {
  const currentPoints = scoreBuzz(scoring, { celerity, isCorrect });

  if (isCorrect) {
    audio.correct.play();
    numberCorrect++;
  } else {
    audio.incorrect.play();
    document.getElementById('protest-text').classList.remove('d-none');
  }

  points += currentPoints;
  tossupsHeard++;
  totalCorrectCelerity += isCorrect ? celerity : 0;

  updateStatline(numberCorrect, points, tossupsHeard, totalCorrectCelerity);

  document.getElementById('current-actual-answer').innerHTML = actualAnswer;
  document.getElementById('current-celerity').textContent = formatCelerity(celerity);
  document.getElementById('current-given-answer').textContent = givenAnswer;
  document.getElementById('current-points').textContent = currentPoints;
  document.getElementById('current-question-number').textContent = questionNumber;
  document.getElementById('current-status').textContent = isCorrect ? 'Correct' : 'Incorrect';

  document.getElementById('buzz').disabled = true;
  document.getElementById('question-info').classList.remove('d-none');

  if (saved) {
    document.getElementById('next').disabled = false;
  } else {
    document.getElementById('record-buzz-error').classList.remove('d-none');
  }
}

function updateStatline (numberCorrect, points, tossupsHeard, totalCorrectCelerity) {
  const averageCelerity = formatCelerity(numberCorrect === 0 ? 0 : totalCorrectCelerity / numberCorrect);
  const pointsPerTossup = (tossupsHeard === 0 ? 0 : points / tossupsHeard).toFixed(2);
  document.getElementById('statline').textContent = `${pointsPerTossup} points per question (${points} points / ${tossupsHeard} TUH), celerity: ${averageCelerity}`;
}

document.getElementById('answer-form').addEventListener('submit', function (event) {
  event.preventDefault();
  event.stopPropagation();

  const answer = document.getElementById('answer-input').value;

  document.getElementById('answer-input').value = '';
  document.getElementById('answer-input').blur();
  document.getElementById('answer-input').placeholder = 'Enter answer';
  document.getElementById('answer-input-group').classList.add('d-none');

  giveAnswer(answer);
});

document.getElementById('buzz').addEventListener('click', function () {
  currentAudio.pause();
  audio.buzz.play();

  document.getElementById('answer-input-group').classList.remove('d-none');
  document.getElementById('answer-input').focus();

  this.disabled = true;
});

document.getElementById('next').addEventListener('click', next);

document.getElementById('play').addEventListener('click', () => startAudio(currentAudio));

document.getElementById('toggle-autoplay').checked = autoplay;

document.getElementById('toggle-autoplay').addEventListener('change', function () {
  autoplay = this.checked;
  window.localStorage.setItem('geoword-autoplay', autoplay);
});

document.getElementById('play-sample').addEventListener('click', function () {
  if (this.classList.contains('btn-primary')) {
    sampleAudio.play();
    this.classList.remove('btn-primary');
    this.classList.add('btn-danger');
  } else {
    sampleAudio.pause();
    sampleAudio.currentTime = 0;
    this.classList.remove('btn-danger');
    this.classList.add('btn-primary');
  }

  sampleAudio.addEventListener('ended', () => {
    this.classList.remove('btn-danger');
    this.classList.add('btn-primary');
  });
});

document.getElementById('record-protest').addEventListener('click', async () => {
  if (await recordProtest({ packetName, questionNumber })) {
    document.getElementById('record-protest-confirmation').classList.remove('d-none');
  }
});

document.getElementById('start').addEventListener('click', next);

document.addEventListener('keydown', (event) => {
  if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) {
    return;
  }

  switch (event.key?.toLowerCase()) {
    case ' ':
      document.getElementById('buzz').click();
      // Prevent spacebar from scrolling the page
      if (event.target === document.body) { event.preventDefault(); }
      break;

    case 'n':
    case 'p':
    case 's': {
      // at most one of these is enabled, and clicking a disabled button does nothing
      for (const id of ['start', 'next', 'play']) { document.getElementById(id).click(); }
      break;
    }
  }
});
