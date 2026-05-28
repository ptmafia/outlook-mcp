/**
 * Microsoft Teams module for M365 MCP server
 */
const handleListTeams = require('./list-teams');
const handleListChannels = require('./list-channels');
const handleListChannelMessages = require('./list-channel-messages');
const handleSendChannelMessage = require('./send-channel-message');
const handleListChats = require('./list-chats');
const handleListChatMessages = require('./list-chat-messages');
const handleSendChatMessage = require('./send-chat-message');

const teamsTools = [
  {
    name: 'list-teams',
    description: 'Lists Microsoft Teams the authenticated user has joined.',
    inputSchema: { type: 'object', properties: {}, required: [] },
    handler: handleListTeams
  },
  {
    name: 'list-channels',
    description: 'Lists channels in a Microsoft Team. Call list-teams first to get the teamId.',
    inputSchema: {
      type: 'object',
      properties: {
        teamId: { type: 'string', description: 'Team ID from list-teams.' }
      },
      required: ['teamId']
    },
    handler: handleListChannels
  },
  {
    name: 'list-channel-messages',
    description: 'Lists recent messages in a Teams channel.',
    inputSchema: {
      type: 'object',
      properties: {
        teamId: { type: 'string', description: 'Team ID.' },
        channelId: { type: 'string', description: 'Channel ID from list-channels.' },
        count: { type: 'number', description: 'Number of messages (default 20, max 50).' }
      },
      required: ['teamId', 'channelId']
    },
    handler: handleListChannelMessages
  },
  {
    name: 'send-channel-message',
    description: 'Posts a message to a Teams channel. Body auto-detects HTML vs plain text unless isHtml is set.',
    inputSchema: {
      type: 'object',
      properties: {
        teamId: { type: 'string', description: 'Team ID.' },
        channelId: { type: 'string', description: 'Channel ID.' },
        body: { type: 'string', description: 'Message body (text or HTML).' },
        isHtml: { type: 'boolean', description: 'Force HTML (true) or plain text (false). Auto-detected if omitted.' }
      },
      required: ['teamId', 'channelId', 'body']
    },
    handler: handleSendChannelMessage
  },
  {
    name: 'list-chats',
    description: 'Lists recent 1:1 and group chats, ordered by latest activity.',
    inputSchema: {
      type: 'object',
      properties: {
        count: { type: 'number', description: 'Number of chats (default 20, max 50).' }
      },
      required: []
    },
    handler: handleListChats
  },
  {
    name: 'list-chat-messages',
    description: 'Lists recent messages in a specific chat. Use list-chats to find chatId.',
    inputSchema: {
      type: 'object',
      properties: {
        chatId: { type: 'string', description: 'Chat ID from list-chats.' },
        count: { type: 'number', description: 'Number of messages (default 20, max 50).' }
      },
      required: ['chatId']
    },
    handler: handleListChatMessages
  },
  {
    name: 'send-chat-message',
    description: 'Sends a message in an existing Teams chat (1:1 or group).',
    inputSchema: {
      type: 'object',
      properties: {
        chatId: { type: 'string', description: 'Chat ID from list-chats.' },
        body: { type: 'string', description: 'Message body (text or HTML).' },
        isHtml: { type: 'boolean', description: 'Force HTML/text. Auto-detected if omitted.' }
      },
      required: ['chatId', 'body']
    },
    handler: handleSendChatMessage
  }
];

module.exports = {
  teamsTools,
  handleListTeams,
  handleListChannels,
  handleListChannelMessages,
  handleSendChannelMessage,
  handleListChats,
  handleListChatMessages,
  handleSendChatMessage
};
