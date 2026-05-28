/**
 * List recent messages in a channel
 */
const { callGraphAPI } = require('../utils/graph-api');
const { ensureAuthenticated } = require('../auth');

function stripHtml(html) {
  if (!html) return '';
  return html.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();
}

async function handleListChannelMessages(args) {
  const { teamId, channelId, count = 20 } = args || {};
  if (!teamId || !channelId) {
    return { content: [{ type: 'text', text: 'teamId and channelId are required.' }] };
  }

  try {
    const accessToken = await ensureAuthenticated();
    const res = await callGraphAPI(accessToken, 'GET', `teams/${teamId}/channels/${channelId}/messages`, null, {
      $top: Math.min(count, 50)
    });

    const msgs = res.value || [];
    if (msgs.length === 0) {
      return { content: [{ type: 'text', text: 'No messages.' }] };
    }

    const text = msgs.map(m => {
      const from = m.from?.user?.displayName || m.from?.application?.displayName || 'unknown';
      const when = m.createdDateTime ? m.createdDateTime.substring(0, 16).replace('T', ' ') : '';
      const bodyText = m.body?.contentType === 'html' ? stripHtml(m.body.content) : (m.body?.content || '');
      const preview = bodyText.length > 200 ? bodyText.substring(0, 200) + '…' : bodyText;
      return `[${when}] ${from}: ${preview}\n  id: ${m.id}`;
    }).join('\n\n');

    return { content: [{ type: 'text', text: `Channel messages (${msgs.length}):\n\n${text}` }] };
  } catch (error) {
    if (error.message === 'Authentication required') {
      return { content: [{ type: 'text', text: "Authentication required. Use 'authenticate' first." }] };
    }
    return { content: [{ type: 'text', text: `Error listing channel messages: ${error.message}` }] };
  }
}

module.exports = handleListChannelMessages;
