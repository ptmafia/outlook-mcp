/**
 * Send a message to a chat (1:1 or group)
 */
const { callGraphAPI } = require('../utils/graph-api');
const { ensureAuthenticated } = require('../auth');

async function handleSendChatMessage(args) {
  const { chatId, body, isHtml } = args || {};
  if (!chatId || !body) {
    return { content: [{ type: 'text', text: 'chatId and body are required.' }] };
  }

  try {
    const accessToken = await ensureAuthenticated();
    const contentType = isHtml === true ? 'html' :
                        isHtml === false ? 'text' :
                        (body.includes('<') && body.includes('>')) ? 'html' : 'text';

    const payload = { body: { contentType, content: body } };
    const res = await callGraphAPI(accessToken, 'POST', `chats/${chatId}/messages`, payload);

    return {
      content: [{
        type: 'text',
        text: `Chat message sent.\nid: ${res.id}\nlength: ${body.length} chars`
      }]
    };
  } catch (error) {
    if (error.message === 'Authentication required') {
      return { content: [{ type: 'text', text: "Authentication required. Use 'authenticate' first." }] };
    }
    return { content: [{ type: 'text', text: `Error sending chat message: ${error.message}` }] };
  }
}

module.exports = handleSendChatMessage;
