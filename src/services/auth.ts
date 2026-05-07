import crypto from 'node:crypto';
import { Store } from '../domain/store';
import { User } from '../domain/types';

export function verifyPassword(password: string, passwordHash: string): boolean {
  const [salt, expected] = passwordHash.split('$');
  if (!salt || !expected) {
    return false;
  }
  const actual = crypto.pbkdf2Sync(password, salt, 120_000, 32, 'sha256').toString('hex');
  return crypto.timingSafeEqual(Buffer.from(expected, 'hex'), Buffer.from(actual, 'hex'));
}

export function login(store: Store, username: string, password: string): { user: Omit<User, 'passwordHash'>; sessionToken: string } | null {
  const user = store.users.find((candidate) => candidate.username === username);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    return null;
  }

  const sessionToken = crypto.randomUUID();
  store.sessions.set(sessionToken, user.id);

  const { passwordHash: _passwordHash, ...safeUser } = user;
  return { user: safeUser, sessionToken };
}
