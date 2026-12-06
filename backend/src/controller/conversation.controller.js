import { generateTitle } from '../services/ai/ai-title.service.js';
import { createConversation, findConversationByIdAndUser,findConversationsByUser } from '../DAO/conversation.dao.js';
import { AppError } from '../utils/AppError.js';
import {
  findMessagesByConversation,
  createMessage,
} from '../DAO/message.dao.js';
import model from '../services/ai/main.service.js';
import { HumanMessage, AIMessage ,SystemMessage} from 'langchain';
import { sendSuccess } from '../utils/apiResponse.js';
import {MCPAdapter} from '@langchain/mcp-adapters';
import { createAgent } from 'langchain';
import { env } from '../config/env.js';

const adapter = new MCPAdapter({
  servers: {
    tavily: {
      url:env.TAVILY_URL
    }
  }
});

const tools = await adapter.listTools();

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

  const agent = createAgent({
    model,
    tools
  })

  const stream = await agent.stream({
    messages:[
      new SystemMessage(`
          -Your name is MultiModel AI
        `),
        ...messages
    ]
  },{
    streamMode:"messages"
  }
);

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

  for await (const [chunk] of stream) {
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

export async function getAllConversations(req, res, next) {
  const user = req.user;
  const conversations = await findConversationsByUser(user.id);

  return sendSuccess(
    res,
    200,
    'Conversation fetched successfully',
    { conversations }
  );
}

export async function getMessagesByConversation(req,res,next){
    const {conversationId} = req.params;
    const user = req.user;
    const conversation = await findConversationByIdAndUser(conversationId,user.id)

    if(!conversation){
        return next(new AppError(404,'Conversation not found'))
    }

    const messages = await findMessagesByConversation(conversation.id)

    return sendSuccess(res,200,'Messages fetched successfully',{messages})
}