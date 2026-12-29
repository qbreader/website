import 'dotenv/config';

import indexRouter from './routes/index.js';
import loadUserId from './routes/load-user-id.js';
import webhookRouter from './routes/api/webhook.js';
import { ipFilterMiddleware } from './server/moderation/ip-filter.js';
import { COOKIE_MAX_AGE } from './server/constants.js';
import hostnameRedirection from './server/hostname-redirection.js';
import httpsEnforcement from './server/https-enforcement.js';
import parseQuery from './server/parse-query.js';

import compression from 'compression';
import cookieSession from 'cookie-session';
import express from 'express';
import morgan from 'morgan';

const app = express();
if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
}

app.use((req, res, next) => {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'SAMEORIGIN',
    'Referrer-Policy': 'strict-origin-when-cross-origin'
  });
  next();
});

app.use(compression());

// https://stackoverflow.com/questions/10348906/how-to-know-if-a-request-is-http-or-https-in-node-js
// only Heroku's router: earlier X-Forwarded-For entries come from the client and can be faked
app.set('trust proxy', 1);
app.use(hostnameRedirection);
app.use(httpsEnforcement);

// See https://masteringjs.io/tutorials/express/query-parameters for why we don't parse nested objects
app.set('query parser', parseQuery);

app.use('/api/webhook', express.raw({ type: '*/*' }), webhookRouter);
app.use('/api/admin/question-management/upload-set', express.json({ limit: '10mb' }));
app.use(express.json({ limit: '100kb' }));
app.use((req, _res, next) => {
  req.body = req.body ?? {};
  next();
});

app.use(cookieSession({
  name: 'session',
  keys: [process.env.SECRET_KEY_1 ?? 'secretKey1', process.env.SECRET_KEY_2 ?? 'secretKey2'],
  maxAge: COOKIE_MAX_AGE,
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production'
}));

app.use(loadUserId);
app.use(ipFilterMiddleware);
app.use(indexRouter);

export default app;
