import queryRedirect from '../server/query-redirect.js';

import { Router } from 'express';
const router = Router();

/**
 * Redirects:
 */
router.get('/admin/geoword', queryRedirect('/play/geoword/admin/'));
router.get('/admin/geoword/:param', (req, res) => queryRedirect('/play/geoword/admin/' + req.params.param)(req, res));
router.get('/bonuses', (_req, res) => res.redirect('/play/bonuses/'));
router.get('/multiplayer', (_req, res) => res.redirect('/play/mp'));
router.get('/multiplayer/:param', (req, res) => queryRedirect('/play/mp/' + req.params.param)(req, res));
router.get('/play/geoword/results/packet', queryRedirect('/play/geoword/packet/'));
router.get('/play/bonuses/solo', (_req, res) => res.redirect('/play/bonuses/'));
router.get('/play/tossups/mp/', (req, res) => res.redirect('/play/mp/'));
router.get('/play/tossups/mp/:param', (req, res) => queryRedirect('/play/mp/' + req.params.param)(req, res));
router.get('/play/tossups/solo', (_req, res) => res.redirect('/play/tossups/'));
router.get('/singleplayer', (_req, res) => res.redirect('/play/'));
router.get('/singleplayer/bonuses', (_req, res) => res.redirect('/play/bonuses/'));
router.get('/singleplayer/tossups', (_req, res) => res.redirect('/play/tossups/'));
router.get('/tossups/', (_req, res) => res.redirect('/play/tossups/'));

router.get('/database', queryRedirect('/db/'));
router.get('/frequency-list', queryRedirect('/db/frequency-list/'));
router.get('/frequency-list/subcategory', queryRedirect('/db/frequency-list/subcategory'));
router.get('/tools/db-explorer/:param', (req, res) => queryRedirect('/db/explorer/' + req.params.param)(req, res));

router.get('/db/explorer/', (_req, res) => res.redirect('/db/set-list'));
router.get('/db/explorer/:param', (req, res) => queryRedirect('/db/' + req.params.param + '/')(req, res));

router.get('/user/my-profile', (_req, res) => res.redirect('/user/'));

export default router;
