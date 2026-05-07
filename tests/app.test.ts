import assert from 'node:assert/strict';
import test from 'node:test';
import { createApp } from '../src/app';
import { createStore } from '../src/domain/store';
import { createReservation } from '../src/services/reservations';
import { matchCarpoolCandidates, submitCarpoolOrder } from '../src/services/carpool';
import { login } from '../src/services/auth';

test('login accepts the seeded student password', () => {
  const store = createStore();
  const result = login(store, 'student1', 'password123');
  assert.ok(result);
  assert.equal(result?.user.username, 'student1');
});

test('reservation creation is idempotent by request id', () => {
  const store = createStore();
  const user = store.users[0];
  const first = createReservation(store, {
    requestId: 'req-1',
    userId: user.id,
    resourceId: 'lab-101',
    startTime: '2026-05-07T08:00:00.000Z',
    endTime: '2026-05-07T09:00:00.000Z',
  });
  const second = createReservation(store, {
    requestId: 'req-1',
    userId: user.id,
    resourceId: 'lab-101',
    startTime: '2026-05-07T08:00:00.000Z',
    endTime: '2026-05-07T09:00:00.000Z',
  });
  assert.equal(first.id, second.id);
  assert.equal(store.reservations.length, 1);
});

test('carpool matching returns an explainable reason', () => {
  const store = createStore();
  submitCarpoolOrder(store, {
    requestId: 'car-1',
    userId: store.users[2].id,
    routeTag: 'north-campus',
    departureAt: '2026-05-07T09:00:00.000Z',
    seatNeed: 2,
    preferredTags: ['quiet'],
  });
  const result = matchCarpoolCandidates(store, {
    requestId: 'car-2',
    userId: store.users[0].id,
    routeTag: 'north-campus',
    departureAt: '2026-05-07T09:10:00.000Z',
    preferredTags: ['quiet'],
    timeWindowMinutes: 15,
  });
  assert.equal(result.matches.length, 1);
  assert.match(result.matches[0].reason, /time window/);
  assert.match(result.reasonField, /matched 1 candidate/);
});

test('health endpoint responds', async () => {
  const app = createApp();
  const server = app.listen(0);
  try {
    const address = server.address();
    if (!address || typeof address === 'string') {
      throw new Error('no address');
    }
    const response = await fetch(`http://127.0.0.1:${address.port}/health`);
    assert.equal(response.status, 200);
    const body = (await response.json()) as { ok: boolean };
    assert.equal(body.ok, true);
  } finally {
    server.close();
  }
});
