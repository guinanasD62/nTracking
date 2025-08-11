
const fs = require('fs');
const https = require('https');
const WebSocket = require('ws');

const server = https.createServer({
  cert: fs.readFileSync('/etc/nginx/ssl/ntrac.crt'),
  key: fs.readFileSync('/etc/nginx/ssl/ntrac.pem'),
});
const wss = new WebSocket.Server({ server });
console.log('🟡 Starting WebSocket server...');

// const wss = new WebSocket.Server({ port: 6001 }, () => {
//   console.log('✅ WebSocket server running at ws://10.0.0.198:6001');
// });
// const wss = new WebSocket.Server({ server });
// console.log('🟡 Starting WebSocket server...');

const clients = new Map();
wss.on('connection', (ws) => {
  console.log('🔌 New client connected');

  ws.on('message', (message, isBinary) => {
    if (!isBinary) {
      try {
        
        console.log(`👤 Message: ${message.toString()}`);
        const data = JSON.parse(message.toString());

        if (data.type === 'register' && data.user) {
          const username = data.user.trim().toLowerCase();
          const watching = data.watching ? data.watching.trim().toLowerCase() : null;

          // ❗ Close all old connections with the same username
          for (const [client, meta] of clients.entries()) {
            if (meta.username === username && client !== ws) {
              console.log(`🔁 Closing duplicate connection for ${username}`);
              client.close(); // force disconnect
              clients.delete(client);
            }
          }

          const oldMeta = clients.get(ws);
          const oldWatching = oldMeta?.watching;

          clients.set(ws, { username, watching });
          console.log(`👤 Registered: ${username} | Watching: ${watching || 'none'}`);
          logClientStatus(); // 👈 add here

          if (watching) {
            for (const [client, meta] of clients.entries()) {
              if (meta.username === watching && client.readyState === WebSocket.OPEN) {
                client.send(JSON.stringify({ type: "start_stream" }));
                console.log(`📢 Told ${meta.username} to start streaming`);
              }
            }
          }

          // Stop streaming for old watched user if needed
          if (oldWatching && oldWatching !== watching) {
            const stillWatching = Array.from(clients.values()).some(
              meta => meta.watching === oldWatching
            );

            if (!stillWatching) {
              for (const [client, meta] of clients.entries()) {
                if (meta.username === oldWatching && client.readyState === WebSocket.OPEN) {
                  client.send(JSON.stringify({ type: "stop_stream" }));
                  console.log(`🛑 Told ${meta.username} to stop streaming`);
                }
              }
            }
          }
        }
      } catch (err) {
        console.error('❌ Failed to parse JSON message:', err.message);
      }
      return;
    }

    // Binary image relay
    const sender = clients.get(ws);
    if (!sender?.username) return;

    wss.clients.forEach((client) => {
      const meta = clients.get(client);
      if (
        client.readyState === WebSocket.OPEN &&
        meta?.watching === sender.username
      ) {
        client.send(message, { binary: true });
        console.log(`📤 Sent image from ${sender.username} to ${meta.username}`);
      }
    });
  });

  ws.on('close', () => {
    const info = clients.get(ws);
  
    if (!info) {
      console.log("❌ Disconnected: Unknown client");
      return;
    }
  
    console.log(`🛑 Disconnected: ${info.username} | Was watching: ${info.watching || 'none'}`);
  
    // If this client was watching someone, check if others are still watching the same user
    if (info.watching) {
      const stillWatching = Array.from(clients.entries()).some(
        ([client, meta]) =>
          client !== ws && meta.watching === info.watching
      );
  
      console.log(`🧐 Anyone else watching ${info.watching}? ${stillWatching ? 'Yes' : 'No'}`);
  
      // If nobody else is watching, stop the stream from the watched user
      if (!stillWatching) {
        for (const [client, meta] of clients.entries()) {
          if (
            meta.username === info.watching &&
            client.readyState === WebSocket.OPEN
          ) {
            client.send(JSON.stringify({ type: "stop_stream" }));
            console.log(`🛑 Told ${meta.username} to stop streaming`);
          }
        }
      }
    }

    const meta = clients.get(ws);
    if (meta) {
      console.log(`❌ Disconnected: ${meta.username}`);
    }
    clients.delete(ws);
    logClientStatus(); 
  });

  ws.on('error', (err) => {
    console.error('⚠️ WebSocket error:', err.message);
  });
});

server.listen(6001, () => {
  console.log('✅ Secure WebSocket server running at wss://10.0.0.198:6001');
});
function logClientStatus() {
  console.log("📋 Current WebSocket Clients:");
  let count = 0;
  for (const [, meta] of clients.entries()) {
    count++;
    console.log(`   👤 ${meta.username} ${meta.watching ? `➡️ watching ${meta.watching}` : ''}`);
  }
  console.log(`🔢 Total connected: ${count}`);
}
