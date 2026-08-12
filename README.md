# AI-Powered WhatsApp Sales Agent Backend 🤖📲

A Node.js backend server built with Express, `whatsapp-web.js`, `qrcode-terminal`, and `groq-sdk` (Groq API). It acts as an automated WhatsApp Sales Assistant for **WebSpire Agency** ([webspire.in](https://webspire.in)) — pitching custom landing pages, WhatsApp ordering systems, and digital solutions for cafes, restaurants, and food businesses (highlighting up to 30% commission savings and direct ordering).

---

## 🌟 Key Features

- ⚡ **Express Backend**: Initialized with `cors` and `express.json()` parser middleware.
- 📱 **Terminal QR Code Scanner**: Scan QR code directly inside terminal using `qrcode-terminal` and `whatsapp-web.js`.
- 🤖 **Groq API**: Powered by `groq-sdk` (`llama-3.1-8b-instant`) for fast, rate-limit-free multi-turn sales conversations.
- 💰 **WebSpire Sales Prompt**: Concise (2-3 sentences), natural Hinglish/English tone pitching commission savings, custom web solutions, and driving traffic to `https://webspire.in`.
- 🔄 **Session Management**: Tracks conversation history per contact for continuous, contextual dialogue.
- 🛡️ **Robust Error Handling**: Handles API key errors, disconnects, non-text inputs, and filters out group/status messages.

---

## 📁 Project Structure

```
whatsapp-sales-agent/
├── .env.example         # Template for environment variables
├── .env                 # Local environment variables
├── .gitignore           # Ignored files (node_modules, .env, session storage)
├── package.json         # NPM scripts and dependencies
├── README.md            # Documentation and setup guide
└── src/
    ├── config.js        # Config loader & system prompt definition
    ├── groq.js          # Groq AI initialization & chat history manager
    ├── gemini.js        # Legacy alias delegating to groq.js
    ├── whatsapp.js      # WhatsApp Web client, QR code & message handlers
    └── server.js        # Express application entry point
```

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- **Node.js**: v18 or higher recommended.
- **Groq API Key**: Key from [Groq Console](https://console.groq.com/).
- **WhatsApp Account**: A WhatsApp mobile app to scan the QR code.

### 2. Installation
Navigate into the project directory and install the dependencies:

```bash
cd whatsapp-sales-agent
npm install
```

### 3. Configure Environment Variables
Open the `.env` file (or copy from `.env.example`):

```bash
PORT=3000
GROQ_API_KEY=gsk_...your_groq_api_key_here
GROQ_MODEL=llama-3.1-8b-instant
```

### 4. Start the Application

To start the server:

```bash
npm start
```

Or for development with automatic restart on file changes:

```bash
npm run dev
```

---

## 📱 Linking Your WhatsApp Account

1. Once started, you will see a QR code generated right in your terminal.
2. Open **WhatsApp** on your mobile phone.
3. Go to **Settings** > **Linked Devices** > **Link a Device**.
4. Scan the terminal QR code.
5. Once scanned, you will see:
   `🚀 [WhatsApp Client] Ready! AI Sales Agent is actively listening for incoming messages.`

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/health` | Server status and uptime check |
| `GET` | `/status` | Returns WhatsApp bot connection state and Groq API configuration state |

---

## 🛠️ Customization

- To update the Sales pitch, tone, or offered details, edit `SYSTEM_PROMPT` in `src/config.js`.
- To change the Groq model (e.g., to `llama-3.3-70b-versatile`), update `GROQ_MODEL` in `.env` or `src/config.js`.
