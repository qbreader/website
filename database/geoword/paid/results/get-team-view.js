import getUsername from '../../../account-info/get-username.js';
import getQuestionCount from '../../get-question-count.js';
import getTeamBuzzes from './get-team-buzzes.js';
import hasFinished from '../../../../server/geoword/has-finished.js';
import { earliestBuzz } from '../../../../server/geoword/merge-buzzes.js';

/**
 * @param {Object} options
 * @param {String} options.packetName
 * @param {String} options.division
 * @param {Object} options.team
 * @param {ObjectId} options.viewerId
 * @param {Boolean} [options.includeInactive] - count buzzes excluded from rankings
 * @returns {Promise<{ teamName: string, division: string, questionCount: number, members: Object[], questions: Object[] }>}
 */
async function getTeamView ({ packetName, division, team, viewerId, includeInactive = false }) {
  const [teamBuzzes, questionCount] = await Promise.all([
    getTeamBuzzes({ packetName, division, team, includeInactive }),
    getQuestionCount(packetName, division)
  ]);

  const allBuzzes = teamBuzzes.flatMap(question => question.buzzes);

  const members = await Promise.all(team.members.map(async member => ({
    username: await getUsername(member),
    isYou: member.equals(viewerId),
    finished: hasFinished({ buzzes: allBuzzes.filter(buzz => buzz.user_id.equals(member)), questionCount })
  })));

  const questions = await Promise.all(teamBuzzes.map(async question => {
    const countedBuzz = earliestBuzz(question.buzzes);
    return {
      questionNumber: question.questionNumber,
      answer: question.answer_sanitized,
      buzzes: await Promise.all(question.buzzes.map(async buzz => ({
        username: await getUsername(buzz.user_id),
        givenAnswer: buzz.givenAnswer,
        points: buzz.points,
        celerity: buzz.celerity,
        counted: buzz === countedBuzz
      })))
    };
  }));

  return { teamName: team.teamName, division, questionCount, members, questions };
}

export default getTeamView;
