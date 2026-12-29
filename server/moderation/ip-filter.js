import addIpBan from '../../database/account-info/ip-bans/add-ip-ban.js';
import getBannedIps from '../../database/account-info/ip-bans/get-banned-ips.js';
import removeIpBan from '../../database/account-info/ip-bans/remove-ip-ban.js';

// cached, so that requests aren't checked against the database
const ips = new Set(await getBannedIps('ipv4').catch(() => []));

export const clientIp = (req, _res) => {
  // Heroku appends the real address last; this also serves websocket requests, which lack req.ip
  const forwardedFor = req.headers['x-forwarded-for'];
  return forwardedFor ? forwardedFor.split(',').at(-1).trim() : req.socket.remoteAddress;
};

export function isBannedIp (ip) {
  return ips.has(ip);
}

export function listBannedIps () {
  return [...ips].sort();
}

export async function banIp (ip) {
  await addIpBan({ ipv4: ip });
  ips.add(ip);
}

export async function unbanIp (ip) {
  await removeIpBan({ ipv4: ip });
  ips.delete(ip);
}

export const ipFilterMiddleware = (req, res, next) => {
  const ip = clientIp(req);
  if (isBannedIp(ip)) {
    const message = 'Your IP address has been blocked. If you believe this is an error, contact a developer.';
    return res.status(403).send(message).end();
  }
  next();
};
