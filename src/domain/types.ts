export type Role = 'student' | 'teacher' | 'driver' | 'admin';

export type ReservationState =
  | 'submitted'
  | 'approved'
  | 'released'
  | 'occupied'
  | 'returned'
  | 'cancelled';

export type CarpoolOrderState = 'submitted' | 'matched' | 'split' | 'merged' | 'cancelled';

export interface User {
  id: string;
  username: string;
  passwordHash: string;
  role: Role;
  creditScore: number;
  classTag?: string;
  courseTag?: string;
  timeSlotTag?: string;
}

export interface ReservationOrder {
  id: string;
  requestId: string;
  userId: string;
  resourceId: string;
  state: ReservationState;
  approvalNote?: string;
  startTime: string;
  endTime: string;
  createdAt: string;
  updatedAt: string;
}

export interface CarpoolOrder {
  id: string;
  requestId: string;
  userId: string;
  routeTag: string;
  departureAt: string;
  seatsNeeded: number;
  preferredTags: string[];
  state: CarpoolOrderState;
  createdAt: string;
  updatedAt: string;
}

export interface Message {
  id: string;
  recipientId: string;
  title: string;
  body: string;
  status: 'sent' | 'recalled';
  createdAt: string;
  recalledAt?: string;
}

export interface Snapshot {
  id: string;
  createdAt: string;
  label: string;
  counts: {
    users: number;
    reservations: number;
    carpools: number;
    messages: number;
  };
}
