import { randomUUID } from 'node:crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AppError } from './AppError.js';

const issuer = 'multimodel';

export function issueTokens(user) {
  const payload = { id: String(user.id), email: user.email };
  return {
    accessToken: jwt.sign(payload, env.accessTokenSecret, {
      algorithm: 'HS256', expiresIn: '15m', issuer, audience: 'multimodel:access', jwtid: randomUUID(),
    }),
    refreshToken: jwt.sign(payload, env.refreshTokenSecret, {
      algorithm: 'HS256', expiresIn: '7d', issuer, audience: 'multimodel:refresh', jwtid: randomUUID(),
    }),
  };
}

function verify(token, secret, audience) {
  const payload = jwt.verify(token, secret, { algorithms: ['HS256'], issuer, audience });
  if (typeof payload !== 'object' || !/^[a-f\d]{24}$/i.test(payload.id)
    || typeof payload.email !== 'string') {
    throw new AppError(401, 'Invalid or expired token');
  }
  return payload;
}

export function verifyAccessToken(token) {
  return verify(token, env.accessTokenSecret, 'multimodel:access');
}

export function verifyRefreshToken(token) {
  return verify(token, env.refreshTokenSecret, 'multimodel:refresh');
}