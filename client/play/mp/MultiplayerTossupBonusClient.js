import { MODE_ENUM, QUESTION_TYPE_ENUM, TOSSUP_PROGRESS_ENUM } from '../../../shared/constants.js';
import questionStats from '../../scripts/auth/question-stats.js';
import TossupBonusClient from '../common/TossupBonusClient.js';
import { arrayToRange } from '../common/ranges.js';
import upsertPlayerItem from '../common/upsert-player-item.js';
import { setYear } from '../year-slider.js';
import { showAlert } from './alert.js';
import { MULTIPLAYER_CLIENT_MESSAGE_TYPE, MULTIPLAYER_ROOM_MESSAGE_TYPE } from '../../../shared/protocol/multiplayer-room.js';
import { TOSSUP_CLIENT_MESSAGE_TYPE, TOSSUP_ROOM_MESSAGE_TYPE } from '../../../shared/protocol/tossup-room.js';
import { QUESTION_ROOM_MESSAGE_TYPE } from '../../../shared/protocol/question-room.js';
import { ROOM_MESSAGE_TYPE } from '../../../shared/protocol/room.js';

/**
 * @template {typeof TossupBonusClient} TBase
 * @param {TBase} ClientClass
 */
const MultiplayerClientMixin = (ClientClass) => class extends ClientClass {
  constructor (room, userId, socket) {
    super(room, userId, socket);
    this.socket = socket;
    this.distractionFreeMode = false;
    this.TEAM_ID = userId; // overridden in connectionAcknowledged
    attachEventListeners(room, socket, this);
  }

  onmessage (event) {
    const data = JSON.parse(event.data);
    switch (data.type) {
      case MULTIPLAYER_CLIENT_MESSAGE_TYPE.ADMIN_LOCK: return this.adminLock(data);
      case MULTIPLAYER_ROOM_MESSAGE_TYPE.CHAT: return this.chat(data, false);
      case MULTIPLAYER_ROOM_MESSAGE_TYPE.CHAT_LIVE_UPDATE: return this.chat(data, true);
      case MULTIPLAYER_CLIENT_MESSAGE_TYPE.CHAT_WARNING: return this.showChatWarning(data);
      case MULTIPLAYER_CLIENT_MESSAGE_TYPE.CONFIRM_BAN: return this.confirmBan(data);
      case MULTIPLAYER_CLIENT_MESSAGE_TYPE.CONNECTION_ACKNOWLEDGED: return this.connectionAcknowledged(data);
      case MULTIPLAYER_CLIENT_MESSAGE_TYPE.CONNECTION_ACKNOWLEDGED_QUERY: return this.connectionAcknowledgedQuery(data);
      case MULTIPLAYER_CLIENT_MESSAGE_TYPE.CONNECTION_ACKNOWLEDGED_QUESTION: return this.connectionAcknowledgedQuestion(data);
      case MULTIPLAYER_CLIENT_MESSAGE_TYPE.ENFORCING_REMOVAL: return this.ackRemovedFromRoom(data);
      case MULTIPLAYER_CLIENT_MESSAGE_TYPE.ERROR: return this.handleError(data);
      case MULTIPLAYER_CLIENT_MESSAGE_TYPE.FORCE_USERNAME: return this.forceUsername(data);
      case MULTIPLAYER_ROOM_MESSAGE_TYPE.GIVE_ANSWER_LIVE_UPDATE: return this.logGiveAnswer(data);
      case MULTIPLAYER_CLIENT_MESSAGE_TYPE.INITIATED_VK: return this.vkInit(data);
      case MULTIPLAYER_CLIENT_MESSAGE_TYPE.JOIN: return this.join(data);
      case TOSSUP_CLIENT_MESSAGE_TYPE.LOST_BUZZER_RACE: return this.lostBuzzerRace(data);
      case MULTIPLAYER_CLIENT_MESSAGE_TYPE.MUTE_PLAYER: return this.mutePlayer(data);
      case MULTIPLAYER_CLIENT_MESSAGE_TYPE.NO_POINTS_VOTEKICK_ATTEMPT: return this.failedVotekickPoints(data);
      case MULTIPLAYER_CLIENT_MESSAGE_TYPE.OWNER_CHANGE: return this.ownerChange(data);
      case MULTIPLAYER_CLIENT_MESSAGE_TYPE.SUCCESSFUL_VK: return this.vkHandle(data);
      case MULTIPLAYER_ROOM_MESSAGE_TYPE.TOGGLE_CONTROLLED: return this.toggleControlled(data);
      case MULTIPLAYER_ROOM_MESSAGE_TYPE.TOGGLE_LOCK: return this.toggleLock(data);
      case MULTIPLAYER_ROOM_MESSAGE_TYPE.TOGGLE_LOGIN_REQUIRED: return this.toggleLoginRequired(data);
      case MULTIPLAYER_ROOM_MESSAGE_TYPE.TOGGLE_PUBLIC: return this.togglePublic(data);
      default: return super.onmessage(event.data);
    }
  }

  // if a banned/kicked user tries to join a this.room they were removed from this is the response
  ackRemovedFromRoom ({ removalType }) {
    const message = removalType === 'kick'
      ? 'You were kicked from this room by room players, and cannot rejoin it.'
      : 'You were banned from this room by the room owner, and cannot rejoin it.';
    showAlert(message, () => window.location.replace('../'));
  }

  adminLock ({ message }) {
    showAlert(message, () => window.location.replace('/play/mp'));
  }

  buzz ({ userId, username }) {
    this.logEventConditionally(username, 'buzzed');
    if (userId === this.USER_ID) {
      document.getElementById('answer-input-group').classList.remove('d-none');
      document.getElementById('answer-input').focus();
    }
    super.buzz({ userId });
  }

  chat ({ message, userId, username }, live = false) {
    if (this.room.muteList.includes(userId)) { return; }

    if (!live && message === '') {
      document.getElementById('live-chat-' + userId).parentElement.remove();
      return;
    }

    if (!live && message) {
      document.getElementById('live-chat-' + userId).className = '';
      document.getElementById('live-chat-' + userId).id = '';
      return;
    }

    if (document.getElementById('live-chat-' + userId)) {
      document.getElementById('live-chat-' + userId).textContent = message;
      return;
    }

    const b = document.createElement('b');
    b.textContent = username;

    const span = document.createElement('span');
    span.classList.add('text-muted');
    span.id = 'live-chat-' + userId;
    span.textContent = message;

    const li = document.createElement('li');
    li.appendChild(b);
    li.appendChild(document.createTextNode(' '));
    li.appendChild(span);
    li.classList.add('chat-message');
    li.classList.toggle('d-none', this.distractionFreeMode);
    document.getElementById('room-history').prepend(li);
  }

  clearStats ({ userId }) {
    const player = this.room.players[userId];
    for (const field of ['celerity', 'negs', 'points', 'powers', 'tens', 'tuh', 'zeroes']) {
      player[field] = 0;
    }
    const team = this.room.teams[player.teamId];
    if (team) { team.bonusStats = { 0: 0, 10: 0, 20: 0, 30: 0 }; }
    upsertPlayerItem(player, { callerId: this.USER_ID, distractionFreeMode: this.distractionFreeMode, ownerId: this.room.ownerId, socket: this.socket, isPublic: this.room.public, team });
    this.sortPlayerListGroup();
  }

  confirmBan ({ targetId, targetUsername }) {
    if (targetId === this.USER_ID) {
      showAlert('You were banned from this room by the room owner.', () => window.location.replace('../'));
    } else {
      this.logEventConditionally(targetUsername + ' has been banned from this room.');
    }
  }

  connectionAcknowledged ({
    bonusEligibleTeamId,
    bonusProgress,
    buzzedIn,
    canBuzz,
    currentQuestionType,
    isPermanent,
    isVerified,
    ownerId,
    mode,
    packetLength,
    players,
    settings,
    packetCount,
    teams,
    teamId,
    tossupProgress,
    userId
  }) {
    this.room.bonusEligibleTeamId = bonusEligibleTeamId;
    this.room.isPermanent = isPermanent;
    this.room.isVerified = isVerified;
    this.room.public = settings.public;
    this.room.ownerId = ownerId;
    this.room.setLength = packetCount;
    this.TEAM_ID = teamId;
    this.USER_ID = userId;
    window.localStorage.setItem('USER_ID', this.USER_ID);

    document.getElementById('buzz').disabled = !canBuzz;
    document.getElementById('reveal').disabled = currentQuestionType === QUESTION_TYPE_ENUM.TOSSUP || userId !== bonusEligibleTeamId;

    if (isPermanent) {
      document.getElementById('category-select-button').disabled = true;
      document.getElementById('toggle-enable-bonuses').disabled = true;
      document.getElementById('permanent-room-warning').classList.remove('d-none');
      document.getElementById('permanent-room-warning').textContent = isVerified
        ? 'This is a verified room. Login is required and some settings have been restricted.'
        : 'This is a permanent room. Some settings have been restricted.';
      document.getElementById('reading-speed').disabled = true;
      // document.getElementById('set-strictness').disabled = true;
      document.getElementById('set-mode').disabled = true;
      document.getElementById('toggle-public').disabled = true;
      if (isVerified) {
        document.getElementById('toggle-login-required').disabled = true;
      }
    }

    for (const userId of Object.keys(players)) {
      const teamId = players[userId].teamId;
      this.room.players[userId] = players[userId];
      this.room.teams[teamId] = teams[teamId];
      upsertPlayerItem(this.room.players[userId], { callerId: this.USER_ID, distractionFreeMode: this.distractionFreeMode, ownerId: this.room.ownerId, socket: this.socket, isPublic: this.room.public, team: this.room.teams[teamId] });
    }
    // needs to be wrapped in setTimeout to avoid sorting before the player items have been rendered
    setTimeout(() => this.sortPlayerListGroup(), 0);

    document.getElementById('packet-length-info').textContent = mode === MODE_ENUM.SET_NAME ? packetLength : '-';

    if (currentQuestionType === QUESTION_TYPE_ENUM.TOSSUP) {
      switch (tossupProgress) {
        case TOSSUP_PROGRESS_ENUM.NOT_STARTED:
          document.getElementById('buzz').disabled = true;
          document.getElementById('next').textContent = 'Start';
          document.getElementById('next').classList.remove('btn-primary');
          document.getElementById('next').classList.add('btn-success');
          break;
        case TOSSUP_PROGRESS_ENUM.READING:
          document.getElementById('next').textContent = 'Skip';
          document.getElementById('settings').classList.add('d-none');
          if (buzzedIn) {
            document.getElementById('buzz').disabled = true;
            document.getElementById('next').disabled = true;
            document.getElementById('pause').disabled = true;
          } else {
            document.getElementById('buzz').disabled = false;
            document.getElementById('next').disabled = !settings.skip;
            document.getElementById('pause').disabled = false;
          }
          break;
        case TOSSUP_PROGRESS_ENUM.ANSWER_REVEALED:
          document.getElementById('buzz').disabled = true;
          document.getElementById('next').textContent = 'Next';
          document.getElementById('settings').classList.add('d-none');
          break;
      }
    } else if (currentQuestionType === QUESTION_TYPE_ENUM.BONUS) {
      document.getElementById('buzz').disabled = true;
    }

    this.toggleEnableBonuses({ enableBonuses: settings.enableBonuses });
    this.toggleLock({ lock: settings.lock });
    this.toggleLoginRequired({ loginRequired: settings.loginRequired });
    this.toggleRebuzz({ rebuzz: settings.rebuzz });
    this.toggleSkip({ skip: settings.skip });
    this.toggleTimer({ timer: settings.timer });
    this.setMode({ mode });
    this.setReadingSpeed({ readingSpeed: settings.readingSpeed });
    this.setStrictness({ strictness: settings.strictness });
    this.toggleStopOnPower({ stopOnPower: settings.stopOnPower });

    if (settings.controlled) {
      this.toggleControlled({ controlled: settings.controlled });
    }
    if (settings.public) {
      this.togglePublic({ public: settings.public });
    }
  }

  async connectionAcknowledgedQuery ({
    difficulties = [],
    minYear,
    maxYear,
    packetNumbers = [],
    powermarkOnly,
    setName = '',
    standardOnly,
    threePartBonuses,
    alternateSubcategories,
    categories,
    subcategories,
    percentView,
    categoryPercents
  }) {
    this.setDifficulties({ difficulties });

    // need to set min year first to avoid conflicts between saved max year and default min year
    setYear(minYear, 'min-year');
    setYear(maxYear, 'max-year');

    document.getElementById('packet-number').value = arrayToRange(packetNumbers);
    document.getElementById('set-name').value = setName;
    document.getElementById('toggle-powermark-only').checked = powermarkOnly;

    if (setName !== '' && this.room.setLength === 0) {
      document.getElementById('set-name').classList.add('is-invalid');
    }

    document.getElementById('toggle-standard-only').checked = standardOnly;
    document.getElementById('toggle-three-part-bonuses').checked = threePartBonuses;

    this.setCategories({ categories, subcategories, alternateSubcategories, percentView, categoryPercents });
  }

  connectionAcknowledgedQuestion ({ currentQuestionType, question }) {
    this.room.currentQuestionType = currentQuestionType;
    document.getElementById('set-name-info').textContent = this.question?.set?.name ?? '';
    document.getElementById('packet-number-info').textContent = this.question?.packet?.number ?? '-';
    document.getElementById('question-number-info').textContent = this.question?.number ?? '-';

    if (currentQuestionType === QUESTION_TYPE_ENUM.TOSSUP) {
      this.room.tossup = question;
    } else if (currentQuestionType === QUESTION_TYPE_ENUM.BONUS) {
      this.room.bonus = question;
    }
  }

  endCurrentBonus ({ bonus, lastPartRevealed, pointsPerPart, starred, teamId }) {
    super.endCurrentBonus({ bonus, starred });
    if (lastPartRevealed) {
      const points = pointsPerPart.reduce((a, b) => a + b, 0);
      this.room.teams[teamId].bonusStats[points]++;
      upsertPlayerItem(this.room.players[teamId], { callerId: this.USER_ID, distractionFreeMode: this.distractionFreeMode, ownerId: this.room.ownerId, socket: this.socket, isPublic: this.room.public, team: this.room.teams[teamId] });
      this.sortPlayerListGroup();

      if (this.TEAM_ID === teamId) {
        questionStats.recordBonus({ _id: bonus._id, pointsPerPart, multiplayer: true });
      }
    }
  }

  failedVotekickPoints ({ userId }) {
    if (userId === this.USER_ID) {
      showAlert('You can only votekick once you have answered a question correctly!');
    }
  }

  forceUsername ({ message, username }) {
    showAlert(message);
    window.localStorage.setItem('multiplayer-username', username);
    document.querySelector('#username').value = username;
  }

  async giveBonusAnswer ({ currentPartNumber, directive, directedPrompt, givenAnswer, score, userId, username }) {
    this.logGiveAnswer({ directive, givenAnswer, questionType: QUESTION_TYPE_ENUM.BONUS, userId, username });
    if (directive === 'prompt' && directedPrompt) {
      this.logEventConditionally(username, `was prompted with "${directedPrompt}"`);
    } else if (directive === 'prompt') {
      this.logEventConditionally(username, 'was prompted');
    }
    super.giveBonusAnswer({ currentPartNumber, directive, directedPrompt, userId });
  }

  async giveTossupAnswer ({ celerity, tossup, perQuestionCelerity, directive, directedPrompt, givenAnswer, score, userId, username }) {
    this.logGiveAnswer({ directive, givenAnswer, questionType: QUESTION_TYPE_ENUM.TOSSUP, userId, username });
    if (directive === 'prompt' && directedPrompt) {
      this.logEventConditionally(username, `was prompted with "${directedPrompt}"`);
    } else if (directive === 'prompt') {
      this.logEventConditionally(username, 'was prompted');
    } else {
      this.logEventConditionally(username, `${score > 0 ? '' : 'in'}correctly answered for ${score} points`);
    }
    super.giveTossupAnswer({ directive, directedPrompt, givenAnswer, score, userId, username });

    if (directive === 'prompt') { return; }

    document.getElementById('pause').disabled = false;

    if (directive === 'accept') {
      document.getElementById('buzz').disabled = true;
      Array.from(document.getElementsByClassName('tuh')).forEach(element => {
        element.textContent = parseInt(element.innerHTML) + 1;
      });
      this.room.bonusEligibleTeamId = this.room.players[userId].teamId;
    }

    if (directive === 'reject') {
      document.getElementById('buzz').disabled = !document.getElementById('toggle-rebuzz').checked && userId === this.USER_ID;
    }

    if (score === 20) {
      this.room.players[userId].superpowers++;
    } else if (score === 15) {
      this.room.players[userId].powers++;
    } else if (score === 10) {
      this.room.players[userId].tens++;
    } else if (score < 0) {
      this.room.players[userId].negs++;
    }

    this.room.players[userId].points += score;
    this.room.players[userId].tuh++;
    this.room.players[userId].celerity.correct.average = celerity;

    upsertPlayerItem(this.room.players[userId], { callerId: this.USER_ID, distractionFreeMode: this.distractionFreeMode, ownerId: this.room.ownerId, socket: this.socket, isPublic: this.room.public, team: this.room.teams[this.room.players[userId].teamId] });
    this.sortPlayerListGroup();

    if (userId === this.USER_ID) {
      questionStats.recordTossup({
        _id: tossup._id,
        celerity: perQuestionCelerity,
        isCorrect: score > 0,
        multiplayer: true,
        pointValue: score
      });
    }
  }

  handleError ({ message }) {
    this.socket.close(3000);
    showAlert(message, () => { window.location.href = '/multiplayer'; });
  }

  join ({ isNew, team, user, userId, username }) {
    this.logEventConditionally(username, 'joined the game');
    if (userId === this.USER_ID) { return; }
    this.room.players[userId] = user;
    this.room.teams[user.teamId] = team;

    if (isNew) {
      upsertPlayerItem(user, { callerId: this.USER_ID, distractionFreeMode: this.distractionFreeMode, ownerId: this.room.ownerId, socket: this.socket, isPublic: this.room.public, team: this.room.teams[user.teamId] });
      this.sortPlayerListGroup();
    } else {
      document.getElementById(`list-group-${userId}`).classList.remove('offline');
      document.getElementById('points-' + userId).classList.add('bg-success');
      document.getElementById('points-' + userId).classList.remove('bg-secondary');
      document.getElementById('username-' + userId).textContent = username;
    }
  }

  leave ({ userId, username, remove }) {
    this.logEventConditionally(username, 'left the game');
    if (remove) {
      delete this.room.players[userId];
      document.getElementById(`list-group-${userId}`)?.remove();
    } else {
      this.room.players[userId].online = false;
      document.getElementById(`list-group-${userId}`).classList.add('offline');
      document.getElementById(`points-${userId}`).classList.remove('bg-success');
      document.getElementById(`points-${userId}`).classList.add('bg-secondary');
    }
  }

  /**
 * Log the event, but only if `username !== undefined`.
 * If username is undefined, do nothing, regardless of the value of message.
 * @param {string | undefined} username
 * @param {string | undefined} message
 */
  logEventConditionally (username, message) {
    if (username === undefined) { return; }

    const span1 = document.createElement('span');
    span1.textContent = this.distractionFreeMode ? 'Player' : username;
    span1.setAttribute('data-username', username);
    span1.classList.add('event-username');

    const span2 = document.createElement('span');
    span2.textContent = message;

    const i = document.createElement('i');
    i.appendChild(span1);
    i.appendChild(document.createTextNode(' '));
    i.appendChild(span2);

    const li = document.createElement('li');
    li.appendChild(i);

    document.getElementById('room-history').prepend(li);
  }

  logGiveAnswer ({ directive = null, givenAnswer, questionType, username, userId }) {
    const badge = document.createElement('span');
    badge.textContent = questionType === QUESTION_TYPE_ENUM.TOSSUP ? 'Buzz' : 'Answer';
    switch (directive) {
      case 'accept':
        badge.className = 'badge text-dark bg-success';
        break;
      case 'reject':
        badge.className = 'badge text-light bg-danger';
        break;
      case 'prompt':
        badge.className = 'badge text-dark bg-warning';
        break;
      default:
        badge.className = 'badge text-light bg-primary';
        break;
    }

    const b = document.createElement('b');
    b.textContent = username;

    const span = document.createElement('span');
    span.textContent = givenAnswer;

    let li;
    if (document.getElementById('live-buzz')) {
      li = document.getElementById('live-buzz');
      li.textContent = '';
    } else {
      li = document.createElement('li');
      li.id = 'live-buzz';
      document.getElementById('room-history').prepend(li);
    }

    li.appendChild(badge);
    li.appendChild(document.createTextNode(' '));
    li.appendChild(b);
    li.appendChild(document.createTextNode(' '));
    li.appendChild(span);

    if (directive === 'accept' || directive === 'reject') {
      const secondBadge = document.createElement('span');
      secondBadge.className = badge.className;

      if (directive === 'accept') {
        secondBadge.textContent = 'Correct';
      } else if (directive === 'reject') {
        secondBadge.textContent = 'Incorrect';
      }

      li.appendChild(document.createTextNode(' '));
      li.appendChild(secondBadge);

      if (this.room.ownerId === this.USER_ID) {
        for (const element of document.getElementsByClassName('toggle-correct')) {
          element.remove();
        }
        const thirdBadge = document.createElement('span');
        thirdBadge.className = 'badge text-light bg-primary clickable toggle-correct';
        thirdBadge.classList.toggle('d-none', this.room.public);
        thirdBadge.textContent = 'Toggle Correct';
        li.appendChild(document.createTextNode(' '));
        li.appendChild(thirdBadge);

        thirdBadge.addEventListener('click', () => {
          this.socket.send(JSON.stringify({
            type: TOSSUP_ROOM_MESSAGE_TYPE.TOGGLE_CORRECT,
            targetUserId: userId
          }));
        });
      }
    }

    if (directive) { li.id = ''; }
  }

  lostBuzzerRace ({ username, userId }) {
    this.logEventConditionally(username, 'lost the buzzer race');
    if (userId === this.USER_ID) { document.getElementById('answer-input-group').classList.add('d-none'); }
  }

  mutePlayer ({ targetId, targetUsername, muteStatus }) {
    if (muteStatus === 'Mute') {
      if (!this.room.muteList.includes(targetId)) {
        this.room.muteList.push(targetId);
        this.logEventConditionally(targetUsername, 'was muted');
      }
    } else {
      if (this.room.muteList.includes(targetId)) {
        this.room.muteList = this.room.muteList.filter(Id => Id !== targetId);
        this.logEventConditionally(targetUsername, 'was unmuted');
      }
    }
  }

  ownerChange ({ newOwner }) {
    if (this.room.players[newOwner]) {
      this.room.ownerId = newOwner;
      this.logEventConditionally(this.room.players[newOwner].username, 'became the room owner');
    } else this.logEventConditionally(newOwner, 'became the room owner');

    Object.entries(this.room.players).forEach(([playerId, player]) => {
      upsertPlayerItem(player, { callerId: this.USER_ID, distractionFreeMode: this.distractionFreeMode, ownerId: this.room.ownerId, socket: this.socket, isPublic: this.room.public, team: this.room.teams[player.teamId] });
    });

    document.getElementById('toggle-controlled').disabled = this.room.public || (this.room.ownerId !== this.USER_ID);
  }

  pause ({ paused, username }) {
    this.logEventConditionally(username, `${paused ? '' : 'un'}paused the game`);
    super.pause({ paused });
  }

  revealAnswer ({ answer, question }) {
    super.revealAnswer({ answer, question });
    document.getElementById('next').textContent = 'Next';
    document.getElementById('next').disabled = false;
  }

  revealNextAnswer ({ answer, currentPartNumber, lastPartRevealed }) {
    super.revealNextAnswer({ answer, currentPartNumber, lastPartRevealed });
    if (lastPartRevealed) {
      document.getElementById('next').textContent = 'Next';
      document.getElementById('next').disabled = false;
    }
  }

  setCategories ({ alternateSubcategories, categories, subcategories, percentView, categoryPercents, username }) {
    this.logEventConditionally(username, 'updated the categories');
    this.room.categoryManager.import({ categories, subcategories, alternateSubcategories, percentView, categoryPercents });
    if (!document.getElementById('category-modal')) { return; }
    super.setCategories();
  }

  setDifficulties ({ difficulties, username = undefined }) {
    this.logEventConditionally(username, difficulties.length > 0 ? `set the difficulties to ${difficulties}` : 'cleared the difficulties');

    if (!document.getElementById('difficulties')) {
      this.room.difficulties = difficulties;
      return;
    }

    Array.from(document.getElementById('difficulties').children).forEach(li => {
      const input = li.querySelector('input');
      if (difficulties.includes(parseInt(input.value))) {
        input.checked = true;
        li.classList.add('active');
      } else {
        input.checked = false;
        li.classList.remove('active');
      }
    });
  }

  setMinYear ({ minYear, username }) {
    const maxYear = parseInt(document.getElementById('max-year-label').textContent);
    this.logEventConditionally(username, `changed the year range to ${minYear}-${maxYear}`);
    super.setMinYear({ minYear });
  }

  setMaxYear ({ maxYear, username }) {
    const minYear = parseInt(document.getElementById('min-year-label').textContent);
    this.logEventConditionally(username, `changed the year range to ${minYear}-${maxYear}`);
    super.setMaxYear({ maxYear });
  }

  setMode ({ mode, username }) {
    this.logEventConditionally(username, 'changed the mode to ' + mode);
    this.room.mode = mode;
    super.setMode({ mode });
  }

  setPacketNumbers ({ username, packetNumbers }) {
    super.setPacketNumbers({ packetNumbers });
    this.logEventConditionally(username, packetNumbers.length > 0 ? `changed packet numbers to ${arrayToRange(packetNumbers)}` : 'cleared packet numbers');
  }

  setReadingSpeed ({ username, readingSpeed }) {
    super.setReadingSpeed({ readingSpeed });
    this.logEventConditionally(username, `changed the reading speed to ${readingSpeed}`);
  }

  setStrictness ({ strictness, username }) {
    this.logEventConditionally(username, `changed the strictness to ${strictness}`);
    super.setStrictness({ strictness });
  }

  setSetName ({ username, setName, setLength }) {
    this.logEventConditionally(username, setName.length > 0 ? `changed set name to ${setName}` : 'cleared set name');
    this.room.setLength = setLength;
    super.setSetName({ setName, setLength });
  }

  setUsername ({ oldUsername, newUsername, userId }) {
    this.logEventConditionally(oldUsername, `changed their username to ${newUsername}`);
    document.getElementById('username-' + userId).textContent = newUsername;
    this.room.players[userId].username = newUsername;
    this.sortPlayerListGroup();

    if (userId === this.USER_ID) {
      this.room.username = newUsername;
      window.localStorage.setItem('multiplayer-username', this.room.username);
      document.getElementById('username').value = this.room.username;
    }
    upsertPlayerItem(this.room.players[userId], { callerId: this.USER_ID, distractionFreeMode: this.distractionFreeMode, ownerId: this.room.ownerId, socket: this.socket, isPublic: this.room.public, team: this.room.teams[this.room.players[userId].teamId] });
  }

  showChatWarning ({ message }) {
    showAlert(message);
  }

  sortPlayerListGroup (descending = true) {
    const listGroup = document.getElementById('player-list-group');
    const items = Array.from(listGroup.children);
    const offset = 'list-group-'.length;
    items.sort((a, b) => {
      const aPoints = parseInt(document.getElementById('points-' + a.id.substring(offset)).textContent);
      const bPoints = parseInt(document.getElementById('points-' + b.id.substring(offset)).textContent);
      // if points are equal, sort alphabetically by username
      if (aPoints === bPoints) {
        const aUsername = document.getElementById('username-' + a.id.substring(offset)).textContent;
        const bUsername = document.getElementById('username-' + b.id.substring(offset)).textContent;
        return descending ? aUsername.localeCompare(bUsername) : bUsername.localeCompare(aUsername);
      }
      return descending ? bPoints - aPoints : aPoints - bPoints;
    }).forEach(item => {
      listGroup.appendChild(item);
    });
  }

  startNextQuestion ({ packetLength, question }) {
    document.getElementById('next').classList.add('btn-primary');
    document.getElementById('next').classList.remove('btn-success');
    document.getElementById('next').textContent = 'Skip';
    super.startNextQuestion({ packetLength, question });
  }

  startNextBonus ({ bonus, packetLength, username }) {
    this.logEventConditionally(username, 'started the next bonus');
    super.startNextBonus({ bonus, packetLength });
    this.room.currentQuestionType = QUESTION_TYPE_ENUM.BONUS;
    this.room.bonus = bonus;
  }

  startNextTossup ({ tossup, packetLength, username }) {
    this.logEventConditionally(username, 'started the next tossup');
    super.startNextTossup({ tossup, packetLength });
    this.room.currentQuestionType = QUESTION_TYPE_ENUM.TOSSUP;
  }

  toggleControlled ({ controlled, username }) {
    this.logEventConditionally(username, `${controlled ? 'enabled' : 'disabled'} controlled mode`);

    document.getElementById('toggle-controlled').checked = controlled;
    document.getElementById('controlled-room-warning').classList.toggle('d-none', !controlled);
    document.getElementById('toggle-public').disabled = controlled;

    controlled = controlled && (this.USER_ID !== this.room.ownerId);
    document.getElementById('toggle-enable-bonuses').disabled = controlled;
    document.getElementById('toggle-lock').disabled = controlled;
    document.getElementById('toggle-login-required').disabled = controlled;
    document.getElementById('toggle-timer').disabled = controlled;
    document.getElementById('toggle-powermark-only').disabled = controlled;
    document.getElementById('toggle-rebuzz').disabled = controlled;
    document.getElementById('toggle-skip').disabled = controlled;
    document.getElementById('toggle-standard-only').disabled = controlled;
    document.getElementById('toggle-three-part-bonuses').disabled = controlled;
    document.getElementById('category-select-button').disabled = controlled;
    document.getElementById('reading-speed').disabled = controlled;
    document.getElementById('set-mode').disabled = controlled;
    // document.getElementById('set-strictness').disabled = controlled;
  }

  toggleCorrect ({ correct, targetUserId, player }) {
    this.logEventConditionally(`The room owner ${correct ? 'accepted' : 'rejected'} the answer of ${this.room.players[targetUserId].username}`);
    this.room.players[targetUserId] = player;
    upsertPlayerItem(this.room.players[targetUserId], { callerId: this.USER_ID, distractionFreeMode: this.distractionFreeMode, ownerId: this.room.ownerId, socket: this.socket, isPublic: this.room.public, team: this.room.teams[this.room.players[targetUserId].teamId] });
  }

  toggleEnableBonuses ({ enableBonuses, username }) {
    this.logEventConditionally(username, `${enableBonuses ? 'enabled' : 'disabled'} bonuses`);
    super.toggleEnableBonuses({ enableBonuses });
  }

  toggleLock ({ lock, username }) {
    this.logEventConditionally(username, `${lock ? 'locked' : 'unlocked'} the room`);
    document.getElementById('toggle-lock').checked = lock;
  }

  toggleLoginRequired ({ loginRequired, username }) {
    this.logEventConditionally(username, `${loginRequired ? 'enabled' : 'disabled'} requiring players to be logged in`);
    document.getElementById('toggle-login-required').checked = loginRequired;
  }

  togglePowermarkOnly ({ powermarkOnly, username }) {
    this.logEventConditionally(username, `${powermarkOnly ? 'enabled' : 'disabled'} powermark only`);
    super.togglePowermarkOnly({ powermarkOnly });
  }

  toggleRebuzz ({ rebuzz, username }) {
    this.logEventConditionally(username, `${rebuzz ? 'enabled' : 'disabled'} multiple buzzes (effective next question)`);
    super.toggleRebuzz({ rebuzz });
  }

  toggleSkip ({ skip, username }) {
    this.logEventConditionally(username, `${skip ? 'enabled' : 'disabled'} skipping`);
    super.toggleSkip({ skip });
  }

  toggleStandardOnly ({ standardOnly, username }) {
    this.logEventConditionally(username, `${standardOnly ? 'enabled' : 'disabled'} standard format only`);
    super.toggleStandardOnly({ standardOnly });
  }

  toggleTimer ({ timer, username }) {
    this.logEventConditionally(username, `${timer ? 'enabled' : 'disabled'} the timer`);
    super.toggleTimer({ timer });
  }

  toggleThreePartBonuses ({ threePartBonuses, username }) {
    this.logEventConditionally(username, `${threePartBonuses ? 'enabled' : 'disabled'} three-part bonuses only`);
    super.toggleThreePartBonuses({ threePartBonuses });
  }

  togglePublic ({ public: isPublic, username }) {
    this.logEventConditionally(username, `made the room ${isPublic ? 'public' : 'private'}`);
    document.getElementById('chat').disabled = isPublic;
    document.getElementById('toggle-controlled').disabled = isPublic || (this.room.ownerId !== this.USER_ID);
    document.getElementById('toggle-lock').disabled = isPublic;
    document.getElementById('toggle-login-required').disabled = isPublic;
    document.getElementById('toggle-public').checked = isPublic;
    document.getElementById('toggle-timer').disabled = isPublic;
    for (const element of document.getElementsByClassName('toggle-correct')) {
      element.classList.toggle('d-none', isPublic);
    }
    this.room.public = isPublic;
    if (isPublic) {
      document.getElementById('toggle-lock').checked = false;
      if (!this.room.isVerified) {
        document.getElementById('toggle-login-required').checked = false;
      }
      this.toggleTimer({ timer: true });
    }
    Object.entries(this.room.players).forEach(([playerId, player]) => {
      upsertPlayerItem(player, { callerId: this.USER_ID, distractionFreeMode: this.distractionFreeMode, ownerId: this.room.ownerId, socket: this.socket, isPublic: this.room.public, team: this.room.teams[player.teamId] });
    });
  }

  toggleStopOnPower ({ stopOnPower, username }) {
    this.logEventConditionally(username, `${stopOnPower ? 'enabled' : 'disabled'} stop on power`);
    super.toggleStopOnPower({ stopOnPower });
  }

  vkInit ({ targetUsername, threshold }) {
    this.logEventConditionally(`A votekick has been started against user ${targetUsername} and needs ${threshold} votes to succeed.`);
  }

  vkHandle ({ targetUsername, targetId }) {
    if (this.USER_ID === targetId) {
      showAlert('You were vote kicked from this room by others.', () => window.location.replace('../'));
    } else {
      this.logEventConditionally(targetUsername + ' has been vote kicked from this room.');
    }
  }
};

function closeChatInput () {
  document.getElementById('chat-input').value = '';
  document.getElementById('chat-input-group').classList.add('d-none');
  document.getElementById('chat-input').blur();
}

// listeners for the switches whose value is sent to the room as it is
function attachToggleListener (socket, id, type, field) {
  document.getElementById(id).addEventListener('click', function () {
    this.blur();
    socket.sendToServer({ type, [field]: this.checked });
  });
}

function attachOfflinePlayersListener (room) {
  const styleSheet = document.createElement('style');
  styleSheet.textContent = room.showingOffline ? '' : '.offline { display: none; }';
  document.head.appendChild(styleSheet);
  document.getElementById('toggle-offline-players').addEventListener('click', function () {
    room.showingOffline = this.checked;
    this.blur();
    styleSheet.textContent = room.showingOffline ? '' : '.offline { display: none; }';
  });
}

function attachChatListeners (socket) {
  document.getElementById('chat').addEventListener('click', function () {
    this.blur();
    document.getElementById('chat-input-group').classList.remove('d-none');
    document.getElementById('chat-input').focus();
    socket.sendToServer({ type: MULTIPLAYER_ROOM_MESSAGE_TYPE.CHAT_LIVE_UPDATE, message: '' });
  });

  document.getElementById('chat-form').addEventListener('submit', function (event) {
    event.preventDefault();
    event.stopPropagation();

    const message = document.getElementById('chat-input').value;
    closeChatInput();

    socket.sendToServer({ type: MULTIPLAYER_ROOM_MESSAGE_TYPE.CHAT, message });
  });

  document.getElementById('chat-input').addEventListener('input', function () {
    socket.sendToServer({ type: MULTIPLAYER_ROOM_MESSAGE_TYPE.CHAT_LIVE_UPDATE, message: this.value });
  });

  document.addEventListener('keydown', (event) => {
    // press escape to close chat
    if (event.key === 'Escape' && document.activeElement.id === 'chat-input') {
      closeChatInput();
      socket.sendToServer({ type: MULTIPLAYER_ROOM_MESSAGE_TYPE.CHAT, message: '' });
    }
  });

  document.addEventListener('keypress', function (event) {
    // needs to be keypress
    // keydown immediately hides the input group
    // keyup shows the input group again after submission
    if (event.key === 'Enter' && event.target === document.body) {
      document.getElementById('chat').click();
    }
  });
}

function attachEventListeners (room, socket, client) {
  document.getElementById('buzz').addEventListener('click', function () {
    this.blur();
    socket.sendToServer({ type: MULTIPLAYER_ROOM_MESSAGE_TYPE.GIVE_ANSWER_LIVE_UPDATE, givenAnswer: '' });
  });

  document.getElementById('answer-input').addEventListener('input', function () {
    socket.sendToServer({ type: MULTIPLAYER_ROOM_MESSAGE_TYPE.GIVE_ANSWER_LIVE_UPDATE, givenAnswer: this.value });
  });

  attachChatListeners(socket);
  attachOfflinePlayersListener(room);

  attachToggleListener(socket, 'toggle-controlled', MULTIPLAYER_ROOM_MESSAGE_TYPE.TOGGLE_CONTROLLED, 'controlled');
  attachToggleListener(socket, 'toggle-lock', MULTIPLAYER_ROOM_MESSAGE_TYPE.TOGGLE_LOCK, 'lock');
  attachToggleListener(socket, 'toggle-login-required', MULTIPLAYER_ROOM_MESSAGE_TYPE.TOGGLE_LOGIN_REQUIRED, 'loginRequired');
  attachToggleListener(socket, 'toggle-public', MULTIPLAYER_ROOM_MESSAGE_TYPE.TOGGLE_PUBLIC, 'public');
  // singleplayer pages don't have this switch
  attachToggleListener(socket, 'toggle-skip', QUESTION_ROOM_MESSAGE_TYPE.TOGGLE_SKIP, 'skip');

  document.getElementById('username').value = room.username;
  document.getElementById('username').addEventListener('change', function () {
    socket.sendToServer({ type: ROOM_MESSAGE_TYPE.SET_USERNAME, userId: client.USER_ID, username: this.value });
    room.username = this.value;
    window.localStorage.setItem('multiplayer-username', room.username);
  });

  document.getElementById('toggle-distraction-free-mode').addEventListener('change', (event) => {
    client.distractionFreeMode = event.target.checked;

    Array.from(document.getElementsByClassName('event-username')).forEach(span => {
      const username = span.getAttribute('data-username');
      span.textContent = client.distractionFreeMode ? 'Player' : username;
    });

    Array.from(document.getElementsByClassName('player-item-display-username')).forEach(span => {
      const username = span.getAttribute('data-username');
      span.textContent = client.distractionFreeMode ? 'Player' : username;
    });

    Array.from(document.getElementsByClassName('chat-message')).forEach(li => {
      li.classList.toggle('d-none', client.distractionFreeMode);
    });
  });
}
const MultiplayerTossupBonusClient = MultiplayerClientMixin(TossupBonusClient);
export default MultiplayerTossupBonusClient;
