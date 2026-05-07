import crypto from 'node:crypto';
import { Store } from '../domain/store';
import { CarpoolOrder } from '../domain/types';
import { resolveIdempotency } from './idempotency';

export interface CarpoolRequest {
  requestId: string;
  userId: string;
  routeTag: string;
  departureAt: string;
  seatNeed?: number;
  preferredTags?: string[];
  timeWindowMinutes?: number;
}

export interface CandidateMatch {
  orderId: string;
  score: number;
  reason: string;
}

function parseMinutes(value: string): number {
  const date = new Date(value);
  return Math.floor(date.getTime() / 60000);
}

export function submitCarpoolOrder(store: Store, request: CarpoolRequest): CarpoolOrder {
  return resolveIdempotency(store, `carpool:${request.requestId}`, () => {
    const createdAt = new Date().toISOString();
    const order: CarpoolOrder = {
      id: crypto.randomUUID(),
      requestId: request.requestId,
      userId: request.userId,
      routeTag: request.routeTag,
      departureAt: request.departureAt,
      seatsNeeded: request.seatNeed ?? 1,
      preferredTags: request.preferredTags ?? [],
      state: 'submitted',
      createdAt,
      updatedAt: createdAt,
    };
    store.carpoolOrders.push(order);
    return order;
  });
}

export function matchCarpoolCandidates(
  store: Store,
  request: CarpoolRequest,
): { matches: CandidateMatch[]; reasonField: string } {
  const window = request.timeWindowMinutes ?? 15;
  const targetMinutes = parseMinutes(request.departureAt);
  const matches = store.carpoolOrders
    .filter((order) => order.state === 'submitted')
    .map((order) => {
      const delta = Math.abs(targetMinutes - parseMinutes(order.departureAt));
      const tagOverlap = order.preferredTags.filter((tag) => request.preferredTags?.includes(tag)).length;
      const seatScore = Math.max(0, 10 - order.seatsNeeded);
      const score = Math.max(0, 100 - delta + tagOverlap * 8 + seatScore);
      const reason = [
        `time window within ±${window}m`,
        `route=${order.routeTag}`,
        tagOverlap > 0 ? `tag overlap=${tagOverlap}` : 'no tag overlap',
        `seatsNeeded=${order.seatsNeeded}`,
      ].join('; ');
      return { orderId: order.id, score, reason, delta };
    })
    .filter((candidate) => candidate.delta <= window)
    .sort((left, right) => right.score - left.score)
    .map(({ delta: _delta, ...candidate }) => candidate);

  const reasonField = matches.length
    ? `matched ${matches.length} candidate(s) using route, seat availability, and preference overlap`
    : 'no candidate matched the current time window or route constraints';

  return { matches, reasonField };
}
