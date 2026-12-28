import getDivisionChoice from '../../../../../database/geoword/get-division-choice.js';
import getMatchSides from '../../../../../database/geoword/get-match-sides.js';
import getPacketSet from '../../../../../database/geoword/get-packet-set.js';
import getMatch from '../../../../../database/geoword/paid/results/get-match.js';
import validate, { rules } from '../../../../validators/schema.js';

import { Router } from 'express';

const router = Router();

router.get('/', async (req, res) => {
  const { userId } = res.locals;
  const { division, opponentName, opponentPlayer, packetName, teamName } = validate(req.query, {
    division: rules.string(),
    opponentName: rules.string(),
    opponentPlayer: rules.string(),
    packetName: rules.string(),
    teamName: rules.string()
  });

  const set = await getPacketSet(packetName);
  const sides = set && await getMatchSides({ opponentName, opponentPlayer, setId: set._id, teamName, viewerId: userId });
  if (!sides) {
    return res.status(404).send(opponentPlayer ? 'No player has that username.' : 'No team has that name.');
  }
  if (String(sides[0].members) === String(sides[1].members)) {
    return res.status(400).send('Choose two different sides.');
  }

  const match = await getMatch({
    division: division || await getDivisionChoice(packetName, userId),
    // Comparing with a player also works for buzzes left out of rankings, such as an admin's
    includeInactive: Boolean(opponentPlayer),
    packetName,
    teams: sides
  });
  if (!match) {
    return res.status(404).send('Both sides need someone who has finished this division of the packet.');
  }

  res.json(match);
});

export default router;
