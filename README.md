# 🚀 Gamba Claimer Server - Cloud Edition

Server untuk Gamba Claimer yang dapat di-deploy ke cloud platform seperti **ClawCloud Run**, dengan support untuk Discord dan Kick.com code listener.

## 📋 Fitur

- ✅ WebSocket server untuk komunikasi dengan Chrome Extension
- ✅ Discord listener (via Gateway WebSocket)
- ✅ Kick.com listener (via Pusher)
- ✅ Code deduplication (prevent duplicate broadcasts)
- ✅ Health check endpoint
- ✅ Docker support
- ✅ Environment variables configuration
- ✅ Auto-reconnect & graceful shutdown

## 🏗️ Struktur Folder

```
GambaClaimerServer/
├── server.js              # Main server file
├── package.json           # Dependencies
├── Dockerfile             # Docker configuration
├── docker-compose.yml     # Docker Compose setup
├── .dockerignore          # Docker ignore rules
├── .env.example           # Environment variables template
├── README.md              # This file
└── extension/             # Chrome Extension (updated)
    ├── background.js      # Cloud-ready background script
    ├── content.js         # Claim logic
    ├── popup.html         # Server configuration UI
    ├── popup.js           # Popup logic
    ├── manifest.json      # Extension manifest
    └── icon.png           # Extension icon
```

## 🔧 Setup & Installation

### 1. Local Development

```bash
# Install dependencies
npm install

# Copy environment template
cp .env.example .env

# Edit .env dan isi Discord token
# DISCORD_TOKEN=your_token_here

# Run server
npm start
```

Server akan berjalan di:
- WebSocket: `ws://localhost:8080`
- Health Check: `http://localhost:3000/health`

### 2. Docker (Recommended)

```bash
# Build image
docker build -t gamba-server .

# Run dengan Docker Compose
docker-compose up -d

# Check logs
docker-compose logs -f

# Stop server
docker-compose down
```

### 3. Deploy ke ClawCloud Run

#### A. Persiapan

1. Push code ke GitHub repository
2. Login ke [ClawCloud Run](https://run.claw.cloud/)
3. Create new project

#### B. Configuration

Set environment variables di ClawCloud dashboard:

```env
DISCORD_TOKEN=your_discord_token_here
DISCORD_CHANNEL_ID=1442273829534830682
PUSHER_APP_KEY=32cbd69e4b950bf97679
PUSHER_CLUSTER=us2
KICK_CHAT_ID=72940405
KICK_TARGET_USERNAME=fxy0z
WS_PORT=8080
HEALTH_PORT=3000
NODE_ENV=production
```

#### C. Deploy

1. Connect GitHub repository
2. Select `Dockerfile` deployment
3. Set ports:
   - WebSocket: `8080`
   - Health: `3000`
4. Deploy!

#### D. Get WebSocket URL

Setelah deploy, Anda akan mendapatkan URL seperti:
```
wss://your-app.claw.cloud
```

## 🔌 Setup Chrome Extension

### 1. Update Server URL (untuk Cloud)

Edit `extension/background.js` line 3:
```javascript
const DEFAULT_SERVER = 'wss://your-app.claw.cloud'; // Ganti dengan URL cloud Anda
```

### 2. Load Extension

1. Buka Chrome → `chrome://extensions/`
2. Enable "Developer mode"
3. Click "Load unpacked"
4. Pilih folder `GambaClaimerServer/extension`

### 3. Configure Server

1. Click extension icon
2. Pilih preset:
   - **Cloud**: Connect ke server cloud
   - **Local**: Connect ke localhost (untuk development)
3. Atau masukkan custom URL
4. Click "Save & Reconnect"

### 4. Verify Connection

- Status indicator hijau = Connected ✅
- Status indicator merah = Disconnected ❌

## 📊 Monitoring

### Health Check

```bash
# Local
curl http://localhost:3000/health

# Cloud
curl https://your-app.claw.cloud/health
```

Response:
```json
{
  "status": "healthy",
  "uptime": 12345.67,
  "connections": 1,
  "timestamp": "2025-12-15T16:07:00.000Z"
}
```

### Logs

```bash
# Docker Compose
docker-compose logs -f

# Docker
docker logs -f gamba-claimer-server
```

## 🔐 Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `WS_PORT` | `8080` | WebSocket server port |
| `HEALTH_PORT` | `3000` | Health check HTTP port |
| `DISCORD_TOKEN` | - | Discord bot/user token |
| `DISCORD_CHANNEL_ID` | `1442273829534830682` | Target Discord channel |
| `PUSHER_APP_KEY` | `32cbd69e4b950bf97679` | Kick.com Pusher key |
| `PUSHER_CLUSTER` | `us2` | Pusher cluster region |
| `KICK_CHAT_ID` | `72940405` | Kick.com chat room ID |
| `KICK_TARGET_USERNAME` | `fxy0z` | Target Kick username |
| `NODE_ENV` | `production` | Node environment |

## 🐛 Troubleshooting

### Extension tidak connect

1. Check server status: `curl http://localhost:3000/health`
2. Check server logs
3. Verify WebSocket URL di popup extension
4. Check firewall/network settings

### Discord listener tidak jalan

1. Verify `DISCORD_TOKEN` valid
2. Check `DISCORD_CHANNEL_ID` benar
3. Check server logs untuk error messages

### Kick listener tidak jalan

1. Verify `KICK_CHAT_ID` benar
2. Check `KICK_TARGET_USERNAME` benar
3. Check Pusher connection di logs

## 📝 Notes

- Server menggunakan **code deduplication** untuk prevent duplicate claims (5 menit cache)
- Auto-reconnect untuk Discord dan WebSocket connections
- Graceful shutdown handling (SIGINT, SIGTERM)
- Extension support **fallback** dari cloud ke localhost jika cloud server down

## 🎯 Next Steps

1. Deploy server ke ClawCloud Run
2. Update `DEFAULT_SERVER` di extension
3. Load extension ke Chrome
4. Test dengan real code drops
5. Monitor logs dan performance

## 📞 Support

Jika ada masalah, check:
1. Server logs
2. Extension console (`chrome://extensions/` → Details → Inspect views: background page)
3. Health check endpoint

---

**Happy Claiming! 🎰**
