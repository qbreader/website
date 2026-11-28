import checkAnswer from 'https://cdn.jsdelivr.net/npm/qb-answer-checker/dist/main.mjs';
import filterParams from '../utilities/filter-params.js';

export default class api {
  /**
   * @param {string} answerline
   * @param {string} givenAnswer
   * @returns {Promise<{
    * directive: "accept" | "prompt" | "reject",
    * directedPrompt: String | null
  * }>}
  */
  static checkAnswer (answerline, givenAnswer, strictness = 7) {
    return checkAnswer(answerline, givenAnswer, strictness);
  }

  static async getBonus (_id) {
    return await fetch('/api/bonus?' + new URLSearchParams({ _id }))
      .then(response => response.json())
      .then(data => data.bonus);
  }

  /**
   * @param {String} setName
   * @returns {Promise<Number>} The number of packets in the set.
   */
  static async getNumPackets (setName) {
    if (setName === undefined || setName === '') {
      return 0;
    }

    return await fetch('/api/num-packets?' + new URLSearchParams({ setName }))
      .then(response => response.json())
      .then(data => data.numPackets);
  }

  /**
   * @param {string} setName - The name of the set (e.g. "2021 ACF Fall").
   * @param {number} [packetNumber] - The packet number of the set.
   * @param {('tossups' | 'bonuses')[]} questionTypes - The types of questions to get.
   * @return {Promise<{tossups: JSON[], bonuses: JSON[]}>} The packet. Types that weren't asked for are empty.
   */
  static async getPacket (setName, packetNumber = 1, questionTypes) {
    if (!setName) {
      return { tossups: [], bonuses: [] };
    }

    return await fetch('/api/packet?' + new URLSearchParams({ setName, packetNumber, questionTypes }))
      .then(response => response.json());
  }

  static async getRandomBonus ({ alternateSubcategories, categories, difficulties, maxYear, minYear, number, subcategories, threePartBonuses }) {
    const filteredParams = filterParams({ alternateSubcategories, categories, difficulties, maxYear, minYear, number, subcategories, threePartBonuses });
    return await fetch('/api/random-bonus?' + new URLSearchParams(filteredParams))
      .then(response => response.json())
      .then(response => response.bonuses);
  }

  static async getRandomTossup ({ alternateSubcategories, categories, difficulties, maxYear, minYear, number, powermarkOnly, standardOnly, subcategories }) {
    const filteredParams = filterParams({ alternateSubcategories, categories, difficulties, maxYear, minYear, number, powermarkOnly, standardOnly, subcategories });
    return await fetch('/api/random-tossup?' + new URLSearchParams(filteredParams))
      .then(response => response.json())
      .then(response => response.tossups);
  }

  static async getTossup (_id) {
    return await fetch('/api/tossup?' + new URLSearchParams({ _id }))
      .then(response => response.json())
      .then(data => data.tossup);
  }
}
