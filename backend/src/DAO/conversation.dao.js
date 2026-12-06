import { ConversationModel } from '../models/conversation.model.js';

export async function createConversation(input) {
  return ConversationModel.create(input);
}

export async function findConversationByIdAndUser(id, userId) {
  return ConversationModel.findOne({ _id: id, user: userId });
}

export async function findConversationsByUser(userId) {
  return ConversationModel.find({ user: userId });
}

export async function findConversationsByUser(userId){
  return ConversationModel.find({user:userId})
}