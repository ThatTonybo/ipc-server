import type { Socket } from 'node:net';
import ipc from 'node-ipc';

interface Message {
  from: string;
  to: string;
  payload: string;
}

const clients: {
  name: string;
  socket: Socket;
}[] = [];

ipc.config.appspace = 'pygmy.';
ipc.config.id = 'ipc';
ipc.config.retry = 1500;

// Handle server
ipc.serve('/tmp/pygmy.ipc', () => {
  // Listen for "identify" messages
  ipc.server.on(
    'identify',
    (data: Omit<Message, 'to' | 'payload'>, socket: Socket) => {
      // Check for duplicate clients
      const client = clients.find((client) => client.name === data.from);

      if (client !== undefined) return socket.destroy();

      // Add to client list
      clients.push({
        name: data.from,
        socket
      });

      // Tell client they're ready
      ipc.server.emit(socket, 'ready');

      ipc.log('identify', data.from);
    }
  );

  // Listen for "message" messages, and echo them to the intended recipient
  ipc.server.on('message', (data: Message, socket: Socket) => {
    // Validate clients
    const from = clients.find((client) => client.name === data.from);
    const to = clients.find((client) => client.name === data.to);

    if (from === undefined) return socket.destroy();
    if (to === undefined) return socket.destroy();

    // Send message
    ipc.server.emit(to.socket, 'message', JSON.stringify(data));

    ipc.log('message', JSON.stringify(data));
  });

  // Handle disconnects, delete client from list (if found)
  ipc.server.on('socket.disconnected', (socket) => {
    const client = clients.find((client) => client.socket === socket);

    if (client === undefined) return;

    ipc.log('disconnect', client.name);

    const index = clients.indexOf(client);

    if (index !== -1) clients.splice(index, 1);
  });
});

// Handle logging
ipc.config.logger = (message: string) => {
  const [event, ...data] = message.split(' ');

  if (event === undefined) return;

  // Ignore IPC server's own logging
  if (['##', 'received', 'dispatching'].includes(event)) return;

  // Handle errors
  if (event === 'server' && data[0] === 'error') return console.error(message);

  // Server started
  if (event === 'starting' && data[1] === 'on')
    console.log(`IPC server started, socket on ${data[3]}`);

  // Identify
  if (event === 'identify') console.log(`Client connected: ${data[0]}`);

  // Message (development mode)
  if (event === 'message' && process.env.NODE_ENV === 'development') {
    const parsed = JSON.parse(data.join(''));

    console.log('Message receieved:', parsed);
  }

  // Disconnect
  if (event === 'disconnect') console.log(`Client disconnected: ${data[0]}`);
};

ipc.server.start();
