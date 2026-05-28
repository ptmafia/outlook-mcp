/**
 * List recent messages in a chat
 */
const { callGraphAPI } = require('../utils/graph-api');
const { ensureAuthenticated } = require('../auth');

function stripHtml(html) {
  if (!html) return '';
  return html.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();
}

async function handleListChatMessages(args) {
  const { chatId, count = 20 } = args || {};
  if (!chatId) {
    return { content: [{ type: 'text', text: 'chatId is required. Use list-chats to find it.' }] };
  }

  try {
    const accessToken = await ensureAuthenticated();
    const res = await callGraphAPI(accessToken, 'GET', `chats/${chatId}/messages`, null, {
      $top: Math.min(count, 50)
    });

    const msgs = res.value || [];
    if (msgs.length === 0) {
      return { content: [{ type: 'text', text: 'No messages.' }] };
    }

    const text = msgs.map(m => {
      const from = m.from?.user?.displayName || m.from?.application?.displayName || 'system';
      const when = m.createdDateTime ? m.createdDateTime.substring(0, 16).replace('T', ' ') : '';
      const bodyText = m.body?.contentType === 'html' ? stripHtml(m.body.content) : (m.body?.content || '');
      const preview = bodyText.length > 300 ? bodyText.substring(0, 300) + '…' : bodyText;
      return `[${when}] ${from}: ${preview}`;
    }).join('\n');

    return { content: [{ type: 'text', text: `Chat messages (${msgs.length}):\n\n${text}` }] };
  } catch (error) {
    if (error.message === 'Authentication required') {
      return { content: [{ type: 'text', text: "Authentication required. Use 'authenticate' first." }] };
    }
    return { content: [{ type: 'text', text: `Error listing chat messages: ${error.message}` }] };
  }
}

module.exports = handleListChatMessages;
