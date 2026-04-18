/** @type {import('socket.io').Server | null} */
let io = null;

export function setIo(server) {
  io = server;
}

export function emitNewMessage(conversationId, messagePayload) {
  io?.to(`conv:${conversationId}`).emit('message', messagePayload);
}
