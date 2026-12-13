import { apiFetch } from "./api";

async function request(path, options = {}) {
  const response = await apiFetch(`/chats${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || result.success === false) {
    throw new Error(result.message || `Chat request failed (${response.status})`);
  }
  return result;
}

function mapChatSummary(chat) {
  return {
    id: chat._id,
    title: chat.title,
    updatedAt: chat.updatedAt,
  };
}

export async function getChatHistory() {
  const result = await request('');
  return result.chats.map(mapChatSummary);
}

export async function createChat() {
  const result = await request('', { method: 'POST', body: JSON.stringify({}) });
  return mapChatSummary(result.chat);
}

export async function getChat(chatId) {
  const result = await request(`/${chatId}`);
  return {
    ...mapChatSummary(result.chat),
    messages: result.chat.messages.map((message) => ({
      role: message.role === 'assistant' ? 'ai' : 'user',
      text: message.content,
    })),
  };
}

export async function saveChatMessages(chatId, messages) {
  const result = await request(`/${chatId}/messages`, {
    method: 'POST',
    body: JSON.stringify({
      messages: messages.map((message) => ({
        role: message.role === 'ai' ? 'assistant' : message.role,
        content: message.text,
      })),
    }),
  });
  return mapChatSummary(result.chat);
}


export async function deleteChat(chatId) {
  await request(`/${chatId}`, { method: 'DELETE' });
}