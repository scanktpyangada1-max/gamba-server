const CLOUD_SERVER = 'wss://your-server.claw.cloud';
const LOCAL_SERVER = 'ws://localhost:8080';

const statusIndicator = document.getElementById('statusIndicator');
const statusText = document.getElementById('statusText');
const serverUrlInput = document.getElementById('serverUrl');
const saveBtn = document.getElementById('saveBtn');
const cloudBtn = document.getElementById('cloudBtn');
const localBtn = document.getElementById('localBtn');

// Load current settings
chrome.storage.sync.get(['serverUrl'], (result) => {
    if (result.serverUrl) {
        serverUrlInput.value = result.serverUrl;
    } else {
        serverUrlInput.value = CLOUD_SERVER;
    }
});

// Get connection status
chrome.runtime.sendMessage({ action: 'get_status' }, (response) => {
    if (response && response.connected) {
        statusIndicator.className = 'status-indicator connected';
        statusText.textContent = `Connected to ${response.serverUrl}`;
    } else {
        statusIndicator.className = 'status-indicator disconnected';
        statusText.textContent = 'Disconnected';
    }
});

// Preset buttons
cloudBtn.addEventListener('click', () => {
    serverUrlInput.value = CLOUD_SERVER;
});

localBtn.addEventListener('click', () => {
    serverUrlInput.value = LOCAL_SERVER;
});

// Save button
saveBtn.addEventListener('click', () => {
    const newUrl = serverUrlInput.value.trim();

    if (!newUrl) {
        alert('Please enter a server URL');
        return;
    }

    // Validate URL format
    if (!newUrl.startsWith('ws://') && !newUrl.startsWith('wss://')) {
        alert('URL must start with ws:// or wss://');
        return;
    }

    chrome.runtime.sendMessage({
        action: 'update_server',
        serverUrl: newUrl
    }, (response) => {
        if (response && response.success) {
            statusText.textContent = 'Reconnecting...';
            statusIndicator.className = 'status-indicator disconnected';

            // Check status after 2 seconds
            setTimeout(() => {
                chrome.runtime.sendMessage({ action: 'get_status' }, (response) => {
                    if (response && response.connected) {
                        statusIndicator.className = 'status-indicator connected';
                        statusText.textContent = `Connected to ${response.serverUrl}`;
                    } else {
                        statusIndicator.className = 'status-indicator disconnected';
                        statusText.textContent = 'Connection failed';
                    }
                });
            }, 2000);
        }
    });
});
