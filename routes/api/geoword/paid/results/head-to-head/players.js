import getPlayersAsTeams from '../../../../../../database/geoword/get-players-as-teams.js';
import getMatch from '../../../../../../database/geoword/paid/results/get-match.js';
import validate, { rules } from '../../../../../validators/schema.js';

import { Router } from 'express';

const router = Router();

router.get('/', async (req, res) => {
  const { userId } = res.locals;
  const { division, opponentUsername, packetName } = validate(req.query, {
    division: rules.string(),
    opponentUsername: rules.string(),
    packetName: rules.string()
  });

  const teams = await getPlayersAsTeams({ opponentUsername, viewerId: userId });
  if (!teams) {
    return res.status(404).send('No player has that username.');
  }
  if (teams[1].members[0].equals(userId)) {
    return res.status(400).send('Choose a player other than yourself.');
  }

  // Includes buzzes left out of rankings, such as an admin's
  const match = await getMatch({ division, includeInactive: true, packetName, teams });
  if (!match) {
    return res.status(404).send('You both need to have finished this division of the packet.');
  }

  res.json(match);
});

export default router;
