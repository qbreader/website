import getMatch from '../../../../../../database/geoword/paid/results/get-match.js';
import loadPlayerMatchup from '../../../load-player-matchup.js';
import validate, { rules } from '../../../../../validators/schema.js';

import { Router } from 'express';

const router = Router();

router.use(loadPlayerMatchup);

router.get('/', async (req, res) => {
  const { teams } = res.locals;
  const { division, packetName } = validate(req.query, {
    division: rules.string(),
    packetName: rules.string()
  });

  // Includes buzzes left out of rankings, such as an admin's
  const match = await getMatch({ division, includeInactive: true, packetName, teams });
  if (!match) {
    return res.status(404).send('You both need to have finished this division of the packet.');
  }

  res.json(match);
});

export default router;
