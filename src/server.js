const express = require('express');
const cors = require('cors');
const QRCode = require('qrcode');
const { PORT, GROQ_API_KEY } = require('./config');
const { initWhatsAppClient, getBotStatus, getQRCode } = require('./whatsapp');

const app = express();

// Middleware: Enable CORS and JSON parsing
app.use(cors());
app.use(express.json());

// Request logging middleware
app.use((req, res, next) => {
  console.log(`[HTTP] ${req.method} ${req.url}`);
  next();
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'UP',
    timestamp: new Date().toISOString(),
    service: 'AI WhatsApp Sales Agent Backend'
  });
});

// Bot status endpoint
app.get('/status', (req, res) => {
  const isApiKeyConfigured = Boolean(GROQ_API_KEY && GROQ_API_KEY !== 'your_groq_api_key_here');

  res.status(200).json({
    whatsappStatus: getBotStatus(),
    groqConfigured: isApiKeyConfigured,
    timestamp: new Date().toISOString()
  });
});

// QR Code display endpoint
app.get('/qr', async (req, res) => {
  const qrString = typeof getQRCode === 'function' ? getQRCode() : null;

  if (!qrString) {
    return res.send(`
      <div style="font-family: sans-serif; text-align: center; padding-top: 50px;">
        <h2>QR Code Available Nahi Hai</h2>
        <p>Karan: Ya toh WhatsApp pehle se login ho chuka hai, ya QR code abhi generate ho raha hai.</p>
        <p>Page refresh karke dekhein.</p>
      </div>
    `);
  }

  try {
    const qrImage = await QRCode.toDataURL(qrString);
    res.send(`
      <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100vh; font-family: sans-serif; background-color: #f4f4f9;">
        <div style="background: white; padding: 30px; border-radius: 12px; box-shadow: 0 4px 10px rgba(0,0,0,0.1); text-align: center;">
          <h2 style="color: #333; margin-bottom: 20px;">Scan QR Code to Link WhatsApp</h2>
          <img src="${qrImage}" style="width: 260px; height: 260px; border: 1px solid #ddd; padding: 10px; border-radius: 8px;" />
          <p style="margin-top: 20px; color: #666; font-size: 14px;">Open WhatsApp > Linked Devices > Link a Device</p>
        </div>
      </div>
    `);
  } catch (err) {
    res.status(500).send('Error rendering QR code image');
  }
});

// 404 Route Handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('[Express Error]', err.stack || err.message);
  res.status(500).json({ error: 'Internal Server Error', message: err.message });
});

// Start Express Server & WhatsApp Client
const server = app.listen(PORT, () => {
  console.log('\n======================================================');
  console.log(`🚀 Express Server running on http://localhost:${PORT}`);
  console.log(`📋 Health Check: http://localhost:${PORT}/health`);
  console.log(`📊 Bot Status:   http://localhost:${PORT}/status`);
  console.log(`📱 QR Code View: http://localhost:${PORT}/qr`);
  console.log('======================================================\n');

  // Initialize WhatsApp client
  initWhatsAppClient();
});

// Graceful shutdown handling
process.on('SIGINT', () => {
  console.log('\n[Server] Shutting down gracefully...');
  server.close(() => {
    console.log('[Server] Closed remaining connections.');
    process.exit(0);
  });
});

process.on('SIGTERM', () => {
  console.log('\n[Server] Received SIGTERM signal, shutting down...');
  server.close(() => {
    process.exit(0);
  });
});