const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const { generateAIResponse } = require('./groq');

let clientInstance = null;
let botStatus = 'DISCONNECTED'; // 'DISCONNECTED' | 'QR_PENDING' | 'AUTHENTICATED' | 'READY'

/**
 * Initialize WhatsApp Client
 */
function initWhatsAppClient() {
  console.log('[WhatsApp Client] Initializing client...');

  clientInstance = new Client({
    authStrategy: new LocalAuth({
      dataPath: './.wwebjs_auth'
    }),
    puppeteer: {
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--no-first-run',
        '--no-zygote',
        '--disable-gpu'
      ]
    }
  });

  // Display QR code in terminal for scanning
  clientInstance.on('qr', (qr) => {
    botStatus = 'QR_PENDING';
    console.log('\n======================================================');
    console.log('📱 SCAN THIS QR CODE IN YOUR WHATSAPP MOBILE APP:');
    console.log('======================================================\n');
    qrcode.generate(qr, { small: true });
    console.log('\n======================================================');
    console.log('Open WhatsApp > Settings > Linked Devices > Link a Device');
    console.log('======================================================\n');
  });

  // Client authentication success
  clientInstance.on('authenticated', () => {
    botStatus = 'AUTHENTICATED';
    console.log('[WhatsApp Client] ✅ Authentication successful!');
  });

  // Client authentication failure
  clientInstance.on('auth_failure', (msg) => {
    botStatus = 'DISCONNECTED';
    console.error('[WhatsApp Client] ❌ Authentication failed:', msg);
  });

  // Client is ready to receive and send messages
  clientInstance.on('ready', () => {
    botStatus = 'READY';
    console.log('\n🚀 [WhatsApp Client] Ready! AI Sales Agent is actively listening for incoming messages.\n');
  });

  // Handle incoming messages
  clientInstance.on('message', async (msg) => {
    try {
      // Ignore broadcast status updates and group chats
      if (msg.isStatus || msg.from.includes('@status') || msg.from.includes('@g.us')) {
        return;
      }

      // Ignore messages sent by the bot itself
      if (msg.fromMe) {
        return;
      }

      const senderId = msg.from;
      const messageBody = msg.body ? msg.body.trim() : '';

      if (!messageBody) {
        return;
      }

      console.log(`\n📩 [Incoming Message] From ${senderId}: "${messageBody}"`);

      // Catch and ignore typing state errors for @lid or special contacts
      let chat = null;
      if (!senderId.endsWith('@lid')) {
        try {
          chat = await msg.getChat();
          if (chat && typeof chat.sendStateTyping === 'function') {
            await chat.sendStateTyping().catch(() => {});
          }
        } catch (chatErr) {
          // Catch and ignore typing state errors for @lid or unsupported contacts
        }
      }

      // Generate response from Groq AI
      const aiReply = await generateAIResponse(senderId, messageBody);

      // Clear typing state safely if active and not @lid contact
      if (chat && typeof chat.clearState === 'function' && !senderId.endsWith('@lid')) {
        await chat.clearState().catch(() => {});
      }

      try {
        await msg.reply(aiReply);
      } catch (replyErr) {
        // Fallback to sending message directly via clientInstance if msg.reply encounters Puppeteer protocol error
        await clientInstance.sendMessage(senderId, aiReply);
      }

      console.log(`📤 [Outgoing Reply] To ${senderId}: "${aiReply.substring(0, 80)}..."`);
    } catch (error) {
      // Log the exact error object for clear console visibility
      console.error('[WhatsApp Client Error] Failed to process message:', error);
    }
  });

  // Handle disconnection
  clientInstance.on('disconnected', (reason) => {
    botStatus = 'DISCONNECTED';
    console.warn('[WhatsApp Client] ⚠️ Disconnected from WhatsApp:', reason);
  });

  // Start initialization
  clientInstance.initialize().catch((err) => {
    console.error('[WhatsApp Client] Failed to initialize client:', err.message);
  });

  return clientInstance;
}

/**
 * Get current WhatsApp bot connection status
 */
function getBotStatus() {
  return botStatus;
}

module.exports = {
  initWhatsAppClient,
  getBotStatus
};
