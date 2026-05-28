/**
 * List recent 1:1 and group chats
 */
const { callGraphAPI } = require('../utils/graph-api');
const { ensureAuthenticated } = require('../auth');

async function handleListChats(args) {
  const { count = 20 } = args || {};

  try {
    const accessToken = await ensureAuthenticated();
    // Note: /me/chats does not support $orderby. Default order is by latest activity.
    const res = await callGraphAPI(accessToken, 'GET', 'me/chats', null, {
      $top: Math.min(count, 50),
      $expand: 'members'
    });

    const chats = res.value || [];
    if (chats.length === 0) {
      return { content: [{ type: 'text', text: 'No chats.' }] };
    }

    const text = chats.map(c => {
      const members = (c.members || []).map(m => m.displayName).filter(Boolean).join(', ');
      const topic = c.topic || (c.chatType === 'oneOnOne' ? '1:1' : c.chatType);
      const when = c.lastUpdatedDateTime ? c.lastUpdatedDateTime.substring(0, 16).replace('T', ' ') : '';
      return `- [${c.chatType}] ${topic}\n  members: ${members}\n  lastUpdated: ${when}\n  id: ${c.id}`;
    }).join('\n\n');

    return { content: [{ type: 'text', text: `Recent chats (${chats.length}):\n\n${text}` }] };
  } catch (error) {
    if (error.message === 'Authentication required') {
      return { content: [{ type: 'text', text: "Authentication required. Use 'authenticate' first." }] };
    }
    return { content: [{ type: 'text', text: `Error listing chats: ${error.message}` }] };
  }
}

module.exports = handleListChats;
