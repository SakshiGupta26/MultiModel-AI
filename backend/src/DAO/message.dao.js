import { MessageModel } from '../models/message.model.js';

export async function createMessage(input) {
  return MessageModel.create(input);
}

export async function findMessagesByConversation(conversationId) {
  return MessageModel.find({ conversation: conversationId });
}