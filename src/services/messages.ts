import crypto from 'node:crypto';
import { Store } from '../domain/store';
import { Message } from '../domain/types';

export interface MessageInput {
  recipientId: string;
  title: string;
  body: string;
}

export function sendMessage(store: Store, input: MessageInput): Message {
  const createdAt = new Date().toISOString();
  const message: Message = {
    id: crypto.randomUUID(),
    recipientId: input.recipientId,
    title: input.title,
    body: input.body,
    status: 'sent',
    createdAt,
  };
  store.messages.push(message);
  return message;
}

export function recallMessage(store: Store, messageId: string): Message {
  const message = store.messages.find((item) => item.id === messageId);
  if (!message) {
    throw new Error('MESSAGE_NOT_FOUND');
  }
  const age = Date.now() - new Date(message.createdAt).getTime();
  if (age > 5 * 60 * 1000) {
    throw new Error('RECALL_WINDOW_EXPIRED');
  }
  message.status = 'recalled';
  message.recalledAt = new Date().toISOString();
  return message;
}
