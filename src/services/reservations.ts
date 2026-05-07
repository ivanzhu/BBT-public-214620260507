import crypto from 'node:crypto';
import { Store } from '../domain/store';
import { ReservationOrder } from '../domain/types';
import { resolveIdempotency } from './idempotency';

export interface ReservationInput {
  requestId: string;
  userId: string;
  resourceId: string;
  startTime: string;
  endTime: string;
  approvalNote?: string;
}

function nowIso() {
  return new Date().toISOString();
}

function ensureUserEligibility(store: Store, userId: string): void {
  const user = store.users.find((candidate) => candidate.id === userId);
  if (!user) {
    throw new Error('USER_NOT_FOUND');
  }
  if (user.creditScore < 60) {
    throw new Error('CREDIT_BLOCKED');
  }
}

export function createReservation(store: Store, input: ReservationInput): ReservationOrder {
  return resolveIdempotency(store, `reservation:${input.requestId}`, () => {
    ensureUserEligibility(store, input.userId);
    const createdAt = nowIso();
    const order: ReservationOrder = {
      id: crypto.randomUUID(),
      requestId: input.requestId,
      userId: input.userId,
      resourceId: input.resourceId,
      state: 'submitted',
      approvalNote: input.approvalNote,
      startTime: input.startTime,
      endTime: input.endTime,
      createdAt,
      updatedAt: createdAt,
    };
    store.reservations.push(order);
    return order;
  });
}

export function approveReservation(store: Store, reservationId: string, approvalNote: string): ReservationOrder {
  const reservation = store.reservations.find((item) => item.id === reservationId);
  if (!reservation) {
    throw new Error('RESERVATION_NOT_FOUND');
  }
  if (reservation.state !== 'submitted') {
    throw new Error('INVALID_STATE');
  }
  reservation.state = 'approved';
  reservation.approvalNote = approvalNote;
  reservation.updatedAt = nowIso();
  return reservation;
}

export function transitionReservation(store: Store, reservationId: string, nextState: ReservationOrder['state']): ReservationOrder {
  const reservation = store.reservations.find((item) => item.id === reservationId);
  if (!reservation) {
    throw new Error('RESERVATION_NOT_FOUND');
  }
  const allowed: Record<ReservationOrder['state'], ReservationOrder['state'][]> = {
    submitted: ['approved', 'cancelled'],
    approved: ['released', 'cancelled'],
    released: ['occupied', 'cancelled'],
    occupied: ['returned', 'cancelled'],
    returned: [],
    cancelled: [],
  };
  if (!allowed[reservation.state].includes(nextState)) {
    throw new Error('INVALID_STATE_TRANSITION');
  }
  reservation.state = nextState;
  reservation.updatedAt = nowIso();
  return reservation;
}
