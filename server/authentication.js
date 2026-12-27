import banList from './moderation/banned-usernames.js';
import hasValidCharacters from './moderation/has-valid-characters.js';
import { sendEmail } from './email.js';

import { USERNAME_MAX_LENGTH } from '../shared/constants.js';
import getUserField from '../database/account-info/get-user-field.js';
import getUserId from '../database/account-info/get-user-id.js';
import updateUser from '../database/account-info/update-user.js';
import verifyEmail from '../database/account-info/verify-email.js';

import bcrypt from 'bcryptjs';
import { createHash } from 'crypto';
import jsonwebtoken from 'jsonwebtoken';
import { ObjectId } from 'mongodb';
const { sign, verify } = jsonwebtoken;

const BCRYPT_ROUNDS = 12;

const baseURL = process.env.BASE_URL ?? (process.env.NODE_ENV === 'production' ? 'https://www.qbreader.org' : 'http://localhost:3000');

const salt = process.env.SALT ? process.env.SALT : 'salt';
const secret = process.env.SECRET ? process.env.SECRET : 'secret';

/**
 * Stores the timestamp of the most recent email sent to a user.
 * The timestamp is used to verify that the user clicked the link within 15 minutes.
 * The timestamp is the number of milliseconds since January 1, 1970.
 * @type {{String: Number}}
 */
const activeVerifyEmailTokens = {};
const activeResetPasswordTokens = {};

/**
 * Check whether or not the given password is valid for the user.
 * @param {ObjectId} userId
 * @param {String} password - plaintext password to check.
 * @returns {Promise<Boolean>}
 */
export async function checkPassword (userId, password) {
  const stored = await getUserField(userId, 'password');
  if (!stored) { return false; }

  // bcrypt hashes always start with `$2`; legacy base64 hashes never do.
  if (stored.startsWith('$2')) {
    return await bcrypt.compare(password, stored);
  }

  // Legacy triple-SHA256 hash: verify, then transparently upgrade to bcrypt.
  if (stored === legacyHashPassword(password)) {
    await updatePassword(userId, password);
    return true;
  }

  return false;
}

/**
 * @param {String} token
 * @returns {ObjectId | null} the id of the user the token was issued to, or null if the token is invalid.
 */
export function checkToken (token, checkEmailVerification = false) {
  try {
    const { userId, verifiedEmail } = verify(token, secret);
    if (!userId || (checkEmailVerification && !verifiedEmail)) { return null; }
    return new ObjectId(userId);
  } catch {
    return null;
  }
}

/**
 * Creates a new token for the given user.
 * This token may be used for authentication purposes.
 * @param {ObjectId} userId
 * @returns A JWT token.
 */
export function generateToken (userId, verifiedEmail = false) {
  return sign({ userId: String(userId), verifiedEmail }, secret, { expiresIn: '7d' });
}

/**
 * Signing with the current password hash makes a reset token stop working once the password changes.
 */
async function getResetTokenKey (userId) {
  return secret + await getUserField(userId, 'password');
}

/**
 * @param {ObjectId} userId
 * @returns {Promise<String>} A token that allows resetting the user's password for 15 minutes.
 */
export async function generateResetToken (userId) {
  return sign({ userId: String(userId) }, await getResetTokenKey(userId), { expiresIn: '15m' });
}

/**
 * @param {String} token
 * @returns {Promise<ObjectId | null>} the id of the user whose password may be reset, or null if the token is invalid.
 */
export async function checkResetToken (token) {
  try {
    const userId = new ObjectId(jsonwebtoken.decode(token).userId);
    verify(token, await getResetTokenKey(userId));
    return userId;
  } catch {
    return null;
  }
}

/**
 * Hashes a plaintext password using bcrypt (with a per-hash salt).
 * @param {String} password
 * @returns {Promise<String>} A bcrypt hash (60 chars, starts with `$2`).
 */
export async function saltAndHashPassword (password) {
  return await bcrypt.hash(password, BCRYPT_ROUNDS);
}

/**
 * Legacy triple-SHA256 hash with a single global salt. Retained only to verify
 * pre-migration passwords so they can be transparently upgraded to bcrypt.
 * @param {String} password
 * @returns {String} Base64 encoded hashed password.
 */
function legacyHashPassword (password) {
  password = salt + password + salt;
  const hash = createHash('sha256').update(password).digest('base64');
  const hash2 = createHash('sha256').update(hash).digest('base64');
  const hash3 = createHash('sha256').update(hash2).digest('base64');
  return hash3;
}

export async function sendResetPasswordEmail (username) {
  const userId = await getUserId(username);
  const email = await getUserField(userId, 'email');
  if (!userId || !email) {
    return false;
  }

  const timestamp = Date.now();
  const token = sign({ user_id: userId, timestamp }, secret);
  const url = `${baseURL}/auth/verify-reset-password?user_id=${userId}&token=${token}`;

  const info = await sendEmail({
    to: email,
    subject: 'QBReader: Reset your password',
    text: `Click this link to reset your password: ${url} This link will expire in 15 minutes. Only the most recent link will work. If you did not request this email, please ignore it. Do not reply to this email; this inbox is unmonitored.`,
    html: `<p>Click this link to reset your password: <a href="${url}">${url}</a></p> <p>This link will expire in 15 minutes. Only the most recent link will work. If you did not request this email, please ignore it.</p> <i>Do not reply to this email; this inbox is unmonitored.</i>`
  });

  if (!info) {
    return false;
  }

  // console.log(`Email sent: ${info.response}`);
  activeResetPasswordTokens[userId] = timestamp;
  return true;
}

export async function sendVerificationEmail (userId) {
  const email = await getUserField(userId, 'email');
  if (!email) {
    return false;
  }

  const timestamp = Date.now();
  const token = sign({ user_id: userId, timestamp }, secret);
  const url = `${baseURL}/auth/verify-email?user_id=${userId}&token=${token}`;

  const info = await sendEmail({
    to: email,
    subject: 'QBReader: Verify your email address',
    text: `Click this link to verify your email address: ${url} This link will expire in 15 minutes. Only the most recent link will work. If you did not request this email, please ignore it. Do not reply to this email; this inbox is unmonitored.`,
    html: `<p>Click this link to verify your email address: <a href="${url}">${url}</a></p> <p>This link will expire in 15 minutes. Only the most recent link will work. If you did not request this email, please ignore it.</p> <i>Do not reply to this email; this inbox is unmonitored.</i>`
  });

  if (!info) {
    return false;
  }

  // console.log(`Email sent: ${info.response}`);
  activeVerifyEmailTokens[userId] = timestamp;
  return true;
}

export async function updatePassword (userId, newPassword) {
  return await updateUser(userId, { password: await saltAndHashPassword(newPassword) });
}

/**
 *
 * @param {string} email
 * @returns {boolean} True if the email is valid, and false otherwise.
 */
export function validateEmail (email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/**
 * A valid username is 1 to USERNAME_MAX_LENGTH (32) characters long, contains only A-Z, a-z, 0-9, - and _, and is not banned.
 * @param {string} username
 * @returns {boolean} True if the username is valid, and false otherwise.
 */
export function validateUsername (username) {
  if (!username || typeof username !== 'string') {
    return false;
  }

  if (banList.includes(username.toLowerCase())) {
    return false;
  }

  if (username.length < 1 || username.length > USERNAME_MAX_LENGTH) {
    return false;
  }

  return hasValidCharacters(username);
}

export function verifyEmailLink (userId, token) {
  const expirationTime = 1000 * 60 * 15; // 15 minutes
  return verify(token, secret, (err, decoded) => {
    if (err) {
      return false;
    }

    const timestamp = parseInt(decoded.timestamp);
    if (isNaN(timestamp)) {
      return false;
    }

    if (decoded.user_id !== userId) {
      return false;
    }

    if (activeVerifyEmailTokens[userId] !== timestamp) {
      return false;
    }

    delete activeVerifyEmailTokens[userId];

    if (Date.now() - timestamp > expirationTime) {
      return false;
    }

    try { userId = new ObjectId(userId); } catch (e) { return false; }

    verifyEmail(userId);
    return true;
  });
}

export function verifyResetPasswordLink (userId, token) {
  const expirationTime = 1000 * 60 * 15; // 15 minutes
  return verify(token, secret, (err, decoded) => {
    if (err) {
      return false;
    }

    const timestamp = parseInt(decoded.timestamp);
    if (isNaN(timestamp)) {
      return false;
    }

    if (decoded.user_id !== userId) {
      return false;
    }

    if (activeResetPasswordTokens[userId] !== timestamp) {
      return false;
    }

    delete activeResetPasswordTokens[userId];

    if (Date.now() - timestamp > expirationTime) {
      return false;
    }

    return true;
  });
}
