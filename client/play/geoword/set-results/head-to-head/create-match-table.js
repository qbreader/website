import summarizeMatches from './summarize-matches.js';
import appendCells from '../../append-cells.js';
import getResult, { RESULT_LABELS } from '../../get-result.js';
import { titleCase } from '../../../../../shared/string-utils.js';

function createPacketLink ({ division, packetName, teams }, opponentUsername) {
  const opponentParams = opponentUsername
    ? { player: opponentUsername }
    : { opponent: teams[1].teamName, team: teams[0].teamName };
  const link = document.createElement('a');
  link.href = '../../results/head-to-head?' + new URLSearchParams({ division, packetName, ...opponentParams });
  link.textContent = titleCase(packetName);
  return link;
}

/** A row per packet's match, then the record and total points. */
export default function createMatchTable ({ matches, opponentUsername }) {
  const table = document.createElement('table');
  table.className = 'table table-hover';

  const headRow = table.createTHead().insertRow();
  headRow.className = 'fw-bold';
  appendCells(headRow, ['Packet', 'Result', ...matches[0].teams.map(team => team.teamName)]);

  const tbody = table.createTBody();
  for (const match of matches) {
    const [ownPoints, opponentPoints] = match.teams.map(team => team.points);
    const result = RESULT_LABELS[getResult(ownPoints, opponentPoints)];
    appendCells(tbody.insertRow(), [createPacketLink(match, opponentUsername), result, ownPoints, opponentPoints]);
  }

  const { record, totalPoints } = summarizeMatches(matches);
  const totalRow = table.createTFoot().insertRow();
  totalRow.className = 'table-active fw-bold';
  appendCells(totalRow, ['Total', record, ...totalPoints]);
  return table;
}
