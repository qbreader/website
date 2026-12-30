import getCategoryLeaderboard from '../../../../database/geoword/results/get-category-stats.js';
import getFinishedPacketNames from '../../../../database/geoword/buzzes/get-finished-packet-names.js';
import getPacketNamesForSetStats from '../../../../database/geoword/packets/get-packet-names-for-set-stats.js';
import getSet from '../../../../database/geoword/sets/get-set.js';
import getSetLeaderboard from '../../../../database/geoword/results/get-set-leaderboard.js';
import getSetTeamLeaderboard from '../../../../database/geoword/results/get-set-team-leaderboard.js';
import getTeamList from '../../../../database/geoword/team/get-team-list.js';
import hasPacketPrivileges from '../../../../database/geoword/privileges/has-packet-privileges.js';
import headToHeadRouter from './head-to-head/index.js';
import requireUser from '../../../require-user.js';
import statsRouter from './stats.js';
import validate, { rules } from '../../../validators/schema.js';

import { Router } from 'express';

const router = Router();

router.use(requireUser);

/**
 * Cumulative stats only cover packets without `excludeFromSetStats`, and (as with a single packet's results) only
 * the ones the viewer has finished, or all of them for someone with packet privileges.
 */
router.use(async (req, res, next) => {
  const { userId } = res.locals;
  const { setName } = validate(req.query, { setName: rules.string() });
  const set = await getSet(setName);
  if (!set) {
    return res.status(404).send('That set does not exist.');
  }

  const [setStatsPacketNames, finishedPacketNames] = await Promise.all([
    getPacketNamesForSetStats(set._id),
    getFinishedPacketNames(userId)
  ]);
  const viewable = await Promise.all(setStatsPacketNames.map(async packetName =>
    finishedPacketNames.includes(packetName) || await hasPacketPrivileges(packetName, userId)));

  res.locals.packetNames = setStatsPacketNames.filter((_, index) => viewable[index]);
  if (res.locals.packetNames.length === 0) {
    return res.status(403).send('You must finish a packet that counts toward this set before viewing its cumulative stats.');
  }

  res.locals.setId = set._id;
  next();
});

router.use('/head-to-head', headToHeadRouter);
router.use('/stats', statsRouter);

router.get('/leaderboard', async (req, res) => {
  const { packetNames, userId } = res.locals;
  const [leaderboard, categoryLeaderboards] = await Promise.all([
    getSetLeaderboard({ packetNames, viewerId: userId }),
    getCategoryLeaderboard({ packetNames, viewerId: userId })
  ]);
  res.json({ categoryLeaderboards, leaderboard, packetNames });
});

router.get('/team-list', async (req, res) => {
  const { packetNames, setId } = res.locals;
  res.json({ packetNames, teamList: await getTeamList(setId) });
});

router.get('/team-leaderboard', async (req, res) => {
  const { packetNames, userId } = res.locals;
  const standings = await getSetTeamLeaderboard({ packetNames, viewerId: userId });
  const teamLeaderboard = Object.fromEntries(Object.entries(standings).map(([division, teams]) => {
    const rows = teams.map(({ matches, playerPoints, ...row }) => row);
    return [division, rows];
  }));
  res.json({ teamLeaderboard, packetNames });
});

export default router;
