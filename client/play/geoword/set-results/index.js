import { readSetStats, showSetPackets } from './set-stats.js';
import createSortableTable from '../create-sortable-table.js';
import formatRank from '../format-rank.js';
import showResultsHeader from '../header/show-results-header.js';
import summarizeBuzzes from '../summarize-buzzes.js';
import formatCelerity from '../../../scripts/utilities/format-celerity.js';
import { titleCase } from '../../../../shared/string-utils.js';

const search = new URLSearchParams(window.location.search);
const setName = search.get('setName');

function appendCells (row, values) {
  for (const value of values) {
    row.insertCell().textContent = value;
  }
}

function getStatsCells (buzzes) {
  const { averageCorrectCelerity, bestCelerity, numberCorrect, points, pointsPerTossup, tossupsHeard } = summarizeBuzzes(buzzes);
  return [points, tossupsHeard, numberCorrect, pointsPerTossup.toFixed(2), formatCelerity(averageCorrectCelerity), formatCelerity(bestCelerity)];
}

function createPacketStatsTable (playedPacketStats) {
  const columns = { Packet: false, Points: true, TUH: true, Correct: true, PPTU: true, Celerity: true, 'Best celerity': true };
  const table = createSortableTable({ className: 'table table-hover', columns, headerRows: 2, id: 'packet-stats-table' });

  const totalRow = table.tHead.insertRow();
  totalRow.className = 'table-active';
  appendCells(totalRow, ['Total', ...getStatsCells(playedPacketStats.flatMap(packetStats => packetStats.buzzArray))]);

  const tbody = table.createTBody();
  for (const { packetName, buzzArray } of playedPacketStats) {
    const link = document.createElement('a');
    link.href = '../results/?' + new URLSearchParams({ packetName });
    link.textContent = titleCase(packetName);

    const row = tbody.insertRow();
    row.insertCell().append(link);
    appendCells(row, getStatsCells(buzzArray));
  }
  return table;
}

function createBuzzTable (playedPacketStats) {
  const columns = { Packet: false, '#': true, Answer: false, Rank: true, Celerity: true, Points: true };
  const table = createSortableTable({ className: 'table table-sm table-hover', columns, id: 'buzz-table' });

  const tbody = table.createTBody();
  for (const { packetName, buzzArray, leaderboard } of playedPacketStats) {
    buzzArray.forEach((buzz, index) => {
      const row = tbody.insertRow();
      appendCells(row, [titleCase(packetName), buzz.questionNumber]);
      // The answer's formatting is HTML from the packet
      row.insertCell().innerHTML = buzz.answer;
      appendCells(row, [formatRank(leaderboard[index].rank, buzz.points), formatCelerity(buzz.celerity ?? 0), buzz.points]);
    });
  }
  return table;
}

fetch('/api/geoword/set-results/stats?' + new URLSearchParams({ setName }))
  .then(readSetStats)
  .then(({ packetNames, playedPacketStats }) => {
    showSetPackets(packetNames);
    document.getElementById('packet-stats').append(createPacketStatsTable(playedPacketStats));
    document.getElementById('buzzes').append(createBuzzTable(playedPacketStats));
  });

showResultsHeader({ setName, view: 'you' });
