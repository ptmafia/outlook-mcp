/**
 * Send a message to a channel
 */
const { callGraphAPI } = require('../utils/graph-api');
const { ensureAuthenticated } = require('../auth');

async function handleSendChannelMessage(args) {
  const { teamId, channelId, body, isHtml } = args || {};
  if (!teamId || !channelId || !body) {
    return { content: [{ type: 'text', text: 'teamId, channelId, and body are required.' }] };
  }

  try {
    const accessToken = await ensureAuthenticated();
    const contentType = isHtml === true ? 'html' :
                        isHtml === false ? 'text' :
                        (body.includes('<') && body.includes('>')) ? 'html' : 'text';

    const payload = {
      body: { contentType, content: body }
    };

    const res = await callGraphAPI(accessToken, 'POST', `teams/${teamId}/channels/${channelId}/messages`, payload);

    return {
      content: [{
        type: 'text',
        text: `Channel message sent.\nid: ${res.id}\nlength: ${body.length} chars`
      }]
    };
  } catch (error) {
    if (error.message === 'Authentication required') {
      return { content: [{ type: 'text', text: "Authentication required. Use 'authenticate' first." }] };
    }
    return { content: [{ type: 'text', text: `Error sending channel message: ${error.message}` }] };
  }
}

module.exports = handleSendChannelMessage;
