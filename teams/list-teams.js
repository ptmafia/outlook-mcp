/**
 * List joined Teams
 */
const { callGraphAPI } = require('../utils/graph-api');
const { ensureAuthenticated } = require('../auth');

async function handleListTeams() {
  try {
    const accessToken = await ensureAuthenticated();
    const res = await callGraphAPI(accessToken, 'GET', 'me/joinedTeams', null, {
      $select: 'id,displayName,description'
    });

    const teams = (res.value || []).map(t => ({
      id: t.id,
      displayName: t.displayName,
      description: t.description || ''
    }));

    if (teams.length === 0) {
      return { content: [{ type: 'text', text: 'No teams found.' }] };
    }

    const text = teams.map(t =>
      `- ${t.displayName}\n  id: ${t.id}${t.description ? `\n  desc: ${t.description}` : ''}`
    ).join('\n');

    return { content: [{ type: 'text', text: `Joined Teams (${teams.length}):\n${text}` }] };
  } catch (error) {
    if (error.message === 'Authentication required') {
      return { content: [{ type: 'text', text: "Authentication required. Use 'authenticate' first." }] };
    }
    return { content: [{ type: 'text', text: `Error listing teams: ${error.message}` }] };
  }
}

module.exports = handleListTeams;
