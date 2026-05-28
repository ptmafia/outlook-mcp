/**
 * List channels in a team
 */
const { callGraphAPI } = require('../utils/graph-api');
const { ensureAuthenticated } = require('../auth');

async function handleListChannels(args) {
  const { teamId } = args || {};
  if (!teamId) {
    return { content: [{ type: 'text', text: 'teamId is required. Use list-teams to find it.' }] };
  }

  try {
    const accessToken = await ensureAuthenticated();
    const res = await callGraphAPI(accessToken, 'GET', `teams/${teamId}/channels`, null, {
      $select: 'id,displayName,description,membershipType'
    });

    const channels = res.value || [];
    if (channels.length === 0) {
      return { content: [{ type: 'text', text: 'No channels found.' }] };
    }

    const text = channels.map(c =>
      `- ${c.displayName}${c.membershipType && c.membershipType !== 'standard' ? ` [${c.membershipType}]` : ''}\n  id: ${c.id}${c.description ? `\n  desc: ${c.description}` : ''}`
    ).join('\n');

    return { content: [{ type: 'text', text: `Channels (${channels.length}):\n${text}` }] };
  } catch (error) {
    if (error.message === 'Authentication required') {
      return { content: [{ type: 'text', text: "Authentication required. Use 'authenticate' first." }] };
    }
    return { content: [{ type: 'text', text: `Error listing channels: ${error.message}` }] };
  }
}

module.exports = handleListChannels;
