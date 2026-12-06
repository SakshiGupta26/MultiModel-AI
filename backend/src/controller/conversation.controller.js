import { generateTitle } from '../services/ai/ai-title.service.js';
import { createConversation, findConversationByIdAndUser } from '../DAO/conversation.dao.js';
import { AppError } from '../utils/AppError.js';
import {
  findMessagesByConversation,
  createMessage,
} from '../DAO/message.dao.js';
import model from '../services/ai/main.service.js';
import { HumanMessage, AIMessage } from 'langchain';


export async function handleMessage(req, res, next) {
  const { content, conversation: conversationId } = req.body;
  const user = req.user;

  let conversation;

  if (!conversationId) {
    const { title } = await generateTitle(content);
    conversation = await createConversation({ user: user.id, title });
  } else {
    conversation = await findConversationByIdAndUser(
      conversationId,
      user.id
    );

    if (!conversation) {
      return next(new AppError(404, "Conversation not found"));
    }
  }

  const messages = (await findMessagesByConversation(conversation._id))
    .map((msg) => {
      if (msg.role === "user") {
        return new HumanMessage(msg.content);
      }

      if (msg.role === "assistant") {
        return new AIMessage(msg.content);
      }

      return null;
    })
    .filter(Boolean);

  messages.push(new HumanMessage(content));

  await createMessage({
    role: "user",
    content,
    conversation: conversation._id,
  });

  const stream = await model.stream(messages);

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  res.write(
    `data: ${JSON.stringify({
      conversationId: conversation._id,
      title: conversation.title,
    })}\n\n`
  );

  let aiChunk = null;

  for await (const chunk of stream) {
    aiChunk = aiChunk === null ? chunk : aiChunk.concat(chunk);

    res.write(`data: ${JSON.stringify({ chunk: chunk.content })}\n\n`);
  }

  await createMessage({
    role: "assistant",
    content: aiChunk?.content ?? "",
    conversation: conversation._id,
  });

  res.end();
}