import getPacketSet from '../../../../../../database/geoword/get-packet-set.js';
import getMatch from '../../../../../../database/geoword/paid/results/get-match.js';
import loadTeamMatchup from '../../../load-team-matchup.js';
import validate, { rules } from '../../../../../validators/schema.js';

import { Router } from 'express';

const router = Router();

async function loadPacketSetId (req, res, next) {
  const { packetName } = validate(req.query, { packetName: rules.string() });
  const set = await getPacketSet(packetName);
  if (!set) {
    return res.status(404).send('That packet does not exist.');
  }

  res.locals.setId = set._id;
  next();
}

router.use(loadPacketSetId);
router.use(loadTeamMatchup);

router.get('/', async (req, res) => {
  const { teams } = res.locals;
  const { division, packetName } = validate(req.query, {
    division: rules.string(),
    packetName: rules.string()
  });

  const match = await getMatch({ packetName, division, teams });
  if (!match) {
    return res.status(404).send('These teams have not played a match yet.');
  }

  res.json(match);
});

export default router;
