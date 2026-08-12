const express = require('express');
const cors = require('cors');
const { PORT, GROQ_API_KEY } = require('./config');
const { initWhatsAppClient, getBotStatus } = require('./whatsapp');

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
