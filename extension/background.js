// Connect to Gamba Claimer Server (Local or Cloud)
// Default to cloud server, fallback to localhost
const DEFAULT_SERVER = 'wss://your-server.claw.cloud'; // Update this after deployment
const FALLBACK_SERVER = 'ws://localhost:8080';

let ws = null;
let heartbeatInterval = null;
let currentServerUrl = DEFAULT_SERVER;

// Get server URL from storage or use default
chrome.storage.sync.get(['serverUrl'], (result) => {
    if (result.serverUrl) {
        currentServerUrl = result.serverUrl;
    }
    connect();
});

function connect() {
    console.log(`Background: Connecting to server: ${currentServerUrl}`);
    ws = new WebSocket(currentServerUrl);

    ws.onopen = () => {
        console.log(`Background: ✅ Connected to ${currentServerUrl}`);
        startHeartbeat();
        // Update badge to show connected status
        chrome.action.setBadgeText({ text: '✓' });
        chrome.action.setBadgeBackgroundColor({ color: '#00FF00' });
    };

    ws.onmessage = (event) => {
        try {
            const data = JSON.parse(event.data);
            if (data.type === 'NEW_CODE' && data.code) {
                const detectTime = Date.now();
                const source = data.source || 'unknown';
                console.log(`Background: Received code from ${source.toUpperCase()}:`, data.code);
                triggerClaim(data.code, detectTime, source);
            }
        } catch (e) {
            console.error("Background: Parse error", e);
        }
    };

    ws.onclose = () => {
        console.log("Background: ❌ Disconnected.");
        stopHeartbeat();
        chrome.action.setBadgeText({ text: '✗' });
        chrome.action.setBadgeBackgroundColor({ color: '#FF0000' });

        // Try fallback server if primary fails
        if (currentServerUrl === DEFAULT_SERVER) {
            console.log("Background: Trying fallback server...");
            currentServerUrl = FALLBACK_SERVER;
            setTimeout(connect, 3000);
        } else {
            // Reconnect to current server
            setTimeout(connect, 3000);
        }
    };

    ws.onerror = (err) => {
        console.error("Background: WebSocket error", err);
    };
}

function startHeartbeat() {
    stopHeartbeat();
    heartbeatInterval = setInterval(() => {
        if (ws && ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ type: 'PING' }));
        }
    }, 30000); // Ping every 30s
}

function stopHeartbeat() {
    if (heartbeatInterval) {
        clearInterval(heartbeatInterval);
        heartbeatInterval = null;
    }
}

async function triggerClaim(code, detectTime, source = 'unknown') {
    const tabs = await chrome.tabs.query({ url: "*://gamba.com/*" });

    if (tabs.length === 0) {
        console.log("Background: No Gamba tab found!");
        return;
    }

    for (const tab of tabs) {
        console.log(`Background: Sending code to tab ${tab.id}`);
        try {
            await chrome.tabs.sendMessage(tab.id, { action: "claim", code: code, detectTime: detectTime, source: source });
        } catch (err) {
            console.log(`Background: Content script not ready, injecting...`);
            try {
                await chrome.scripting.executeScript({
                    target: { tabId: tab.id },
                    files: ['content.js']
                });

                await new Promise(resolve => setTimeout(resolve, 500));

                await chrome.tabs.sendMessage(tab.id, { action: "claim", code: code, detectTime: detectTime, source: source });
                console.log(`Background: Successfully sent after injection`);
            } catch (injectErr) {
                console.error(`Background: Failed to inject/send:`, injectErr);
            }
        }
    }
}

// Listen for messages from content script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "log_result") {
        if (ws && ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({
                type: 'CLAIM_RESULT',
                code: request.code,
                result: request.result,
                timing: request.timing,
                source: request.source || 'unknown'
            }));
        }
    } else if (request.action === "update_server") {
        // Update server URL from popup
        currentServerUrl = request.serverUrl;
        chrome.storage.sync.set({ serverUrl: request.serverUrl });

        // Reconnect with new URL
        if (ws) {
            ws.close();
        }
        setTimeout(connect, 500);
        sendResponse({ success: true });
    } else if (request.action === "get_status") {
        // Return connection status
        sendResponse({
            connected: ws && ws.readyState === WebSocket.OPEN,
            serverUrl: currentServerUrl
        });
    }
    return true; // Keep message channel open for async response
});
