import { CATEGORIES, SUBCATEGORIES, ALTERNATE_SUBCATEGORIES, SUBCATEGORY_TO_CATEGORY, ALTERNATE_SUBCATEGORY_TO_CATEGORY } from '../categories.js';
import { DEFAULT_MIN_YEAR, DEFAULT_MAX_YEAR, MODE_ENUM } from '../constants.js';
import CategoryManager from '../category-manager.js'; // eslint-disable-line no-unused-vars
import Room from './Room.js';
import { QUESTION_CLIENT_MESSAGE_TYPE, QUESTION_ROOM_MESSAGE_TYPE } from '../protocol/question-room.js';

// eslint-disable-next-line no-unused-vars
import * as types from '../../types.js';

export default class QuestionRoom extends Room {
  /**
   * @param {*} name
   * @param {CategoryManager} categoryManager
   * @param {('tossups' | 'bonuses')[]} supportedQuestionTypes - e.g. ['tossups', 'bonuses']
   */
  constructor (name, categoryManager, supportedQuestionTypes) {
    super(name);

    if (!Array.isArray(supportedQuestionTypes) || supportedQuestionTypes.length === 0) {
      throw new Error('supportedQuestionTypes must be a non-empty array');
    }
    for (const s of supportedQuestionTypes) {
      if (!['tossups', 'bonuses'].includes(s)) {
        throw new Error(`Unsupported question type: ${s}`);
      }
    }
    if (supportedQuestionTypes.length > 2) {
      throw new Error('supportedQuestionTypes can only contain "tossups" and/or "bonuses"');
    }

    this.randomQuestionCache = {};
    this.packet = {};
    this.localPacket = {};
    this.questionIndex = {};

    for (const s of supportedQuestionTypes) {
      this.randomQuestionCache[s] = [];
      this.packet[s] = [];
      this.localPacket[s] = [];
      this.questionIndex[s] = 0;
    }

    this.categoryManager = categoryManager;
    this.mode = MODE_ENUM.RANDOM;
    this.packetCount = 24; // Length of 2024 PACE NSC
    this.queryingQuestion = false;
    this.supportedQuestionTypes = supportedQuestionTypes;
    this.useRandomQuestionCache = true;

    this.query = {
      difficulties: [4, 5],
      minYear: DEFAULT_MIN_YEAR,
      maxYear: DEFAULT_MAX_YEAR,
      packetNumbers: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24],
      setName: '2023 PACE NSC',
      reverse: true, // used for `database.getSet`
      standardOnly: false,
      ...this.categoryManager.export()
    };

    this.settings = {
      /**
       * Whether or not the order of the questions in a **local packet** is randomized.
       */
      randomizeOrder: false,
      strictness: 7,
      skip: false,
      timer: true
    };
  }

  /**
   * @param {{userId: string, username: string}} player
   */
  message ({ userId, username }, message) {
    switch (message.type) {
      case QUESTION_ROOM_MESSAGE_TYPE.SET_CATEGORIES: return this.setCategories({ userId, username }, message);
      case QUESTION_ROOM_MESSAGE_TYPE.SET_DIFFICULTIES: return this.setDifficulties({ userId, username }, message);
      case QUESTION_ROOM_MESSAGE_TYPE.SET_MAX_YEAR: return this.setMaxYear({ userId, username }, message);
      case QUESTION_ROOM_MESSAGE_TYPE.SET_MIN_YEAR: return this.setMinYear({ userId, username }, message);
      case QUESTION_ROOM_MESSAGE_TYPE.SET_MODE: return this.setMode({ userId, username }, message);
      case QUESTION_ROOM_MESSAGE_TYPE.SET_PACKET_NUMBERS: return this.setPacketNumbers({ userId, username }, message);
      case QUESTION_ROOM_MESSAGE_TYPE.SET_READING_SPEED: return this.setReadingSpeed({ userId, username }, message);
      case QUESTION_ROOM_MESSAGE_TYPE.SET_SET_NAME: return this.setSetName({ userId, username }, message);
      case QUESTION_ROOM_MESSAGE_TYPE.SET_STRICTNESS: return this.setStrictness({ userId, username }, message);
      case QUESTION_ROOM_MESSAGE_TYPE.TOGGLE_RANDOMIZE_ORDER: return this.toggleRandomizeOrder({ userId, username }, message);
      case QUESTION_ROOM_MESSAGE_TYPE.TOGGLE_SKIP: return this.toggleSkip({ userId, username }, message);
      case QUESTION_ROOM_MESSAGE_TYPE.TOGGLE_STANDARD_ONLY: return this.toggleStandardOnly({ userId, username }, message);
      case QUESTION_ROOM_MESSAGE_TYPE.TOGGLE_TIMER: return this.toggleTimer({ userId, username }, message);
      case QUESTION_ROOM_MESSAGE_TYPE.UPLOAD_LOCAL_PACKET: return this.uploadLocalPacket({ userId, username }, message);
      default: return super.message({ userId, username }, message);
    }
  }

  /**
   *
   * @param {boolean} [doNotFetch=false] - If true, the query will not be fetched from the database.
   * @returns
   */
  async adjustQuery (settings, values, doNotFetch = false) {
    if (settings.length !== values.length) { return; }

    for (let i = 0; i < settings.length; i++) {
      const setting = settings[i];
      const value = values[i];
      if (Object.prototype.hasOwnProperty.call(this.query, setting)) {
        this.query[setting] = value;
      }
    }

    if (doNotFetch) { return; }

    switch (this.mode) {
      case MODE_ENUM.SET_NAME:
        this.packet = await this.getPacket({ setName: this.query.setName, packetNumber: this.query.packetNumbers[0] });
        break;
      case MODE_ENUM.RANDOM:
        for (const s of this.supportedQuestionTypes) {
          const query = { ...this.query, number: 1 };
          this.randomQuestionCache[s] = this.categoryManager.percentView
            ? []
            : await this.getRandomQuestions(s, query);
        }
        break;
    }
  }

  /**
   * @abstract
   * @param {string} answerline
   * @param {string} givenAnswer
   * @param {number} [strictness]
   * @returns {{directive: 'accept' | 'reject' | 'prompt', directedPrompt?: string}}
   */
  checkAnswer (answerline, givenAnswer, strictness = 7) { throw new Error('Not implemented'); }

  async getNextQuestion (questionType) {
    if (!this.supportedQuestionTypes.includes(questionType)) { return; }
    this.queryingQuestion = true;
    let question = null;

    if (this.mode === MODE_ENUM.RANDOM) {
      if (this.categoryManager.percentView) {
        const randomCategory = this.categoryManager.getRandomCategory();
        this.randomQuestionCache[questionType] = await this.getRandomQuestions(questionType, { ...this.query, number: 1, categories: [randomCategory], subcategories: [], alternateSubcategories: [] });
      } else if (this.randomQuestionCache[questionType].length === 0) {
        const cacheSize = this.useRandomQuestionCache ? 20 : 1;
        this.randomQuestionCache[questionType] = await this.getRandomQuestions(questionType, { ...this.query, number: cacheSize });
      }
      if (this.randomQuestionCache[questionType]?.length === 0) {
        return this.emitMessage({ type: QUESTION_CLIENT_MESSAGE_TYPE.NO_QUESTIONS_FOUND });
      }
      return this.randomQuestionCache[questionType].pop();
    }

    do {
      switch (this.mode) {
        case MODE_ENUM.SET_NAME:
          // switching to this mode doesn't fetch a packet, so the first one may not be loaded yet
          if (this.query.packetNumbers.length > 0 && this.supportedQuestionTypes.every(s => !this.packet[s]?.length)) {
            this.packet = await this.getPacket({ setName: this.query.setName, packetNumber: this.query.packetNumbers[0] });
          }
          if (this.questionIndex[questionType] === this.packet[questionType].length) {
            // the packet is shared by all question types, so every type restarts at the top of the next packet
            this.query.packetNumbers.shift();
            const packetNumber = this.query.packetNumbers[0];
            if (packetNumber === undefined) {
              return this.emitMessage({ type: QUESTION_CLIENT_MESSAGE_TYPE.END_OF_SET });
            }
            this.resetQuestionIndex();
            this.packet = await this.getPacket({ setName: this.query.setName, packetNumber });
          }
          question = this.packet[questionType][this.questionIndex[questionType]];
          this.questionIndex[questionType]++;
          break;

        case MODE_ENUM.STARRED:
          question = questionType === 'tossups' ? await this.getStarredTossup() : await this.getStarredBonus();
          break;

        case MODE_ENUM.LOCAL:
          question = this.getNextLocalQuestion(questionType);
          break;
      }

      if (!question) { return this.emitMessage({ type: QUESTION_CLIENT_MESSAGE_TYPE.NO_QUESTIONS_FOUND }); }
    } while (!this.categoryManager.isValidCategory(question));
    return question;
  }

  getNextLocalQuestion (questionType) {
    if (this.localPacket[questionType].length === 0) { return null; }
    if (this.settings.randomizeOrder) {
      const randomIndex = Math.floor(Math.random() * this.localPacket[questionType].length);
      return this.localPacket[questionType].splice(randomIndex, 1)[0];
    }
    return this.localPacket[questionType].shift();
  }

  /**
   * @abstract
   * @param {object} args
   * @param {string} args.setName
   * @param {number} args.packetNumber - one-indexed packet number
   * @returns {Promise<{tossups?: types.Tossup[], bonuses?: types.Bonus[]}>}
   */
  async getPacket (args) { throw new Error('Not implemented'); }

  /**
   * @abstract
   * @param {string} setName
   * @returns {Promise<number>}
   */
  async getPacketCount (setName) { throw new Error('Not implemented'); }

  /**
   * @abstract
   * @param {object} args
   * @returns {Promise<types.Bonus[]>}
   */
  async getRandomBonuses (args) { throw new Error('Not implemented'); }

  getRandomQuestions (questionType, query) {
    return questionType === 'tossups' ? this.getRandomTossups(query) : this.getRandomBonuses(query);
  }

  /**
   * @abstract
   * @param {object} args
   * @returns {Promise<types.Tossup[]>}
   */
  async getRandomTossups (args) { throw new Error('Not implemented'); }

  /**
   * @abstract
   * @returns {Promise<types.Bonus | null>}
   */
  async getStarredBonus () { throw new Error('Not implemented'); }

  /**
   * @abstract
   * @returns {Promise<types.Tossup | null>}
   */
  async getStarredTossup () { throw new Error('Not implemented'); }

  /** Starts reading from the top of a packet. */
  resetQuestionIndex () {
    for (const s of this.supportedQuestionTypes) { this.questionIndex[s] = 0; }
  }

  setCategories ({ username }, { categories, subcategories, alternateSubcategories, percentView, categoryPercents }) {
    if (!Array.isArray(categories)) { return; }
    if (!Array.isArray(subcategories)) { return; }
    if (!Array.isArray(alternateSubcategories)) { return; }
    if (categoryPercents?.length !== CATEGORIES.length) { return; }

    categories = categories.filter(category => CATEGORIES.includes(category));
    subcategories = subcategories.filter(subcategory => SUBCATEGORIES.includes(subcategory));
    alternateSubcategories = alternateSubcategories.filter(subcategory => ALTERNATE_SUBCATEGORIES.includes(subcategory));

    if (subcategories.some(sub => !categories.includes(SUBCATEGORY_TO_CATEGORY[sub]))) { return; }
    if (alternateSubcategories.some(sub => !categories.includes(ALTERNATE_SUBCATEGORY_TO_CATEGORY[sub]))) { return; }

    this.categoryManager.import({ categories, subcategories, alternateSubcategories, percentView, categoryPercents });

    this.adjustQuery(
      ['categories', 'subcategories', 'alternateSubcategories', 'percentView', 'categoryPercents'],
      [categories, subcategories, alternateSubcategories, percentView, categoryPercents]
    );
    this.emitMessage({ type: QUESTION_ROOM_MESSAGE_TYPE.SET_CATEGORIES, ...this.categoryManager.export(), username });
  }

  setDifficulties ({ username }, { difficulties }) {
    const invalid = difficulties.some(value => typeof value !== 'number' || isNaN(value) || value < 0 || value > 10);
    if (invalid) { return false; }
    this.adjustQuery(['difficulties'], [difficulties]);
    this.emitMessage({ type: QUESTION_ROOM_MESSAGE_TYPE.SET_DIFFICULTIES, username, difficulties });
  }

  setMaxYear ({ username }, { maxYear, doNotFetch = false }) {
    maxYear = parseInt(maxYear);
    if (isNaN(maxYear)) { maxYear = DEFAULT_MAX_YEAR; }
    maxYear = Math.max(maxYear, this.query.minYear);
    this.adjustQuery(['maxYear'], [maxYear], doNotFetch);
    this.emitMessage({ type: QUESTION_ROOM_MESSAGE_TYPE.SET_MAX_YEAR, maxYear, username });
  }

  setMinYear ({ username }, { minYear, doNotFetch = false }) {
    minYear = parseInt(minYear);
    if (isNaN(minYear)) { minYear = DEFAULT_MIN_YEAR; }
    minYear = Math.min(minYear, this.query.maxYear);
    this.adjustQuery(['minYear'], [minYear], doNotFetch);
    this.emitMessage({ type: QUESTION_ROOM_MESSAGE_TYPE.SET_MIN_YEAR, minYear, username });
  }

  setMode ({ username }, { mode }) {
    if (!Object.values(MODE_ENUM).includes(mode)) { return; }
    this.mode = mode;
    this.emitMessage({ type: QUESTION_ROOM_MESSAGE_TYPE.SET_MODE, mode, username });
  }

  setPacketNumbers ({ username }, { doNotFetch = false, packetNumbers }) {
    if (!Array.isArray(packetNumbers)) { return false; }
    if (packetNumbers.some(value => typeof value !== 'number' || value < 1 || value > this.packetCount)) { return false; }
    this.resetQuestionIndex();
    this.adjustQuery(['packetNumbers'], [packetNumbers], doNotFetch);
    this.emitMessage({ type: QUESTION_ROOM_MESSAGE_TYPE.SET_PACKET_NUMBERS, username, packetNumbers });
  }

  setReadingSpeed ({ username }, { readingSpeed }) {
    if (isNaN(readingSpeed)) { return false; }
    if (readingSpeed > 100) { readingSpeed = 100; }
    if (readingSpeed < 0) { readingSpeed = 0; }
    this.settings.readingSpeed = readingSpeed;
    this.emitMessage({ type: QUESTION_ROOM_MESSAGE_TYPE.SET_READING_SPEED, username, readingSpeed });
  }

  async setSetName ({ username }, { doNotFetch = false, setName }) {
    if (typeof setName !== 'string') { return; }
    this.packetCount = await this.getPacketCount(setName);
    const packetNumbers = [];
    for (let i = 1; i <= this.packetCount; i++) { packetNumbers.push(i); }
    this.resetQuestionIndex();
    this.adjustQuery(['setName', 'packetNumbers'], [setName, packetNumbers], doNotFetch);
    this.emitMessage({ type: QUESTION_ROOM_MESSAGE_TYPE.SET_SET_NAME, username, setName, setLength: this.packetCount });
  }

  setStrictness ({ username }, { strictness }) {
    // this.settings.strictness = strictness;
    // this.emitMessage({ type: QUESTION_ROOM_MESSAGE_TYPE.SET_STRICTNESS, username, strictness });
  }

  startServerTimer (time, ontick, callback) {
    if (!this.settings.timer) { return; }
    super.startServerTimer(time, ontick, callback);
  }

  toggleRandomizeOrder ({ username }, { randomizeOrder }) {
    this.settings.randomizeOrder = randomizeOrder;
    this.emitMessage({ type: QUESTION_ROOM_MESSAGE_TYPE.TOGGLE_RANDOMIZE_ORDER, randomizeOrder, username });
  }

  toggleSkip ({ username }, { skip }) {
    this.settings.skip = skip;
    this.emitMessage({ type: QUESTION_ROOM_MESSAGE_TYPE.TOGGLE_SKIP, skip, username });
  }

  toggleStandardOnly ({ username }, { doNotFetch = false, standardOnly }) {
    this.query.standardOnly = standardOnly;
    this.adjustQuery(['standardOnly'], [standardOnly], doNotFetch);
    this.emitMessage({ type: QUESTION_ROOM_MESSAGE_TYPE.TOGGLE_STANDARD_ONLY, standardOnly, username });
  }

  toggleTimer ({ username }, { timer }) {
    this.settings.timer = timer;
    this.emitMessage({ type: QUESTION_ROOM_MESSAGE_TYPE.TOGGLE_TIMER, timer, username });
  }

  uploadLocalPacket ({ userId }, { filename, packet }) {
    if (typeof filename !== 'string' || filename.length === 0) { return; }
    if (typeof packet !== 'object' || packet === null) { return; }

    for (const s of this.supportedQuestionTypes) {
      if (!Object.prototype.hasOwnProperty.call(packet, s)) { return; }
      this.localPacket[s] = [];
    }

    for (const s of this.supportedQuestionTypes) {
      const questions = packet[s];
      if (!Array.isArray(questions)) { return; }
      // detect if number is contained in filename
      const match = filename.match(/\d+/);
      const rawPacketNumber = parseInt(match?.[0]);
      const packetNumber = isNaN(rawPacketNumber) ? 1 : rawPacketNumber;
      for (let i = 0; i < questions.length; i++) {
        questions[i]._id = Math.random().toString(16).slice(2); // generate a random id
        questions[i].number = i + 1;
        questions[i].packet = { number: packetNumber };
        questions[i].set = { name: filename };
      }
      this.localPacket[s] = questions;
    }

    this.emitMessage({ type: QUESTION_CLIENT_MESSAGE_TYPE.ALERT, message: `Successfully uploaded ${this.localPacket.tossups.length} tossups and ${this.localPacket.bonuses.length} bonuses.`, userId });
  }
}
