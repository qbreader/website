import addIpBan from '../../database/account-info/ip-bans/add-ip-ban.js';
import getIpBans from '../../database/account-info/ip-bans/get-ip-bans.js';
import removeIpBan from '../../database/account-info/ip-bans/remove-ip-ban.js';

// cached, so that requests aren't checked against the database
const bans = await getIpBans('ipv4').catch(() => []);
const reasonsByIp = new Map(bans.map(({ ip, reason }) => [ip, reason]));

export const clientIp = (req, _res) => {
  // Heroku appends the real address last; this also serves websocket requests, which lack req.ip
  const forwardedFor = req.headers['x-forwarded-for'];
  return forwardedFor ? forwardedFor.split(',').at(-1).trim() : req.socket.remoteAddress;
};

export function isBannedIp (ip) {
  return reasonsByIp.has(ip);
}

export function listIpBans () {
  const ips = [...reasonsByIp.keys()].sort();
  return ips.map(ip => ({ ip, reason: reasonsByIp.get(ip) }));
}

export async function banIp ({ ip, reason }) {
  await addIpBan({ ipv4: ip, reason });
  reasonsByIp.set(ip, reason);
}

export async function unbanIp (ip) {
  await removeIpBan({ ipv4: ip });
  reasonsByIp.delete(ip);
}

export const ipFilterMiddleware = (req, res, next) => {
  const ip = clientIp(req);
  if (isBannedIp(ip)) {
    const message = 'Your IP address has been blocked. If you believe this is an error, contact a developer.';
    return res.status(403).send(message).end();
  }
  next();
};
