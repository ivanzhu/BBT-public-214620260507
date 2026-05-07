import crypto from 'node:crypto';
import { CarpoolOrder, Message, ReservationOrder, Snapshot, User } from './types';

export interface Store {
  users: User[];
  sessions: Map<string, string>;
  reservations: ReservationOrder[];
  carpoolOrders: CarpoolOrder[];
  messages: Message[];
  snapshots: Snapshot[];
  idempotencyResults: Map<string, { createdAt: string; payload: unknown }>;
}

function hashPassword(password: string, salt = crypto.randomBytes(16).toString('hex')): string {
  const hash = crypto.pbkdf2Sync(password, salt, 120_000, 32, 'sha256').toString('hex');
  return `${salt}$${hash}`;
}

function seededUser(username: string, role: User['role'], creditScore: number, tags: Partial<User> = {}): User {
  return {
    id: crypto.randomUUID(),
    username,
    passwordHash: hashPassword('password123'),
    role,
    creditScore,
    classTag: tags.classTag,
    courseTag: tags.courseTag,
    timeSlotTag: tags.timeSlotTag,
  };
}

export function createStore(): Store {
  return {
    users: [
      seededUser('student1', 'student', 88, { classTag: 'cs-1', courseTag: 'math', timeSlotTag: 'morning' }),
      seededUser('teacher1', 'teacher', 95, { classTag: 'staff', courseTag: 'physics', timeSlotTag: 'afternoon' }),
      seededUser('driver1', 'driver', 92, { classTag: 'transport', courseTag: 'shuttle', timeSlotTag: 'evening' }),
      seededUser('admin1', 'admin', 100, { classTag: 'ops', courseTag: 'governance', timeSlotTag: 'all-day' }),
    ],
    sessions: new Map(),
    reservations: [],
    carpoolOrders: [],
    messages: [],
    snapshots: [],
    idempotencyResults: new Map(),
  };
}

export { hashPassword };
