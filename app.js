function refreshIcons() {
    if (typeof lucide !== 'undefined' && typeof lucide.createIcons === 'function') {
        lucide.createIcons();
    }
}

// Initialize Lucide Icons
refreshIcons();

// --- UI Elements ---
const myIdEl = document.getElementById('myId');
const connectionStatusEl = document.getElementById('connectionStatus');
const statusDot = connectionStatusEl ? connectionStatusEl.querySelector('.status-dot') : null;
const statusText = connectionStatusEl ? connectionStatusEl.querySelector('.status-text') : null;
const qrContainer = document.getElementById('qrcode');

const tabBtns = document.querySelectorAll('.tab-btn');
const tabContents = document.querySelectorAll('.tab-content');

const dropZone = document.getElementById('dropZone');
const fileInput = document.getElementById('fileInput');

const targetIdInput = document.getElementById('targetIdInput');
const connectBtn = document.getElementById('connectBtn');
const selectedFilesPanel = document.getElementById('selectedFilesPanel');
const selectedFilesList = document.getElementById('selectedFilesList');
const selectedFilesCount = document.getElementById('selectedFilesCount');
const selectedTurboBadge = document.getElementById('selectedTurboBadge');
const addMoreFilesBtn = document.getElementById('addMoreFilesBtn');
const bundleZipBtn = document.getElementById('bundleZipBtn');
const sendReadyBtn = document.getElementById('sendReadyBtn');
const clearFilesBtn = document.getElementById('clearFilesBtn');
const zipBuildProgress = document.getElementById('zipBuildProgress');
const zipBuildStatus = document.getElementById('zipBuildStatus');
const zipBuildFill = document.getElementById('zipBuildFill');

const transferZone = document.getElementById('transferZone');
const transferTitle = document.getElementById('transferTitle');
const transferBadgeText = document.getElementById('transferBadgeText');
const transferChannelBadge = document.getElementById('transferChannelBadge');
const wakeLockBadge = document.getElementById('wakeLockBadge');
const queueWakeBadge = document.getElementById('queueWakeBadge');
const radarStatusText = document.getElementById('radarStatusText');
const fileTypeIcon = document.getElementById('fileTypeIcon');
const fileNameText = document.getElementById('fileNameText');
const fileSizeText = document.getElementById('fileSizeText');
const fileFormatBadge = document.getElementById('fileFormatBadge');
const batchCountBadge = document.getElementById('batchCountBadge');
const progressBarFill = document.getElementById('progressBarFill');
const progressPercent = document.getElementById('progressPercent');
const progressStatusLabel = document.getElementById('progressStatusLabel');
const overallProgressContainer = document.getElementById('overallProgressContainer');
const overallProgressPercent = document.getElementById('overallProgressPercent');
const overallProgressBarFill = document.getElementById('overallProgressBarFill');
const transferSpeedText = document.getElementById('transferSpeedText');
const transferredBytesText = document.getElementById('transferredBytesText');
const transferEtaText = document.getElementById('transferEtaText');

const incomingModal = document.getElementById('incomingModal');
const incomingModalTitle = document.getElementById('incomingModalTitle');
const incomingFileInfo = document.getElementById('incomingFileInfo');
const incomingSubText = document.getElementById('incomingSubText');
const incomingHeavyBanner = document.getElementById('incomingHeavyBanner');
const incomingDocIcon = document.getElementById('incomingDocIcon');
const acceptBtn = document.getElementById('acceptBtn');
const acceptDirectBtn = document.getElementById('acceptDirectBtn');
const declineBtn = document.getElementById('declineBtn');

const successModal = document.getElementById('successModal');
const successMsgText = document.getElementById('successMsgText');
const integrityVerifiedBadge = document.getElementById('integrityVerifiedBadge');
const savedFilesList = document.getElementById('savedFilesList');
const transferSummaryBox = document.getElementById('transferSummaryBox');
const sumTotalSize = document.getElementById('sumTotalSize');
const sumAvgSpeed = document.getElementById('sumAvgSpeed');
const sumTimeTaken = document.getElementById('sumTimeTaken');
const closeSuccessBtn = document.getElementById('closeSuccessBtn');
const downloadAgainBtn = document.getElementById('downloadAgainBtn');
const autoRefreshNotice = document.getElementById('autoRefreshNotice');
const autoRefreshText = document.getElementById('autoRefreshText');
const cancelAutoRefreshBtn = document.getElementById('cancelAutoRefreshBtn');

const refreshBtn = document.getElementById('refreshBtn');

const scanModal = document.getElementById('scanModal');
const scanVideo = document.getElementById('scanVideo');
const scanQrBtn = document.getElementById('scanQrBtn');
const closeScanBtn = document.getElementById('closeScanBtn');
const cancelTransferBtn = document.getElementById('cancelTransferBtn');
const toastContainer = document.getElementById('toastContainer');

// --- PeerJS / P2P Logic ---
const radarContainer = document.getElementById('radarAnimation');
const transferInfo = document.getElementById('transferInfo');
const methodIcons = document.querySelectorAll('.method-icon');
const methodLabel = document.getElementById('methodLabel');

// --- PeerJS / P2P State ---
let peer = null;
let currentConn = null;
let currentFiles = []; // Array to store multiple files to send
let receivedBlobs = []; // Array to store multiple received files
let incomingFiles = []; // Array to store incoming file metadata
let currentQrType = 'id';
let myPeerId = '';
let scanning = false;
let canvasElement = document.createElement("canvas");
let canvas = canvasElement.getContext("2d", { willReadFrequently: true });

// Chunk Streaming, Multi-Lane & Zero-OOM Disk Storage Constants
const CHUNK_SIZE = 240 * 1024; // 240 KB optimal WebRTC payload (fits safely inside 256 KB SCTP max-message-size)
const FALLBACK_SAFE_CHUNK_SIZE = 60 * 1024; // 60 KB safe ceiling when peer only negotiates 64 KB SCTP messages
const BUFFER_LOW_WATER = 1 * 1024 * 1024;  // 1 MB resume drain threshold per channel
const DISK_STREAM_THRESHOLD = 32 * 1024 * 1024; // 32 MB threshold to auto-stream to OPFS disk
const HEAVY_FILE_THRESHOLD = 50 * 1024 * 1024;  // 50 MB threshold for heavy-file/archive UX & Direct Save option
const BLOB_COMPACT_THRESHOLD = 16 * 1024 * 1024; // 16 MB in-memory Blob consolidation threshold
const DISK_WRITE_BATCH_BYTES = 4 * 1024 * 1024;  // 4 MB sequential write staging for disk throughput
const FLOW_ACK_INTERVAL_BYTES = 4 * 1024 * 1024; // Acknowledge receiver disk flush every 4 MB
const FRAME_MAGIC = 0x53574643; // 'SWFC' raw binary chunk frame magic
const FRAME_HEADER_SIZE = 20;
const OPFS_TEMP_PREFIX = 'sw-recv-';

const ARCHIVE_EXTENSIONS = new Set(['zip', 'rar', '7z', 'tar', 'gz', 'tgz', 'bz2', 'xz', 'iso', 'apk']);
const ARCHIVE_MIME_MAP = {
    zip: 'application/zip',
    rar: 'application/vnd.rar',
    '7z': 'application/x-7z-compressed',
    tar: 'application/x-tar',
    gz: 'application/gzip',
    tgz: 'application/gzip',
    bz2: 'application/x-bzip2',
    xz: 'application/x-xz',
    iso: 'application/x-iso9660-image',
    apk: 'application/vnd.android.package-archive'
};

const TRANSFER_PROFILES = {
    'Smart Connect': {
        maxLanes: 3,
        highWater: 4 * 1024 * 1024,
        lowWater: 1 * 1024 * 1024,
        readBlockSize: 4 * 1024 * 1024,
        heavyReadBlockSize: 8 * 1024 * 1024,
        maxChunkSize: 240 * 1024,
        inFlightLimit: 24 * 1024 * 1024,
        iceServers: [
            { urls: 'stun:stun.l.google.com:19302' },
            { urls: 'stun:stun1.l.google.com:19302' }
        ],
        iceCandidatePoolSize: 4
    },
    'Local Wi-Fi': {
        maxLanes: 4,
        highWater: 6 * 1024 * 1024,
        lowWater: 1536 * 1024,
        readBlockSize: 8 * 1024 * 1024,
        heavyReadBlockSize: 8 * 1024 * 1024,
        maxChunkSize: 240 * 1024,
        inFlightLimit: 32 * 1024 * 1024,
        iceServers: [],
        iceCandidatePoolSize: 2
    },
    'Global Link': {
        maxLanes: 2,
        highWater: 2 * 1024 * 1024,
        lowWater: 512 * 1024,
        readBlockSize: 4 * 1024 * 1024,
        heavyReadBlockSize: 4 * 1024 * 1024,
        maxChunkSize: 192 * 1024,
        inFlightLimit: 16 * 1024 * 1024,
        iceServers: [
            { urls: 'stun:stun.l.google.com:19302' },
            { urls: 'stun:stun1.l.google.com:19302' },
            { urls: 'stun:stun2.l.google.com:19302' },
            { urls: 'stun:stun.cloudflare.com:3478' }
        ],
        iceCandidatePoolSize: 6
    },
    'Bluetooth': {
        maxLanes: 1,
        highWater: 512 * 1024,
        lowWater: 128 * 1024,
        readBlockSize: 1 * 1024 * 1024,
        heavyReadBlockSize: 1 * 1024 * 1024,
        maxChunkSize: 60 * 1024,
        inFlightLimit: 4 * 1024 * 1024,
        iceServers: [],
        iceCandidatePoolSize: 1
    }
};

let activeTransferMode = 'Smart Connect';
let isTransferAborted = false;
let transferSessionId = '';
let incomingSessionId = '';
let fastLanes = []; // Parallel raw binary DataConnections (serialization: 'none')
let earlyChunkQueue = new Map(); // fileIndex -> [{ offset, payload, chunkIndex }]
let activePipelines = new Map(); // fileIndex -> ReceiveFilePipeline
let preopenedDirectSave = null; // { fileIndex, fileHandle, writable, name }

let receiverCapabilities = {
    swV2: false,
    supportsRawLanes: false,
    supportsWindowAck: false
};

let senderFlowState = {
    ackedBytesByFile: new Map(),
    verifiedFiles: new Map(),
    waiters: new Set()
};

function getActiveProfile() {
    return TRANSFER_PROFILES[activeTransferMode] || TRANSFER_PROFILES['Smart Connect'];
}

// Receiver State for Chunk Reassembly
let receiveState = {
    active: false,
    currentFileIndex: 0,
    currentChunks: [],
    receivedBytesForFile: 0
};

// Real-Time Speed & Telemetry Tracker
let metrics = {
    active: false,
    mode: 'receive', // 'send' or 'receive'
    startTime: 0,
    totalBytes: 0,
    transferredTotalBytes: 0,
    currentFileBytes: 0,
    currentFileSize: 0,
    lastCalcTime: 0,
    lastCalcBytes: 0,
    lastUiUpdateTime: 0,
    uiScheduled: false,
    speedSamples: [],
    currentSpeed: 0
};

// --- Streaming CRC32 & Archive Helpers ---
const CRC32_TABLE = (() => {
    const table = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
        let c = i;
        for (let k = 0; k < 8; k++) {
            c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
        }
        table[i] = c >>> 0;
    }
    return table;
})();

/** Incrementally update a running IEEE 802.3 CRC32 (init with 0xFFFFFFFF). */
function crc32Update(crc, data) {
    let c = crc >>> 0;
    const bytes = data instanceof Uint8Array ? data : new Uint8Array(data);
    for (let i = 0; i < bytes.length; i++) {
        c = CRC32_TABLE[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
    }
    return c >>> 0;
}

function crc32Finish(crc) {
    return (crc ^ 0xFFFFFFFF) >>> 0;
}

function crc32Compute(data) {
    return crc32Finish(crc32Update(0xFFFFFFFF, data));
}

function getFileExtension(filename) {
    if (!filename || typeof filename !== 'string') return '';
    const dot = filename.lastIndexOf('.');
    return dot > 0 ? filename.slice(dot + 1).toLowerCase() : '';
}

function isArchiveFile(filename) {
    return ARCHIVE_EXTENSIONS.has(getFileExtension(filename));
}

function getArchiveLabel(filename) {
    const ext = getFileExtension(filename);
    if (!ARCHIVE_EXTENSIONS.has(ext)) return '';
    return ext.toUpperCase();
}

function resolveFileMimeType(file) {
    if (!file) return 'application/octet-stream';
    if (file.type && file.type.trim()) return file.type;
    const ext = getFileExtension(file.name);
    return ARCHIVE_MIME_MAP[ext] || 'application/octet-stream';
}

/** Encode a raw binary transfer frame with a 20-byte header for multi-lane streaming. */
function encodeBinaryChunkFrame(fileIndex, chunkIndex, offset, payloadView) {
    const payload = payloadView instanceof Uint8Array ? payloadView : new Uint8Array(payloadView);
    const frame = new Uint8Array(FRAME_HEADER_SIZE + payload.byteLength);
    const view = new DataView(frame.buffer);
    view.setUint32(0, FRAME_MAGIC, false);
    view.setUint16(4, fileIndex & 0xFFFF, false);
    view.setUint16(6, 0, false);
    view.setUint32(8, chunkIndex >>> 0, false);
    view.setUint32(12, Math.floor(offset / 0x100000000) >>> 0, false);
    view.setUint32(16, offset >>> 0, false);
    frame.set(payload, FRAME_HEADER_SIZE);
    return frame.buffer;
}

/** Decode a raw binary transfer frame into metadata + zero-copy Uint8Array payload view. */
function decodeBinaryChunkFrame(ab) {
    if (!ab || ab.byteLength < FRAME_HEADER_SIZE) return null;
    const view = new DataView(ab);
    if (view.getUint32(0, false) !== FRAME_MAGIC) return null;
    const fileIndex = view.getUint16(4, false);
    const flags = view.getUint16(6, false);
    const chunkIndex = view.getUint32(8, false);
    const offsetHigh = view.getUint32(12, false);
    const offsetLow = view.getUint32(16, false);
    const offset = offsetHigh * 0x100000000 + offsetLow;
    const payload = new Uint8Array(ab, FRAME_HEADER_SIZE);
    return { fileIndex, flags, chunkIndex, offset, payload };
}

// Helper: Determine file icon by filename extension
function getFileIcon(filename) {
    if (!filename) return 'file-text';
    const ext = getFileExtension(filename);
    if (['pdf'].includes(ext)) return 'file-text';
    if (['doc', 'docx', 'txt', 'rtf', 'odt', 'pages', 'md', 'csv', 'xlsx', 'xls', 'pptx', 'ppt'].includes(ext)) return 'file-text';
    if (['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'bmp', 'ico', 'heic', 'tiff'].includes(ext)) return 'image';
    if (ARCHIVE_EXTENSIONS.has(ext)) return 'archive';
    if (['mp3', 'wav', 'flac', 'aac', 'ogg', 'm4a', 'wma', 'opus'].includes(ext)) return 'music';
    if (['mp4', 'mkv', 'mov', 'avi', 'webm', 'wmv', '3gp', 'flv'].includes(ext)) return 'video';
    if (['js', 'ts', 'html', 'css', 'json', 'py', 'java', 'c', 'cpp', 'cs', 'php', 'rb', 'go', 'rs', 'sh', 'xml', 'sql'].includes(ext)) return 'code-2';
    return 'file';
}

function formatSpeed(bytesPerSec) {
    if (!bytesPerSec || bytesPerSec <= 0 || !isFinite(bytesPerSec)) return '0 KB/s';
    if (bytesPerSec < 1024 * 1024) {
        return (bytesPerSec / 1024).toFixed(1) + ' KB/s';
    }
    return (bytesPerSec / (1024 * 1024)).toFixed(2) + ' MB/s';
}

function formatEta(seconds) {
    if (!seconds || seconds <= 0 || !isFinite(seconds)) return '--';
    if (seconds < 1) return '< 1s';
    if (seconds < 60) return `${Math.ceil(seconds)}s`;
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.ceil(seconds % 60);
    if (h > 0) return `${h}h ${m}m`;
    return `${m}m ${s}s`;
}

// --- Continuous Serial Numbering for Downloaded Files ---
const sessionDownloadedFiles = new Set();

function getDownloadedFilesHistory() {
    try {
        const stored = localStorage.getItem('sharewith-downloaded-files');
        return stored ? JSON.parse(stored) : [];
    } catch (e) {
        return [];
    }
}

function recordDownloadedFileName(filename) {
    if (!filename) return;
    sessionDownloadedFiles.add(filename.toLowerCase());
    try {
        const history = getDownloadedFilesHistory();
        if (!history.some(item => item.toLowerCase() === filename.toLowerCase())) {
            history.push(filename);
            if (history.length > 500) history.shift();
            localStorage.setItem('sharewith-downloaded-files', JSON.stringify(history));
        }
    } catch (e) {}
}

function isFileNameTaken(filename) {
    if (!filename) return false;
    const lower = filename.toLowerCase();
    if (sessionDownloadedFiles.has(lower)) return true;
    const history = getDownloadedFilesHistory();
    return history.some(item => item.toLowerCase() === lower);
}

/**
 * Returns a unique, serialized file name if a file with this name was already saved.
 * Automatically continues serial numbers:
 *   "document.pdf" -> if exists: "document (1).pdf" -> "document (2).pdf" -> "document (3).pdf"
 *   "report (1).pdf" -> if exists: "report (2).pdf"
 */
function getUniqueDownloadName(originalName) {
    if (!originalName) originalName = 'document';

    // If not taken, record and return as is
    if (!isFileNameTaken(originalName)) {
        recordDownloadedFileName(originalName);
        return originalName;
    }

    // Split base name and extension
    const dotIndex = originalName.lastIndexOf('.');
    let base = originalName;
    let ext = '';
    if (dotIndex > 0) {
        base = originalName.substring(0, dotIndex);
        ext = originalName.substring(dotIndex); // includes '.'
    }

    // Check if the base already has a serial number like "name (1)" or "name (2)"
    const serialMatch = base.match(/^(.*?)\s*\((\d+)\)$/);
    let cleanBase = base;
    let seq = 1;

    if (serialMatch) {
        cleanBase = serialMatch[1].trim();
        seq = parseInt(serialMatch[2], 10) + 1;
    }

    // Find the next available continuous serial number
    let candidate = '';
    while (true) {
        candidate = `${cleanBase} (${seq})${ext}`;
        if (!isFileNameTaken(candidate)) {
            recordDownloadedFileName(candidate);
            return candidate;
        }
        seq++;
    }
}

function startMetrics(mode, totalBytes, firstFileSize) {
    const now = performance.now();
    metrics = {
        active: true,
        mode: mode,
        startTime: now,
        totalBytes: totalBytes || 0,
        transferredTotalBytes: 0,
        currentFileBytes: 0,
        currentFileSize: firstFileSize || 0,
        lastCalcTime: now,
        lastCalcBytes: 0,
        lastUiUpdateTime: now,
        uiScheduled: false,
        speedSamples: [],
        currentSpeed: 0
    };
    updateMetricsUI();
}

function scheduleMetricsUI(force = false) {
    const now = performance.now();
    if (force || !metrics.lastUiUpdateTime || (now - metrics.lastUiUpdateTime) >= 80) {
        metrics.lastUiUpdateTime = now;
        metrics.uiScheduled = false;
        updateMetricsUI();
        return;
    }
    if (!metrics.uiScheduled) {
        metrics.uiScheduled = true;
        const raf = typeof requestAnimationFrame === 'function' ? requestAnimationFrame : (fn) => setTimeout(fn, 16);
        raf(() => {
            metrics.uiScheduled = false;
            metrics.lastUiUpdateTime = performance.now();
            if (metrics.active) updateMetricsUI();
        });
    }
}

function recordProgressBytes(bytesAdded) {
    if (!metrics.active) return;
    metrics.transferredTotalBytes += bytesAdded;
    metrics.currentFileBytes += bytesAdded;

    const now = performance.now();
    const elapsedSinceLast = (now - metrics.lastCalcTime) / 1000;
    
    // Update rolling average speed every ~150ms for smooth, accurate heavy-file telemetry
    if (elapsedSinceLast >= 0.15) {
        const bytesInInterval = metrics.transferredTotalBytes - metrics.lastCalcBytes;
        const instantSpeed = bytesInInterval / elapsedSinceLast;
        
        metrics.speedSamples.push(instantSpeed);
        if (metrics.speedSamples.length > 8) metrics.speedSamples.shift();
        
        const sum = metrics.speedSamples.reduce((a, b) => a + b, 0);
        metrics.currentSpeed = sum / metrics.speedSamples.length;
        
        metrics.lastCalcTime = now;
        metrics.lastCalcBytes = metrics.transferredTotalBytes;
    }
    
    scheduleMetricsUI(false);
}

function updateMetricsUI() {
    // Current file progress percentage
    const filePct = metrics.currentFileSize > 0
        ? Math.min(100, Math.round((metrics.currentFileBytes / metrics.currentFileSize) * 100))
        : 0;
    
    if (progressBarFill) progressBarFill.style.width = `${filePct}%`;
    if (progressPercent) progressPercent.textContent = `${filePct}%`;

    // Speed display
    if (transferSpeedText) {
        transferSpeedText.textContent = formatSpeed(metrics.currentSpeed);
    }
    
    // Transferred display
    if (transferredBytesText) {
        const currentBytesFormatted = formatBytes(metrics.transferredTotalBytes);
        const totalBytesFormatted = formatBytes(metrics.totalBytes);
        transferredBytesText.textContent = `${currentBytesFormatted} / ${totalBytesFormatted}`;
    }

    // Estimated remaining time (ETA)
    if (transferEtaText) {
        const remaining = Math.max(0, metrics.totalBytes - metrics.transferredTotalBytes);
        if (metrics.currentSpeed > 0 && remaining > 0) {
            const etaSec = remaining / metrics.currentSpeed;
            transferEtaText.textContent = formatEta(etaSec);
        } else if (remaining === 0 && metrics.transferredTotalBytes > 0) {
            transferEtaText.textContent = 'Done!';
        } else {
            transferEtaText.textContent = 'Estimating...';
        }
    }

    // Overall progress (for batch transfers)
    if (overallProgressBarFill && overallProgressPercent) {
        const overallPct = metrics.totalBytes > 0
            ? Math.min(100, Math.round((metrics.transferredTotalBytes / metrics.totalBytes) * 100))
            : filePct;
        overallProgressBarFill.style.width = `${overallPct}%`;
        overallProgressPercent.textContent = `${overallPct}%`;
    }
}

const CONNECTION_ID_KEY = 'sharewith-connection-id';
const CONNECTION_ID_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
let peerRetryTimer = null;
let unavailableIdRetries = 0;

function generateConnectionId() {
    let out = '';
    for (let i = 0; i < 6; i++) {
        out += CONNECTION_ID_ALPHABET.charAt(Math.floor(Math.random() * CONNECTION_ID_ALPHABET.length));
    }
    return out;
}

function isValidConnectionId(id) {
    return typeof id === 'string' && /^[A-Z0-9]{6}$/.test(id);
}

function saveTabConnectionId(id) {
    try {
        if (typeof sessionStorage !== 'undefined') sessionStorage.setItem(CONNECTION_ID_KEY, id);
    } catch (e) {}
}

function savePersistentConnectionId(id) {
    saveTabConnectionId(id);
    try {
        if (typeof localStorage !== 'undefined') localStorage.setItem(CONNECTION_ID_KEY, id);
    } catch (e) {}
}

function getStableConnectionId(forceNew = false) {
    if (forceNew) {
        const fresh = generateConnectionId();
        savePersistentConnectionId(fresh);
        return fresh;
    }

    const hashTargetId = typeof window !== 'undefined' && window.location
        ? extractPeerIdInput(window.location.hash)
        : '';

    if (isValidConnectionId(myPeerId) && myPeerId !== hashTargetId) {
        saveTabConnectionId(myPeerId);
        return myPeerId;
    }

    try {
        if (typeof sessionStorage !== 'undefined') {
            const tabId = sessionStorage.getItem(CONNECTION_ID_KEY);
            if (isValidConnectionId(tabId) && tabId !== hashTargetId) return tabId;
        }
    } catch (e) {}

    try {
        if (typeof localStorage !== 'undefined') {
            const storedId = localStorage.getItem(CONNECTION_ID_KEY);
            if (isValidConnectionId(storedId) && storedId !== hashTargetId) {
                saveTabConnectionId(storedId);
                return storedId;
            }
        }
    } catch (e) {}

    const created = generateConnectionId();
    if (hashTargetId) {
        // Opened a share link targeting another peer on the same browser: keep tab ID separate
        saveTabConnectionId(created);
    } else {
        savePersistentConnectionId(created);
    }
    return created;
}

function schedulePeerRetry(delayMs, preferReconnect = true) {
    if (peerRetryTimer) {
        clearTimeout(peerRetryTimer);
        peerRetryTimer = null;
    }
    peerRetryTimer = setTimeout(() => {
        peerRetryTimer = null;
        if (preferReconnect && peer && !peer.destroyed && peer.disconnected) {
            try {
                peer.reconnect();
                return;
            } catch (e) {}
        }
        if (peer && !peer.destroyed) {
            try { peer.destroy(); } catch (e) {}
        }
        initPeer(false);
    }, delayMs);
}

// Initialize Peer (reuses persistent Connection ID; never auto-changes on reloads/retries)
function initPeer(forceNewId = false) {
    if (peerRetryTimer) {
        clearTimeout(peerRetryTimer);
        peerRetryTimer = null;
    }
    if (forceNewId) {
        unavailableIdRetries = 0;
    }

    const customId = getStableConnectionId(forceNewId);
    myPeerId = customId;
    if (myIdEl) myIdEl.textContent = customId;
    updateQR();

    if (typeof Peer === 'undefined') {
        if (statusDot) statusDot.className = 'status-dot offline';
        if (statusText) statusText.textContent = 'P2P Library Offline';
        return;
    }

    const profile = getActiveProfile();
    
    peer = new Peer(customId, {
        debug: 1,
        config: {
            iceServers: profile.iceServers,
            iceCandidatePoolSize: profile.iceCandidatePoolSize
        }
    });

    peer.on('open', (id) => {
        unavailableIdRetries = 0;
        myPeerId = id;
        saveTabConnectionId(id);
        if (myIdEl) myIdEl.textContent = id;
        statusDot.className = 'status-dot online';
        statusText.textContent = '';
        if (refreshBtn) refreshBtn.classList.remove('spinning');
        updateQR();
    });

    peer.on('disconnected', () => {
        if (!peer || peer.destroyed) return;
        statusDot.className = 'status-dot offline';
        statusText.textContent = 'Reconnecting...';
        schedulePeerRetry(2000, true);
    });

    peer.on('error', (err) => {
        console.error('Peer error:', err);
        if (refreshBtn) refreshBtn.classList.remove('spinning');
        if (err.type === 'peer-unavailable') {
            showToast("Device not found. Please verify the Connection ID or QR code.", "error");
            if (transferZone) transferZone.classList.add('hidden');
            if (radarContainer) radarContainer.classList.add('hidden');
            return;
        }
        if (err.type === 'unavailable-id') {
            unavailableIdRetries++;
            if (peer && !peer.destroyed) {
                try { peer.destroy(); } catch (e) {}
            }
            if (unavailableIdRetries <= 1) {
                statusDot.className = 'status-dot offline';
                statusText.textContent = 'Reclaiming ID...';
                schedulePeerRetry(800, false);
                return;
            }
            // Active collision (e.g. another browser tab/device holds this ID): keep primary ID in localStorage,
            // assign a separate tab-scoped ID in sessionStorage only.
            unavailableIdRetries = 0;
            const tabFallbackId = generateConnectionId();
            myPeerId = tabFallbackId;
            saveTabConnectionId(tabFallbackId);
            if (myIdEl) myIdEl.textContent = tabFallbackId;
            if (statusDot) statusDot.className = 'status-dot offline';
            if (statusText) statusText.textContent = 'Assigning new ID...';
            updateQR();
            showToast('Connection ID already in use — assigned a new ID for this tab.');
            schedulePeerRetry(300, false);
            return;
        }
        statusDot.className = 'status-dot offline';
        statusText.textContent = 'Offline (Retry in 5s)';
        schedulePeerRetry(5000, true);
    });

    // Handle Incoming Connection (route fast binary lanes separately from primary control channel)
    peer.on('connection', (conn) => {
        if (conn && conn.metadata && conn.metadata.role === 'fast-lane') {
            registerIncomingFastLane(conn);
            return;
        }
        handleConnection(conn);
    });
}

// Refresh P2P Connection (only generates a new ID when explicitly requested)
function refreshConnection(regenerateId = true) {
    if (peerRetryTimer) {
        clearTimeout(peerRetryTimer);
        peerRetryTimer = null;
    }
    clearPostDownloadRefreshTimers();
    if (refreshBtn) refreshBtn.classList.add('spinning');
    if (statusDot) statusDot.className = 'status-dot offline';
    if (statusText) statusText.textContent = regenerateId ? 'Refreshing ID & server...' : 'Reconnecting server...';
    showToast(regenerateId ? 'Refreshing Connection & ID...' : 'Reconnecting...');

    if (metrics.active) {
        isTransferAborted = true;
        metrics.active = false;
        abortActivePipelines();
        releaseScreenWakeLock();
    }
    closeFastLanes();
    incomingSessionId = '';

    if (currentConn) {
        try { currentConn.close(); } catch (e) {}
        currentConn = null;
    }

    if (peer && !peer.destroyed) {
        try { peer.destroy(); } catch (e) {}
        peer = null;
    }

    setTimeout(() => {
        initPeer(Boolean(regenerateId));
        setTimeout(() => {
            if (refreshBtn) refreshBtn.classList.remove('spinning');
        }, 1200);
    }, 300);
}

if (refreshBtn) {
    refreshBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        refreshConnection(true);
    });
}

// --- Fast Multi-Lane Binary Transport Helpers ---
function generateSessionId() {
    return Math.random().toString(36).slice(2, 10).toUpperCase();
}

function getOptimalChunkSize(conn, isRawLane = false, profileCap = CHUNK_SIZE) {
    const rawLimit = conn && conn.peerConnection && conn.peerConnection.sctp
        ? conn.peerConnection.sctp.maxMessageSize
        : 0;
    const overhead = isRawLane ? FRAME_HEADER_SIZE : 256;
    if (rawLimit && Number.isFinite(rawLimit) && rawLimit > 16384) {
        const capped = Math.min(rawLimit - overhead, profileCap);
        return Math.max(16 * 1024, capped);
    }
    return Math.min(FALLBACK_SAFE_CHUNK_SIZE, profileCap);
}

function wakeSendWaiters() {
    senderFlowState.waiters.forEach(fn => {
        try { fn(); } catch (e) {}
    });
}

function updateChannelBadgeUI(text) {
    if (!transferChannelBadge) return;
    if (text) {
        transferChannelBadge.textContent = text;
        transferChannelBadge.classList.remove('hidden');
    } else {
        transferChannelBadge.classList.add('hidden');
    }
}

function closeFastLanes() {
    fastLanes.forEach(lane => {
        lane.closed = true;
        lane.open = false;
        if (lane.conn) {
            try { lane.conn.close(); } catch (e) {}
        }
    });
    fastLanes = [];
    wakeSendWaiters();
}

function openFastLanes(targetPeerId, sessionId, laneCount) {
    if (!peer || peer.destroyed || !targetPeerId || laneCount <= 0) return;
    closeFastLanes();
    const profile = getActiveProfile();

    for (let idx = 0; idx < laneCount; idx++) {
        try {
            const laneConn = peer.connect(targetPeerId, {
                reliable: true,
                serialization: 'none',
                metadata: { role: 'fast-lane', sessionId, laneIndex: idx }
            });
            const laneObj = {
                conn: laneConn,
                dc: null,
                open: false,
                closed: false
            };
            fastLanes.push(laneObj);

            laneConn.on('open', () => {
                if (laneObj.closed || isTransferAborted) {
                    try { laneConn.close(); } catch (e) {}
                    return;
                }
                const dc = laneConn.dataChannel;
                laneObj.dc = dc || null;
                if (dc) {
                    try {
                        dc.binaryType = 'arraybuffer';
                        dc.bufferedAmountLowThreshold = profile.lowWater;
                        dc.onbufferedamountlow = () => wakeSendWaiters();
                    } catch (e) {}
                }
                laneObj.open = true;
                const openCount = fastLanes.filter(l => l.open).length;
                if (metrics.active && metrics.mode === 'send') {
                    updateChannelBadgeUI(`${openCount}× Raw Turbo`);
                }
                wakeSendWaiters();
            });

            laneConn.on('close', () => {
                laneObj.open = false;
                laneObj.closed = true;
                wakeSendWaiters();
            });

            laneConn.on('error', () => {
                laneObj.open = false;
                laneObj.closed = true;
                wakeSendWaiters();
            });
        } catch (e) {
            console.warn('Fast lane setup skipped:', e);
        }
    }
}

function registerIncomingFastLane(conn) {
    const laneSession = conn.metadata && conn.metadata.sessionId;
    if (incomingSessionId && laneSession && laneSession !== incomingSessionId) {
        try { conn.close(); } catch (e) {}
        return;
    }

    const laneObj = {
        conn,
        dc: null,
        open: false,
        closed: false
    };
    fastLanes.push(laneObj);

    const setupChannel = () => {
        laneObj.open = true;
        const dc = conn.dataChannel;
        laneObj.dc = dc || null;
        if (dc) {
            try { dc.binaryType = 'arraybuffer'; } catch (e) {}
        }
        const openCount = fastLanes.filter(l => l.open).length;
        if (metrics.active && metrics.mode === 'receive') {
            const activeStorage = Array.from(activePipelines.values()).some(p => p.storageMode !== 'chunked-blob');
            updateChannelBadgeUI(`${openCount}× Raw Turbo${activeStorage ? ' • Disk Stream' : ''}`);
        }
    };

    if (conn.open) {
        setupChannel();
    } else {
        conn.on('open', setupChannel);
    }

    const dispatchFrame = (ab) => {
        const frame = decodeBinaryChunkFrame(ab);
        if (frame) {
            handleIncomingChunkPayload(frame.fileIndex, frame.offset, frame.payload);
        }
    };

    conn.on('data', (raw) => {
        if (isTransferAborted || !raw) return;
        if (raw instanceof ArrayBuffer) {
            dispatchFrame(raw);
        } else if (ArrayBuffer.isView(raw)) {
            dispatchFrame(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength));
        } else if (typeof Blob !== 'undefined' && raw instanceof Blob) {
            raw.arrayBuffer().then(ab => {
                if (!isTransferAborted) dispatchFrame(ab);
            }).catch(() => {});
        }
    });

    conn.on('close', () => {
        laneObj.open = false;
        laneObj.closed = true;
    });

    conn.on('error', () => {
        laneObj.open = false;
        laneObj.closed = true;
    });
}

// --- Zero-OOM Receiver Disk Streaming & Reassembly Pipeline ---
function canUseOpfsWritable() {
    return typeof navigator !== 'undefined' &&
        navigator.storage &&
        typeof navigator.storage.getDirectory === 'function' &&
        typeof FileSystemFileHandle !== 'undefined' &&
        FileSystemFileHandle.prototype &&
        typeof FileSystemFileHandle.prototype.createWritable === 'function';
}

async function cleanupStaleOpfsFiles() {
    if (!canUseOpfsWritable()) return;
    try {
        const root = await navigator.storage.getDirectory();
        const toDelete = [];
        const now = Date.now();
        for await (const [name] of root.entries()) {
            if (name.startsWith(OPFS_TEMP_PREFIX)) {
                const match = name.match(/^sw-recv-(\d+)-/);
                if (!match || (now - Number(match[1])) > 60000) {
                    toDelete.push(name);
                }
            }
        }
        for (const name of toDelete) {
            try { await root.removeEntry(name); } catch (e) {}
        }
    } catch (e) {}
}

function scheduleOpfsFileRemoval(opfsFileName, delayMs = 120000) {
    if (!opfsFileName || !canUseOpfsWritable()) return;
    setTimeout(async () => {
        try {
            const root = await navigator.storage.getDirectory();
            await root.removeEntry(opfsFileName);
        } catch (e) {}
    }, delayMs);
}

function abortActivePipelines() {
    activePipelines.forEach(pipeline => {
        pipeline.aborted = true;
        if (pipeline.writable) {
            try { pipeline.writable.abort(); } catch (e) {}
        }
        if (pipeline.opfsFileName) {
            scheduleOpfsFileRemoval(pipeline.opfsFileName, 100);
        }
    });
    activePipelines.clear();
    earlyChunkQueue.clear();
    if (preopenedDirectSave && preopenedDirectSave.writable) {
        try { preopenedDirectSave.writable.abort(); } catch (e) {}
    }
    preopenedDirectSave = null;
}

function createReceivePipeline(data) {
    const fileIndex = data.index || 0;
    const expectedSize = Number(data.size) || 0;
    const meta = incomingFiles[fileIndex] || {};
    const mimeType = data.mimeType || meta.mimeType || meta.type || resolveFileMimeType({ name: data.name });
    const useDirect = preopenedDirectSave && preopenedDirectSave.fileIndex === fileIndex;
    const useOpfs = !useDirect && expectedSize >= DISK_STREAM_THRESHOLD && canUseOpfsWritable();

    const pipeline = {
        fileIndex,
        name: data.name,
        expectedSize,
        mimeType,
        storageMode: useDirect ? 'direct-handle' : (useOpfs ? 'opfs' : 'chunked-blob'),
        pendingChunks: new Map(),
        nextContiguousOffset: 0,
        sequentialReceiveCursor: 0,
        receivedTotalBytes: 0,
        lastAckSent: 0,
        stagingChunks: [],
        stagingBytes: 0,
        consolidatedBlobs: [],
        crc32: 0xFFFFFFFF,
        computeCrc: data.checksumMode === 'crc32' || expectedSize > 0,
        streamEndMeta: null,
        finalizing: false,
        finalized: false,
        aborted: false,
        opfsFileName: null,
        opfsHandle: null,
        directSavedName: useDirect ? preopenedDirectSave.name : null,
        writable: useDirect ? preopenedDirectSave.writable : null,
        storageReadyPromise: Promise.resolve(),
        writeQueue: Promise.resolve()
    };

    if (useDirect) {
        preopenedDirectSave = null;
    } else if (useOpfs) {
        const safeName = (data.name || 'file').replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 64);
        const opfsName = `${OPFS_TEMP_PREFIX}${Date.now()}-${fileIndex}-${safeName}`;
        pipeline.opfsFileName = opfsName;
        pipeline.storageReadyPromise = (async () => {
            try {
                const root = await navigator.storage.getDirectory();
                const handle = await root.getFileHandle(opfsName, { create: true });
                const writable = await handle.createWritable();
                if (pipeline.aborted) {
                    try { await writable.abort(); } catch (e) {}
                    try { await root.removeEntry(opfsName); } catch (e) {}
                    return;
                }
                pipeline.opfsHandle = handle;
                pipeline.writable = writable;
            } catch (err) {
                console.warn('OPFS unavailable for this transfer, falling back to chunked Blob:', err);
                pipeline.storageMode = 'chunked-blob';
                pipeline.opfsFileName = null;
                pipeline.opfsHandle = null;
                pipeline.writable = null;
            }
        })();
    }

    return pipeline;
}

function flushPipelineStaging(pipeline, forceAll = false) {
    if (pipeline.stagingChunks.length === 0) return;

    if (pipeline.storageMode === 'chunked-blob') {
        if (forceAll || pipeline.stagingBytes >= BLOB_COMPACT_THRESHOLD) {
            pipeline.consolidatedBlobs.push(new Blob(pipeline.stagingChunks));
            pipeline.stagingChunks = [];
            pipeline.stagingBytes = 0;
            if (pipeline.fileIndex === receiveState.currentFileIndex) {
                receiveState.currentChunks = [];
            }
        }
        return;
    }

    if (forceAll || pipeline.stagingBytes >= DISK_WRITE_BATCH_BYTES) {
        const batchBlob = new Blob(pipeline.stagingChunks);
        pipeline.stagingChunks = [];
        pipeline.stagingBytes = 0;
        if (pipeline.fileIndex === receiveState.currentFileIndex) {
            receiveState.currentChunks = [];
        }

        pipeline.writeQueue = pipeline.writeQueue.then(async () => {
            await pipeline.storageReadyPromise;
            if (pipeline.aborted) return;
            if (pipeline.storageMode !== 'chunked-blob' && pipeline.writable) {
                await pipeline.writable.write(batchBlob);
            } else {
                pipeline.consolidatedBlobs.push(batchBlob);
            }
        }).catch(err => {
            console.error('Disk stream write failed:', err);
            pipeline.aborted = true;
            isTransferAborted = true;
            showToast('Disk write failed (insufficient space or permission error).', 'error');
            if (currentConn && currentConn.open) {
                try { currentConn.send({ type: 'cancel' }); } catch (e) {}
            }
            transferZone.classList.add('hidden');
        });
    }
}

function handleIncomingChunkPayload(fileIndex, offset, rawData) {
    if (isTransferAborted) return;

    let payload = rawData;
    if (payload instanceof ArrayBuffer) {
        payload = new Uint8Array(payload);
    } else if (ArrayBuffer.isView(payload)) {
        payload = new Uint8Array(payload.buffer, payload.byteOffset, payload.byteLength);
    } else if (!payload) {
        return;
    }

    const pipeline = activePipelines.get(fileIndex);
    if (!pipeline) {
        // Buffer early fast-lane chunks arriving ahead of stream-start
        if (!earlyChunkQueue.has(fileIndex)) earlyChunkQueue.set(fileIndex, []);
        earlyChunkQueue.get(fileIndex).push({ offset, payload });
        return;
    }
    if (pipeline.aborted || pipeline.finalized) return;

    const byteLen = payload.byteLength || payload.size || 0;
    const chunkOffset = (typeof offset === 'number' && Number.isFinite(offset))
        ? offset
        : pipeline.sequentialReceiveCursor;
    pipeline.sequentialReceiveCursor = Math.max(pipeline.sequentialReceiveCursor, chunkOffset + byteLen);

    // Ignore duplicate chunks already committed
    if (chunkOffset < pipeline.nextContiguousOffset || pipeline.pendingChunks.has(chunkOffset)) {
        return;
    }

    pipeline.receivedTotalBytes += byteLen;
    if (fileIndex === receiveState.currentFileIndex) {
        receiveState.receivedBytesForFile = pipeline.receivedTotalBytes;
    }
    recordProgressBytes(byteLen);

    pipeline.pendingChunks.set(chunkOffset, payload);

    // Drain contiguous in-order chunks
    while (pipeline.pendingChunks.has(pipeline.nextContiguousOffset)) {
        const nextChunk = pipeline.pendingChunks.get(pipeline.nextContiguousOffset);
        pipeline.pendingChunks.delete(pipeline.nextContiguousOffset);
        const len = nextChunk.byteLength || nextChunk.size || 0;
        pipeline.nextContiguousOffset += len;

        if (pipeline.computeCrc && nextChunk instanceof Uint8Array) {
            pipeline.crc32 = crc32Update(pipeline.crc32, nextChunk);
        }
        pipeline.stagingChunks.push(nextChunk);
        pipeline.stagingBytes += len;

        if (pipeline.storageMode === 'chunked-blob' && pipeline.consolidatedBlobs.length === 0 && fileIndex === receiveState.currentFileIndex) {
            receiveState.currentChunks = pipeline.stagingChunks;
        }
    }

    flushPipelineStaging(pipeline, false);

    // Send receiver disk-commit flow-ack backpressure signal every 4 MB
    if (currentConn && currentConn.open && (pipeline.nextContiguousOffset - pipeline.lastAckSent) >= FLOW_ACK_INTERVAL_BYTES) {
        pipeline.lastAckSent = pipeline.nextContiguousOffset;
        try {
            currentConn.send({
                type: 'flow-ack',
                fileIndex: pipeline.fileIndex,
                ackedBytes: pipeline.nextContiguousOffset
            });
        } catch (e) {}
    }

    if (pipeline.streamEndMeta) {
        maybeFinalizePipeline(pipeline);
    }
}

function triggerBrowserDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 30000);
}

function completeBatchSuccessUI(lastUniqueName, lastWasRenamed, anyMismatch) {
    const totalCount = incomingFiles.length || 1;
    const totalDurationSec = Math.max(0.1, (performance.now() - metrics.startTime) / 1000);
    const avgSpeed = metrics.transferredTotalBytes / totalDurationSec;
    const allDirect = receivedBlobs.length > 0 && receivedBlobs.every(b => b.savedDirectly);
    const allVerified = receivedBlobs.length > 0 && receivedBlobs.every(b => b.verified);

    metrics.active = false;
    updateMetricsUI();
    releaseScreenWakeLock();

    if (currentConn && currentConn.open) {
        try { currentConn.send({ type: 'batch-complete' }); } catch (e) {}
    }

    const msg = anyMismatch
        ? `Transfer finished with integrity warning — please verify the saved file.`
        : totalCount > 1
            ? `${totalCount} File(s) received and ${allDirect ? 'saved directly to disk' : 'downloaded'} successfully!`
            : lastWasRenamed
                ? `Saved as "${lastUniqueName}" (numbered sequentially)`
                : allDirect
                    ? `"${lastUniqueName}" saved directly to disk!`
                    : `${isArchiveFile(lastUniqueName) ? 'Archive' : 'File'} received and saved successfully!`;

    setTimeout(() => {
        showSuccess(
            msg,
            true,
            metrics.transferredTotalBytes,
            avgSpeed,
            totalDurationSec,
            allVerified && !anyMismatch
        );
        transferZone.classList.add('hidden');
        updateChannelBadgeUI('');
    }, 350);
}

function maybeFinalizePipeline(pipeline) {
    if (!pipeline || pipeline.aborted || pipeline.finalizing || pipeline.finalized || !pipeline.streamEndMeta) {
        return;
    }

    const endData = pipeline.streamEndMeta;
    const expectedSize = typeof endData.size === 'number' ? endData.size : pipeline.expectedSize;

    // Wait until all bytes up to expectedSize have arrived across parallel lanes
    if (expectedSize > 0 && pipeline.nextContiguousOffset < expectedSize) {
        return;
    }

    pipeline.finalizing = true;

    // Fast synchronous completion path for small/medium Blob files & synchronous tests
    if (pipeline.storageMode === 'chunked-blob' && pipeline.pendingChunks.size === 0) {
        pipeline.finalized = true;
        const uniqueName = getUniqueDownloadName(endData.name);
        const wasRenamed = uniqueName !== endData.name;
        const allParts = pipeline.consolidatedBlobs.length > 0
            ? [...pipeline.consolidatedBlobs, ...pipeline.stagingChunks]
            : pipeline.stagingChunks;
        const blob = new Blob(allParts, { type: pipeline.mimeType || 'application/octet-stream' });

        // Free intermediate chunk arrays immediately
        pipeline.consolidatedBlobs = [];
        pipeline.stagingChunks = [];
        pipeline.stagingBytes = 0;
        receiveState.currentChunks = [];

        const sizeOk = expectedSize === 0 || blob.size === expectedSize;
        const computedCrc = crc32Finish(pipeline.crc32);
        const crcOk = endData.checksum === undefined || computedCrc === endData.checksum;
        const verified = sizeOk && crcOk;

        if (!verified) {
            showToast(`Integrity warning on "${uniqueName}" — file may be incomplete.`, 'error', true);
        }

        receivedBlobs.push({
            name: uniqueName,
            originalName: endData.name,
            blob: blob,
            size: blob.size,
            wasRenamed: wasRenamed,
            verified: verified
        });

        triggerBrowserDownload(blob, uniqueName);
        showToast(
            wasRenamed
                ? `Downloaded "${uniqueName}" (filename already exists)`
                : `Downloaded "${uniqueName}" (${formatBytes(blob.size)})`,
            'info',
            true
        );

        if (currentConn && currentConn.open) {
            try {
                currentConn.send({
                    type: 'file-verified',
                    index: pipeline.fileIndex,
                    ok: verified,
                    size: blob.size
                });
            } catch (e) {}
        }

        activePipelines.delete(pipeline.fileIndex);
        const totalCount = incomingFiles.length || 1;
        if (receivedBlobs.length >= totalCount && activePipelines.size === 0) {
            const anyMismatch = receivedBlobs.some(b => !b.verified);
            completeBatchSuccessUI(uniqueName, wasRenamed, anyMismatch);
        }
        return;
    }

    // Async Disk-Backed Finalization (OPFS / Direct File System Access)
    (async () => {
        try {
            await pipeline.storageReadyPromise;
            flushPipelineStaging(pipeline, true);
            await pipeline.writeQueue;
            if (pipeline.aborted) return;

            let savedBlob = null;
            let savedName = getUniqueDownloadName(endData.name);
            let wasRenamed = savedName !== endData.name;
            let finalSize = pipeline.nextContiguousOffset;

            if (pipeline.storageMode === 'direct-handle' && pipeline.writable) {
                await pipeline.writable.close();
                savedName = pipeline.directSavedName || endData.name;
                wasRenamed = false;
            } else if (pipeline.storageMode === 'opfs' && pipeline.writable && pipeline.opfsHandle) {
                await pipeline.writable.close();
                const diskFile = await pipeline.opfsHandle.getFile();
                savedBlob = diskFile;
                finalSize = diskFile.size;
                triggerBrowserDownload(diskFile, savedName);
            } else {
                const allParts = [...pipeline.consolidatedBlobs, ...pipeline.stagingChunks];
                savedBlob = new Blob(allParts, { type: pipeline.mimeType || 'application/octet-stream' });
                pipeline.consolidatedBlobs = [];
                pipeline.stagingChunks = [];
                pipeline.stagingBytes = 0;
                finalSize = savedBlob.size;
                triggerBrowserDownload(savedBlob, savedName);
            }

            receiveState.currentChunks = [];
            pipeline.finalized = true;

            const sizeOk = expectedSize === 0 || finalSize === expectedSize;
            const computedCrc = crc32Finish(pipeline.crc32);
            const crcOk = endData.checksum === undefined || computedCrc === endData.checksum;
            const verified = sizeOk && crcOk;

            if (!verified) {
                showToast(`Archive integrity mismatch on "${savedName}"!`, 'error', true);
            } else {
                showToast(
                    wasRenamed
                        ? `Downloaded "${savedName}" (filename already exists)`
                        : `Downloaded "${savedName}" (${formatBytes(finalSize)})`,
                    'info',
                    true
                );
            }

            receivedBlobs.push({
                name: savedName,
                originalName: endData.name,
                blob: savedBlob,
                size: finalSize,
                wasRenamed: wasRenamed,
                verified: verified,
                savedDirectly: pipeline.storageMode === 'direct-handle',
                opfsFileName: pipeline.opfsFileName
            });

            if (currentConn && currentConn.open) {
                try {
                    currentConn.send({
                        type: 'file-verified',
                        index: pipeline.fileIndex,
                        ok: verified,
                        size: finalSize
                    });
                } catch (e) {}
            }

            activePipelines.delete(pipeline.fileIndex);
            const totalCount = incomingFiles.length || 1;
            if (receivedBlobs.length >= totalCount && activePipelines.size === 0) {
                const anyMismatch = receivedBlobs.some(b => !b.verified);
                completeBatchSuccessUI(savedName, wasRenamed, anyMismatch);
            }
        } catch (err) {
            console.error('Failed finalizing disk stream:', err);
            showToast(`Error saving "${endData.name}": ${err.message || err}`, 'error');
        }
    })();
}

function sendMetadataBatch(conn) {
    if (!conn || !conn.open || currentFiles.length === 0) return;
    transferSessionId = generateSessionId();
    const totalSize = currentFiles.reduce((acc, f) => acc + (f.size || 0), 0);

    try {
        conn.send({
            type: 'metadata-batch',
            protocol: 'sw-v2',
            sessionId: transferSessionId,
            files: currentFiles.map(f => ({
                name: f.name,
                size: f.size,
                type: resolveFileMimeType(f),
                isArchive: isArchiveFile(f.name)
            }))
        });
    } catch (err) {
        console.error('Failed to send metadata batch:', err);
        showToast("Connection lost while sending transfer request. Please reconnect.", "error");
        if (transferZone) transferZone.classList.add('hidden');
        return;
    }

    // Proactively open parallel raw binary lanes while receiver reviews the transfer modal
    const profile = getActiveProfile();
    if (totalSize >= 1024 * 1024 && profile.maxLanes > 1 && conn.peer) {
        const desiredLanes = totalSize >= 25 * 1024 * 1024
            ? profile.maxLanes
            : Math.min(2, profile.maxLanes);
        openFastLanes(conn.peer, transferSessionId, desiredLanes);
    }

    showToast(`Connected! Sending transfer request for ${currentFiles.length} file(s)...`);
}

function handleConnection(conn, options = {}) {
    if (!conn) return;
    if (metrics.active && currentConn && currentConn.open && currentConn !== conn) {
        try { conn.close(); } catch (e) {}
        return;
    }
    const prevConn = currentConn;
    currentConn = conn;
    if (prevConn && prevConn !== conn) {
        try { prevConn.close(); } catch (e) {}
    }

    const connRole = options.role || '';
    let connectTimer = null;
    const clearConnectTimer = () => {
        if (connectTimer) {
            clearTimeout(connectTimer);
            connectTimer = null;
        }
    };

    const failPendingConnect = (msg) => {
        clearConnectTimer();
        if (conn !== currentConn || conn.open || isTransferAborted) return;
        try { conn.close(); } catch (e) {}
        currentConn = null;
        closeFastLanes();
        if (transferZone) transferZone.classList.add('hidden');
        if (radarContainer) radarContainer.classList.add('hidden');
        if (currentFiles.length === 0) releaseScreenWakeLock();
        showToast(msg, "error");
    };

    if (connRole === 'send' || connRole === 'receive') {
        connectTimer = setTimeout(() => {
            failPendingConnect("Connection timed out. Ensure both devices are online or try Global Link mode.");
        }, 15000);
    }

    if (typeof conn.on === 'function') {
        conn.on('iceStateChanged', (state) => {
            if (conn !== currentConn || isTransferAborted) return;
            if (state === 'failed') {
                if (!conn.open) {
                    failPendingConnect("P2P connection blocked by network/firewall. Try Global Link mode.");
                } else if (metrics.active) {
                    isTransferAborted = true;
                    metrics.active = false;
                    wakeSendWaiters();
                    closeFastLanes();
                    abortActivePipelines();
                    releaseScreenWakeLock();
                    transferZone.classList.add('hidden');
                    updateChannelBadgeUI('');
                    showToast("P2P link failed during transfer.", "error");
                }
            }
        });
    }

    const handleOpen = () => {
        clearConnectTimer();
        if (conn !== currentConn) return;
        if (radarContainer) radarContainer.classList.add('hidden');
        if (connRole === 'send') {
            if (transferInfo) transferInfo.classList.remove('hidden');
            transferTitle.textContent = "Requesting Access from Peer...";
            if (transferBadgeText) transferBadgeText.textContent = "Connecting";
            if (progressStatusLabel) progressStatusLabel.textContent = "Waiting for approval...";
        } else if (connRole === 'receive') {
            if (transferInfo) transferInfo.classList.remove('hidden');
            transferTitle.textContent = "Connected to Host";
            if (transferBadgeText) transferBadgeText.textContent = "Ready";
            if (progressStatusLabel) progressStatusLabel.textContent = "Waiting for sender to push files...";
        }
        renderSelectedFilesPanel();
        
        // If we have files ready to send, initiate the metadata exchange
        if (currentFiles.length > 0) {
            sendMetadataBatch(conn);
        }
    };

    if (conn.open) {
        handleOpen();
    } else {
        conn.on('open', handleOpen);
    }

    conn.on('data', (data) => {
        if (conn !== currentConn || !data) return;

        if (data.type === 'metadata-batch') {
            // Sender sent batch metadata, ask for acceptance
            incomingFiles = data.files || [];
            incomingSessionId = data.sessionId || '';
            const totalSize = incomingFiles.reduce((acc, f) => acc + (f.size || 0), 0);
            const firstFile = incomingFiles[0] || { name: 'File' };
            const names = incomingFiles.map(f => f.name).join(', ');
            const hasArchive = incomingFiles.some(f => f.isArchive || isArchiveFile(f.name));
            const isHeavy = totalSize >= HEAVY_FILE_THRESHOLD;

            if (incomingModalTitle) {
                if (hasArchive && isHeavy) {
                    incomingModalTitle.textContent = 'Incoming Heavy Archive';
                } else if (hasArchive) {
                    incomingModalTitle.textContent = 'Incoming Archive';
                } else if (isHeavy) {
                    incomingModalTitle.textContent = 'Incoming Heavy File';
                } else {
                    incomingModalTitle.textContent = incomingFiles.length > 1 ? 'Incoming Files' : 'Incoming File';
                }
            }
            
            incomingFileInfo.textContent = incomingFiles.length > 1
                ? `${incomingFiles.length} Files: ${names.length > 36 ? names.substring(0, 33) + '...' : names} (${formatBytes(totalSize)})`
                : `"${firstFile.name}" (${formatBytes(totalSize)})`;

            if (incomingSubText) {
                const archiveTag = getArchiveLabel(firstFile.name);
                incomingSubText.textContent = archiveTag
                    ? `${archiveTag} Archive • Turbo Multi-Lane P2P`
                    : 'High-Speed Peer-to-Peer Transfer';
            }

            if (incomingHeavyBanner) {
                if (isHeavy || (hasArchive && totalSize >= 10 * 1024 * 1024)) {
                    const diskCapable = canUseOpfsWritable();
                    incomingHeavyBanner.textContent = diskCapable
                        ? `Heavy Transfer (${formatBytes(totalSize)}) — Zero-RAM Disk Streaming & CRC32 Verification Active`
                        : `Heavy Transfer (${formatBytes(totalSize)}) — Chunked Streaming & CRC32 Verification Active`;
                    incomingHeavyBanner.classList.remove('hidden');
                } else {
                    incomingHeavyBanner.classList.add('hidden');
                }
            }

            if (acceptDirectBtn) {
                if (incomingFiles.length === 1 && totalSize >= HEAVY_FILE_THRESHOLD && 'showSaveFilePicker' in window) {
                    acceptDirectBtn.classList.remove('hidden');
                } else {
                    acceptDirectBtn.classList.add('hidden');
                }
            }
            
            if (incomingDocIcon) {
                incomingDocIcon.setAttribute('data-lucide', getFileIcon(firstFile.name));
            }
            incomingModal.classList.remove('hidden');
            refreshIcons();

        } else if (data.type === 'stream-start') {
            // Streaming start for incoming file
            isTransferAborted = false;
            acquireScreenWakeLock('transfer');
            const fileIdx = data.index || 0;
            const pipeline = createReceivePipeline(data);
            activePipelines.set(fileIdx, pipeline);

            receiveState.active = true;
            receiveState.currentChunks = [];
            receiveState.receivedBytesForFile = 0;
            receiveState.currentFileIndex = fileIdx;

            transferZone.classList.remove('hidden');
            if (radarContainer) radarContainer.classList.add('hidden');
            if (transferInfo) transferInfo.classList.remove('hidden');

            const isArch = isArchiveFile(data.name);
            const noun = isArch ? 'Archive' : 'File';
            if (transferBadgeText) transferBadgeText.textContent = `📥 Downloading ${noun}`;
            if (progressStatusLabel) {
                progressStatusLabel.textContent = pipeline.storageMode === 'chunked-blob'
                    ? 'High-Speed P2P Downloading...'
                    : 'Turbo P2P Disk Streaming...';
            }

            const extBadge = getArchiveLabel(data.name);
            if (fileFormatBadge) {
                if (extBadge) {
                    fileFormatBadge.textContent = extBadge;
                    fileFormatBadge.classList.remove('hidden');
                } else {
                    fileFormatBadge.classList.add('hidden');
                }
            }

            const openLaneCount = fastLanes.filter(l => l.open).length;
            if (openLaneCount > 0) {
                updateChannelBadgeUI(`${openLaneCount}× Raw Turbo${pipeline.storageMode !== 'chunked-blob' ? ' • Disk Stream' : ''}`);
            } else if (pipeline.storageMode !== 'chunked-blob') {
                updateChannelBadgeUI('Disk Stream');
            } else {
                updateChannelBadgeUI('');
            }
            
            const totalCount = incomingFiles.length || 1;
            transferTitle.textContent = totalCount > 1 
                ? `Downloading (${fileIdx + 1}/${totalCount}): ${data.name}`
                : `Downloading ${noun}...`;
            
            fileNameText.textContent = data.name;
            fileNameText.title = data.name;
            fileSizeText.textContent = formatBytes(data.size || 0);

            if (batchCountBadge) {
                if (totalCount > 1) {
                    batchCountBadge.textContent = `${fileIdx + 1} / ${totalCount}`;
                    batchCountBadge.classList.remove('hidden');
                } else {
                    batchCountBadge.classList.add('hidden');
                }
            }

            if (fileTypeIcon) {
                fileTypeIcon.setAttribute('data-lucide', getFileIcon(data.name));
                refreshIcons();
            }

            if (overallProgressContainer) {
                if (totalCount > 1) {
                    overallProgressContainer.classList.remove('hidden');
                } else {
                    overallProgressContainer.classList.add('hidden');
                }
            }

            // Start telemetry tracker if first file
            if (fileIdx === 0 || !metrics.active) {
                const totalBatchSize = incomingFiles.reduce((acc, f) => acc + (f.size || 0), 0) || data.size;
                startMetrics('receive', totalBatchSize, data.size);
            } else {
                metrics.currentFileBytes = 0;
                metrics.currentFileSize = data.size || 0;
                scheduleMetricsUI(true);
            }

            // Flush any fast-lane chunks that arrived just before stream-start
            if (earlyChunkQueue.has(fileIdx)) {
                const queued = earlyChunkQueue.get(fileIdx);
                earlyChunkQueue.delete(fileIdx);
                queued.forEach(item => {
                    handleIncomingChunkPayload(fileIdx, item.offset, item.payload);
                });
            }

        } else if (data.type === 'stream-chunk') {
            // Incoming chunk over control channel (fallback or small files)
            if (isTransferAborted) return;
            const fileIdx = typeof data.index === 'number' ? data.index : receiveState.currentFileIndex;
            handleIncomingChunkPayload(fileIdx, data.offset, data.data);

        } else if (data.type === 'stream-end') {
            // Document/Archive stream complete -> verify size & CRC32 and save
            const fileIdx = typeof data.index === 'number' ? data.index : receiveState.currentFileIndex;
            let pipeline = activePipelines.get(fileIdx);
            if (!pipeline) {
                // Edge case: stream-end arrived without stream-start (legacy empty file)
                pipeline = createReceivePipeline({ index: fileIdx, name: data.name, size: data.size || 0 });
                activePipelines.set(fileIdx, pipeline);
            }
            pipeline.streamEndMeta = data;
            maybeFinalizePipeline(pipeline);

        } else if (data.type === 'flow-ack') {
            if (typeof data.fileIndex === 'number' && typeof data.ackedBytes === 'number') {
                senderFlowState.ackedBytesByFile.set(data.fileIndex, data.ackedBytes);
                wakeSendWaiters();
            }

        } else if (data.type === 'file-verified') {
            if (typeof data.index === 'number') {
                senderFlowState.verifiedFiles.set(data.index, data);
                wakeSendWaiters();
            }

        } else if (data.type === 'batch-complete') {
            wakeSendWaiters();

        } else if (data.type === 'file-part') {
            // Fallback for legacy single-buffer transmissions
            const uniqueName = getUniqueDownloadName(data.name);
            const wasRenamed = uniqueName !== data.name;
            const blob = new Blob([data.buffer]);
            triggerBrowserDownload(blob, uniqueName);
            showToast(
                wasRenamed
                    ? `Downloaded "${uniqueName}" (filename already exists)`
                    : `Downloaded "${uniqueName}" (${formatBytes(blob.size)})`,
                'info',
                true
            );

            receivedBlobs.push({ 
                name: uniqueName, 
                originalName: data.name, 
                blob: blob, 
                size: blob.size,
                wasRenamed: wasRenamed,
                verified: true
            });
            const progress = Math.round(((data.index + 1) / (incomingFiles.length || 1)) * 100);
            updateProgress(progress);

            if (data.index === (incomingFiles.length || 1) - 1) {
                releaseScreenWakeLock();
                showSuccess(
                    wasRenamed 
                        ? `Saved as "${uniqueName}" (numbered sequentially)` 
                        : `${incomingFiles.length} File(s) received successfully.`, 
                    true, 
                    blob.size, 
                    0, 
                    1,
                    true
                );
                transferZone.classList.add('hidden');
            } else {
                transferTitle.textContent = `Receiving (${data.index + 2}/${incomingFiles.length})...`;
            }

        } else if (data.type === 'accept') {
            receiverCapabilities = {
                swV2: data.protocol === 'sw-v2',
                supportsRawLanes: Boolean(data.supportsRawLanes),
                supportsWindowAck: Boolean(data.supportsWindowAck)
            };
            // Receiver accepted, send all files with multi-lane high-speed streaming
            sendFileDataBatch();

        } else if (data.type === 'decline') {
            closeFastLanes();
            releaseScreenWakeLock();
            showToast("Transfer declined by receiver.", "error");
            transferZone.classList.add('hidden');
            if (radarContainer) radarContainer.classList.add('hidden');

        } else if (data.type === 'cancel') {
            isTransferAborted = true;
            metrics.active = false;
            incomingSessionId = '';
            wakeSendWaiters();
            closeFastLanes();
            abortActivePipelines();
            releaseScreenWakeLock();
            transferZone.classList.add('hidden');
            if (radarContainer) radarContainer.classList.add('hidden');
            updateChannelBadgeUI('');
            showToast("Transfer was cancelled by peer.", "error");
        }
    });

    conn.on('close', () => {
        clearConnectTimer();
        if (conn !== currentConn) return;
        incomingSessionId = '';
        if (metrics.active) {
            isTransferAborted = true;
            metrics.active = false;
            wakeSendWaiters();
            closeFastLanes();
            abortActivePipelines();
            releaseScreenWakeLock();
            transferZone.classList.add('hidden');
            updateChannelBadgeUI('');
            showToast("Connection lost during transfer.", "error");
        } else {
            showToast("Connection closed.", "info");
        }
    });

    conn.on('error', (err) => {
        clearConnectTimer();
        if (conn !== currentConn) return;
        console.error("Connection error:", err);
        wakeSendWaiters();
        if (connRole === 'send') {
            showToast("Device Discovery / Connection Failed", "error");
            transferZone.classList.add('hidden');
            if (radarContainer) radarContainer.classList.add('hidden');
            if (currentFiles.length === 0) releaseScreenWakeLock();
        } else if (connRole === 'receive') {
            showToast("Connection to Host Failed", "error");
            transferZone.classList.add('hidden');
            if (radarContainer) radarContainer.classList.add('hidden');
            releaseScreenWakeLock();
        } else {
            showToast("Connection error encountered.", "error");
        }
    });
}

// --- Toast System (only download file notifications are shown at the top) ---
function showToast(msg, type = "info", isDownloadNotify = false) {
    if (!isDownloadNotify || !toastContainer) return;
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = msg;
    toastContainer.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// --- QR Scanner Logic ---
async function startScanner() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        showToast("Scanner requires HTTPS or localhost.", "error");
        return;
    }
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        scanVideo.srcObject = stream;
        scanVideo.setAttribute("playsinline", true);
        scanVideo.play();
        scanning = true;
        scanModal.classList.remove('hidden');
        requestAnimationFrame(tick);
    } catch (err) {
        showToast("Camera access denied.", "error");
        console.error(err);
    }
}

function stopScanner() {
    scanning = false;
    if (scanVideo.srcObject) {
        scanVideo.srcObject.getTracks().forEach(track => track.stop());
    }
    scanModal.classList.add('hidden');
    if (!metrics.active && currentFiles.length === 0) {
        releaseScreenWakeLock();
    }
}

function tick() {
    if (!scanning) return;
    if (scanVideo.readyState === scanVideo.HAVE_ENOUGH_DATA) {
        canvasElement.height = scanVideo.videoHeight;
        canvasElement.width = scanVideo.videoWidth;
        canvas.drawImage(scanVideo, 0, 0, canvasElement.width, canvasElement.height);
        
        const imageData = canvas.getImageData(0, 0, canvasElement.width, canvasElement.height);
        const code = jsQR(imageData.data, imageData.width, imageData.height, {
            inversionAttempts: "dontInvert",
        });

        if (code) {
            const scannedId = extractPeerIdInput(code.data);
            if (!scannedId) {
                showToast("Invalid QR code — no Connection ID found.", "error");
                requestAnimationFrame(tick);
                return;
            }
            if (myPeerId && scannedId === myPeerId.toUpperCase()) {
                stopScanner();
                showToast("Cannot connect to your own device ID.", "error");
                return;
            }
            showToast("ID Found! Connecting...");
            if (targetIdInput) targetIdInput.value = scannedId;
            stopScanner();
            
            // Smarter redirection/action based on state
            if (currentFiles.length > 0) {
                initiateSend(scannedId);
            } else {
                // If no file, assume we are receiving
                initiateReceive(scannedId);
            }
            return;
        }
    }
    requestAnimationFrame(tick);
}

scanQrBtn.addEventListener('click', startScanner);
closeScanBtn.addEventListener('click', stopScanner);

// --- Interaction Logic ---

// Tab Switching
tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        tabBtns.forEach(b => b.classList.remove('active'));
        tabContents.forEach(c => c.classList.remove('active'));
        
        btn.classList.add('active');
        document.getElementById(btn.dataset.tab + 'Tab').classList.add('active');
    });
});

// File Selection, Folder Traversal & Selected Queue UI
let appendNextFileSelection = false;
let isBuildingZip = false;

function resetDropZoneVisuals() {
    const dropZoneIcon = dropZone.querySelector('.drop-icon');
    const dropZoneText = dropZone.querySelector('p');
    if (dropZoneIcon && dropZoneText) {
        dropZoneIcon.setAttribute('data-lucide', 'file-plus');
        dropZoneIcon.className = 'drop-icon';
        dropZoneText.innerHTML = `Drag & Drop files, archives, or folders — or <span class="browse-link">Browse</span>`;
        refreshIcons();
    }
}

function renderSelectedFilesPanel() {
    if (!selectedFilesPanel || !selectedFilesList) return;
    if (!currentFiles || currentFiles.length === 0) {
        selectedFilesPanel.classList.add('hidden');
        resetDropZoneVisuals();
        return;
    }

    const totalSize = currentFiles.reduce((acc, f) => acc + (f.size || 0), 0);
    const hasArchives = currentFiles.some(f => isArchiveFile(f.name));
    const hasFolders = currentFiles.some(f => f._relativePath && f._relativePath.includes('/'));

    if (selectedFilesCount) {
        selectedFilesCount.textContent = `${currentFiles.length} ${currentFiles.length === 1 ? 'file' : 'files'} • ${formatBytes(totalSize)}`;
    }

    if (selectedTurboBadge) {
        if (totalSize >= 1024 * 1024) {
            const profile = getActiveProfile();
            const lanes = totalSize >= 25 * 1024 * 1024 ? profile.maxLanes : Math.min(2, profile.maxLanes);
            selectedTurboBadge.textContent = `${lanes}× Raw Turbo Ready`;
            selectedTurboBadge.classList.remove('hidden');
        } else if (hasArchives) {
            selectedTurboBadge.textContent = 'Archive Ready';
            selectedTurboBadge.classList.remove('hidden');
        } else {
            selectedTurboBadge.classList.add('hidden');
        }
    }

    selectedFilesList.innerHTML = '';
    currentFiles.forEach((file, idx) => {
        const row = document.createElement('div');
        row.className = 'selected-file-row';

        const left = document.createElement('div');
        left.className = 'selected-file-left';

        const icon = document.createElement('i');
        icon.setAttribute('data-lucide', getFileIcon(file.name));
        left.appendChild(icon);

        const nameWrap = document.createElement('div');
        nameWrap.className = 'selected-file-name-col';

        const nameSpan = document.createElement('span');
        nameSpan.className = 'selected-file-name';
        const displayName = file._relativePath || file.name;
        nameSpan.textContent = displayName;
        nameSpan.title = displayName;
        nameWrap.appendChild(nameSpan);

        left.appendChild(nameWrap);

        const right = document.createElement('div');
        right.className = 'selected-file-right';

        const archLabel = getArchiveLabel(file.name);
        if (archLabel) {
            const typeBadge = document.createElement('span');
            typeBadge.className = 'file-type-pill archive-pill';
            typeBadge.textContent = archLabel;
            right.appendChild(typeBadge);
        }
        if ((file.size || 0) >= HEAVY_FILE_THRESHOLD) {
            const heavyBadge = document.createElement('span');
            heavyBadge.className = 'file-type-pill heavy-pill';
            heavyBadge.textContent = 'HEAVY';
            right.appendChild(heavyBadge);
        }

        const sizeSpan = document.createElement('span');
        sizeSpan.className = 'selected-file-size';
        sizeSpan.textContent = formatBytes(file.size || 0);
        right.appendChild(sizeSpan);

        const removeBtn = document.createElement('button');
        removeBtn.type = 'button';
        removeBtn.className = 'remove-queued-btn';
        removeBtn.title = 'Remove file';
        removeBtn.setAttribute('aria-label', `Remove ${file.name}`);
        removeBtn.innerHTML = '&times;';
        removeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            currentFiles.splice(idx, 1);
            if (currentFiles.length === 0) {
                releaseScreenWakeLock();
                renderSelectedFilesPanel();
            } else {
                updateSelectedSummaryUI();
            }
        });
        right.appendChild(removeBtn);

        row.appendChild(left);
        row.appendChild(right);
        selectedFilesList.appendChild(row);
    });

    if (bundleZipBtn) {
        if (currentFiles.length > 1 || hasFolders) {
            bundleZipBtn.classList.remove('hidden');
        } else {
            bundleZipBtn.classList.add('hidden');
        }
    }

    if (sendReadyBtn) {
        const hasTarget = Boolean((targetIdInput && targetIdInput.value.trim()) || (currentConn && currentConn.open));
        if (hasTarget) {
            sendReadyBtn.classList.remove('hidden');
        } else {
            sendReadyBtn.classList.add('hidden');
        }
    }

    selectedFilesPanel.classList.remove('hidden');
    refreshIcons();
}

function updateSelectedSummaryUI() {
    if (!currentFiles || currentFiles.length === 0) {
        renderSelectedFilesPanel();
        return;
    }
    const totalSize = currentFiles.reduce((acc, f) => acc + (f.size || 0), 0);
    fileNameText.textContent = currentFiles.length > 1 ? `${currentFiles.length} Files Selected` : currentFiles[0].name;
    fileNameText.title = currentFiles.length > 1 ? `${currentFiles.length} Files Selected` : currentFiles[0].name;
    fileSizeText.textContent = formatBytes(totalSize);

    const dropZoneIcon = dropZone.querySelector('.drop-icon');
    const dropZoneText = dropZone.querySelector('p');
    if (dropZoneIcon && dropZoneText) {
        dropZoneIcon.setAttribute('data-lucide', 'check-circle-2');
        dropZoneIcon.className = 'drop-icon success-pulse';
        const fileLabel = currentFiles.length > 1 ? `${currentFiles.length} File(s)` : currentFiles[0].name;
        dropZoneText.innerHTML = `Ready to send: <span class="gradient-text">${fileLabel}</span><br><small>${formatBytes(totalSize)}</small>`;
    }
    renderSelectedFilesPanel();
}

async function readDirectoryEntriesRecursive(entry, prefix = '') {
    if (entry.isFile) {
        return new Promise((resolve) => {
            entry.file((file) => {
                const rel = prefix ? `${prefix}/${file.name}` : file.name;
                try {
                    Object.defineProperty(file, '_relativePath', { value: rel, configurable: true });
                } catch (e) {
                    file._relativePath = rel;
                }
                resolve([file]);
            }, () => resolve([]));
        });
    }
    if (entry.isDirectory) {
        const reader = entry.createReader();
        const allEntries = [];
        const readNextBatch = () => new Promise((resolve) => {
            reader.readEntries((entries) => {
                if (!entries || entries.length === 0) {
                    resolve();
                } else {
                    allEntries.push(...entries);
                    readNextBatch().then(resolve);
                }
            }, () => resolve());
        });
        await readNextBatch();
        const nestedPrefix = prefix ? `${prefix}/${entry.name}` : entry.name;
        const files = [];
        for (const child of allEntries) {
            const childFiles = await readDirectoryEntriesRecursive(child, nestedPrefix);
            files.push(...childFiles);
        }
        return files;
    }
    return [];
}

async function extractDroppedFiles(dataTransfer) {
    if (dataTransfer.items && dataTransfer.items.length > 0) {
        const entries = [];
        let hasDir = false;
        for (let i = 0; i < dataTransfer.items.length; i++) {
            const item = dataTransfer.items[i];
            if (typeof item.webkitGetAsEntry === 'function') {
                const entry = item.webkitGetAsEntry();
                if (entry) {
                    if (entry.isDirectory) hasDir = true;
                    entries.push(entry);
                }
            }
        }
        if (hasDir && entries.length > 0) {
            const collected = [];
            for (const entry of entries) {
                const files = await readDirectoryEntriesRecursive(entry, '');
                collected.push(...files);
            }
            return collected;
        }
    }
    return Array.from(dataTransfer.files || []);
}

function toDosTimeDate(ms) {
    const d = ms ? new Date(ms) : new Date();
    const year = Math.max(1980, d.getFullYear());
    const dosTime = ((d.getHours() & 0x1F) << 11) | ((d.getMinutes() & 0x3F) << 5) | ((d.getSeconds() >> 1) & 0x1F);
    const dosDate = (((year - 1980) & 0x7F) << 9) | (((d.getMonth() + 1) & 0x0F) << 5) | (d.getDate() & 0x1F);
    return { dosTime, dosDate };
}

function writeUint64LE(view, byteOffset, value) {
    const low = value >>> 0;
    const high = Math.floor(value / 0x100000000) >>> 0;
    view.setUint32(byteOffset, low, true);
    view.setUint32(byteOffset + 4, high, true);
}

/**
 * Build a PKZIP (ZIP64-capable) archive in STORE mode using zero-RAM-copy Blob composition.
 * Streams 4 MB chunks only to compute IEEE CRC32, keeping memory usage under ~8 MB even for multi-GB folders.
 */
async function buildStreamingZipFile(files, archiveName = 'ShareWith_Archive.zip', onProgress = null) {
    const encoder = new TextEncoder();
    const totalBytes = files.reduce((acc, f) => acc + (f.size || 0), 0);
    let processedBytes = 0;

    const dataParts = [];
    const centralDirParts = [];
    const usedNames = new Set();
    let currentOffset = 0;
    let centralDirSize = 0;
    let usedZip64 = false;

    for (let idx = 0; idx < files.length; idx++) {
        const file = files[idx];
        let rawPath = (file._relativePath || file.name || `file_${idx}`).replace(/\\/g, '/').replace(/^\/+/, '');
        if (usedNames.has(rawPath)) {
            const dot = rawPath.lastIndexOf('.');
            const base = dot > 0 ? rawPath.slice(0, dot) : rawPath;
            const ext = dot > 0 ? rawPath.slice(dot) : '';
            let n = 1;
            while (usedNames.has(`${base} (${n})${ext}`)) n++;
            rawPath = `${base} (${n})${ext}`;
        }
        usedNames.add(rawPath);

        const nameBytes = encoder.encode(rawPath);
        const fileSize = file.size || 0;
        const { dosTime, dosDate } = toDosTimeDate(file.lastModified);

        // Stream CRC32 in 4 MB chunks without holding file data in RAM
        let crc = 0xFFFFFFFF;
        const crcBlockSize = 4 * 1024 * 1024;
        for (let pos = 0; pos < fileSize; pos += crcBlockSize) {
            const slice = file.slice(pos, Math.min(fileSize, pos + crcBlockSize));
            const ab = await slice.arrayBuffer();
            crc = crc32Update(crc, new Uint8Array(ab));
            processedBytes += ab.byteLength;
            if (onProgress) onProgress(processedBytes, totalBytes, rawPath);
        }
        if (fileSize === 0 && onProgress) {
            onProgress(processedBytes, totalBytes, rawPath);
        }
        const finalCrc = crc32Finish(crc);

        const needZip64Size = fileSize >= 0xFFFFFFFF;
        const needZip64Offset = currentOffset >= 0xFFFFFFFF;
        if (needZip64Size || needZip64Offset) usedZip64 = true;

        // Local File Header (30 bytes + name + optional 20-byte ZIP64 extra)
        const localExtraLen = needZip64Size ? 20 : 0;
        const localHeader = new Uint8Array(30 + nameBytes.length + localExtraLen);
        const lView = new DataView(localHeader.buffer);
        lView.setUint32(0, 0x04034b50, true);
        lView.setUint16(4, needZip64Size ? 45 : 20, true);
        lView.setUint16(6, 0x0800, true); // UTF-8 filename flag
        lView.setUint16(8, 0, true);      // STORE (0) for instant zero-CPU multi-GB packaging
        lView.setUint16(10, dosTime, true);
        lView.setUint16(12, dosDate, true);
        lView.setUint32(14, finalCrc, true);
        lView.setUint32(18, needZip64Size ? 0xFFFFFFFF : fileSize, true);
        lView.setUint32(22, needZip64Size ? 0xFFFFFFFF : fileSize, true);
        lView.setUint16(26, nameBytes.length, true);
        lView.setUint16(28, localExtraLen, true);
        localHeader.set(nameBytes, 30);
        if (needZip64Size) {
            const extraOff = 30 + nameBytes.length;
            lView.setUint16(extraOff, 0x0001, true);
            lView.setUint16(extraOff + 2, 16, true);
            writeUint64LE(lView, extraOff + 4, fileSize);
            writeUint64LE(lView, extraOff + 12, fileSize);
        }

        const localOffset = currentOffset;
        dataParts.push(localHeader, file);
        currentOffset += localHeader.byteLength + fileSize;

        // Central Directory Header (46 bytes + name + optional ZIP64 extra)
        let cdExtraPayloadLen = 0;
        if (needZip64Size) cdExtraPayloadLen += 16;
        if (needZip64Offset) cdExtraPayloadLen += 8;
        const cdExtraLen = cdExtraPayloadLen > 0 ? (4 + cdExtraPayloadLen) : 0;

        const cdHeader = new Uint8Array(46 + nameBytes.length + cdExtraLen);
        const cView = new DataView(cdHeader.buffer);
        cView.setUint32(0, 0x02014b50, true);
        cView.setUint16(4, (needZip64Size || needZip64Offset) ? 45 : 20, true);
        cView.setUint16(6, (needZip64Size || needZip64Offset) ? 45 : 20, true);
        cView.setUint16(8, 0x0800, true);
        cView.setUint16(10, 0, true);
        cView.setUint16(12, dosTime, true);
        cView.setUint16(14, dosDate, true);
        cView.setUint32(16, finalCrc, true);
        cView.setUint32(20, needZip64Size ? 0xFFFFFFFF : fileSize, true);
        cView.setUint32(24, needZip64Size ? 0xFFFFFFFF : fileSize, true);
        cView.setUint16(28, nameBytes.length, true);
        cView.setUint16(30, cdExtraLen, true);
        cView.setUint16(32, 0, true);
        cView.setUint16(34, 0, true);
        cView.setUint16(36, 0, true);
        cView.setUint32(38, 0, true);
        cView.setUint32(42, needZip64Offset ? 0xFFFFFFFF : localOffset, true);
        cdHeader.set(nameBytes, 46);
        if (cdExtraLen > 0) {
            let p = 46 + nameBytes.length;
            cView.setUint16(p, 0x0001, true);
            cView.setUint16(p + 2, cdExtraPayloadLen, true);
            p += 4;
            if (needZip64Size) {
                writeUint64LE(cView, p, fileSize);
                writeUint64LE(cView, p + 8, fileSize);
                p += 16;
            }
            if (needZip64Offset) {
                writeUint64LE(cView, p, localOffset);
            }
        }

        centralDirParts.push(cdHeader);
        centralDirSize += cdHeader.byteLength;
    }

    const centralDirOffset = currentOffset;
    const entryCount = files.length;
    const needZip64Eocd = usedZip64 || entryCount >= 0xFFFF || centralDirSize >= 0xFFFFFFFF || centralDirOffset >= 0xFFFFFFFF;

    const tailParts = [];
    if (needZip64Eocd) {
        const zip64Eocd = new Uint8Array(56);
        const zView = new DataView(zip64Eocd.buffer);
        zView.setUint32(0, 0x06064b50, true);
        writeUint64LE(zView, 4, 44);
        zView.setUint16(12, 45, true);
        zView.setUint16(14, 45, true);
        zView.setUint32(16, 0, true);
        zView.setUint32(20, 0, true);
        writeUint64LE(zView, 24, entryCount);
        writeUint64LE(zView, 32, entryCount);
        writeUint64LE(zView, 40, centralDirSize);
        writeUint64LE(zView, 48, centralDirOffset);

        const zip64Locator = new Uint8Array(20);
        const locView = new DataView(zip64Locator.buffer);
        locView.setUint32(0, 0x07064b50, true);
        locView.setUint32(4, 0, true);
        writeUint64LE(locView, 8, centralDirOffset + centralDirSize);
        locView.setUint32(16, 1, true);

        tailParts.push(zip64Eocd, zip64Locator);
    }

    const eocd = new Uint8Array(22);
    const eView = new DataView(eocd.buffer);
    eView.setUint32(0, 0x06054b50, true);
    eView.setUint16(4, 0, true);
    eView.setUint16(6, 0, true);
    eView.setUint16(8, entryCount >= 0xFFFF ? 0xFFFF : entryCount, true);
    eView.setUint16(10, entryCount >= 0xFFFF ? 0xFFFF : entryCount, true);
    eView.setUint32(12, centralDirSize >= 0xFFFFFFFF ? 0xFFFFFFFF : centralDirSize, true);
    eView.setUint32(16, centralDirOffset >= 0xFFFFFFFF ? 0xFFFFFFFF : centralDirOffset, true);
    eView.setUint16(20, 0, true);
    tailParts.push(eocd);

    const finalParts = [...dataParts, ...centralDirParts, ...tailParts];
    if (typeof File === 'function') {
        return new File(finalParts, archiveName, { type: 'application/zip', lastModified: Date.now() });
    }
    const blob = new Blob(finalParts, { type: 'application/zip' });
    blob.name = archiveName;
    return blob;
}

dropZone.addEventListener('click', () => {
    appendNextFileSelection = false;
    fileInput.click();
});

fileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
        const picked = Array.from(e.target.files);
        if (appendNextFileSelection && currentFiles.length > 0) {
            appendNextFileSelection = false;
            prepareToSendBatch([...currentFiles, ...picked], { skipAutoSend: true });
        } else {
            prepareToSendBatch(picked);
        }
    }
    appendNextFileSelection = false;
    fileInput.value = '';
});

dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.classList.add('dragover');
});

dropZone.addEventListener('dragleave', () => dropZone.classList.remove('dragover'));

dropZone.addEventListener('drop', async (e) => {
    e.preventDefault();
    dropZone.classList.remove('dragover');
    const files = await extractDroppedFiles(e.dataTransfer);
    if (files.length > 0) {
        prepareToSendBatch(files);
    }
});

if (addMoreFilesBtn) {
    addMoreFilesBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        appendNextFileSelection = true;
        fileInput.click();
    });
}

if (clearFilesBtn) {
    clearFilesBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        currentFiles = [];
        releaseScreenWakeLock();
        renderSelectedFilesPanel();
        showToast('Selection cleared.');
    });
}

function extractPeerIdInput(raw) {
    if (!raw || typeof raw !== 'string') return '';
    const trimmed = raw.trim();
    const hashIdx = trimmed.lastIndexOf('#');
    const candidate = hashIdx >= 0 ? trimmed.slice(hashIdx + 1) : trimmed;
    return candidate.split(/[?/\s]/)[0].trim().toUpperCase();
}

function resetTransferHud() {
    if (progressBarFill) progressBarFill.style.width = '0%';
    if (progressPercent) progressPercent.textContent = '0%';
    if (overallProgressBarFill) overallProgressBarFill.style.width = '0%';
    if (overallProgressPercent) overallProgressPercent.textContent = '0%';
    if (overallProgressContainer) overallProgressContainer.classList.add('hidden');
    if (fileFormatBadge) fileFormatBadge.classList.add('hidden');
    if (batchCountBadge) batchCountBadge.classList.add('hidden');
    updateChannelBadgeUI('');
    if (transferSpeedText) transferSpeedText.textContent = '0 KB/s';
    if (transferredBytesText) transferredBytesText.textContent = '0 B / 0 B';
    if (transferEtaText) transferEtaText.textContent = '--';
}

if (sendReadyBtn) {
    sendReadyBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (currentFiles.length === 0) return;
        acquireScreenWakeLock('transfer');
        const targetId = extractPeerIdInput(targetIdInput ? targetIdInput.value : '');
        if (currentConn && currentConn.open) {
            sendMetadataBatch(currentConn);
        } else if (targetId) {
            initiateSend(targetId);
        } else {
            showToast('Enter Receiver ID or share your ID/QR to connect.', 'info');
        }
    });
}

if (bundleZipBtn) {
    bundleZipBtn.addEventListener('click', async (e) => {
        e.stopPropagation();
        if (isBuildingZip || currentFiles.length === 0) return;
        isBuildingZip = true;
        bundleZipBtn.disabled = true;
        if (zipBuildProgress) zipBuildProgress.classList.remove('hidden');
        if (zipBuildFill) zipBuildFill.style.width = '0%';
        if (zipBuildStatus) zipBuildStatus.textContent = 'Packaging files into .zip...';

        try {
            const firstRel = currentFiles[0]._relativePath;
            const folderRoot = firstRel && firstRel.includes('/') ? firstRel.split('/')[0] : '';
            const zipName = folderRoot ? `${folderRoot}.zip` : `ShareWith_Bundle_${Date.now().toString(36).toUpperCase()}.zip`;

            const zipFile = await buildStreamingZipFile(currentFiles, zipName, (done, total, entryName) => {
                const pct = total > 0 ? Math.min(100, Math.round((done / total) * 100)) : 100;
                if (zipBuildFill) zipBuildFill.style.width = `${pct}%`;
                if (zipBuildStatus) zipBuildStatus.textContent = `Packing ${entryName} (${pct}%)`;
            });

            currentFiles = [zipFile];
            updateSelectedSummaryUI();
            showToast(`Packed ${zipFile.name} (${formatBytes(zipFile.size)}) ready to send fast!`);
        } catch (err) {
            console.error('ZIP packaging failed:', err);
            showToast('Could not package ZIP archive.', 'error');
        } finally {
            isBuildingZip = false;
            bundleZipBtn.disabled = false;
            if (zipBuildProgress) zipBuildProgress.classList.add('hidden');
        }
    });
}

function prepareToSendBatch(files, options = {}) {
    currentFiles = files;

    if (fileTypeIcon) {
        fileTypeIcon.setAttribute('data-lucide', getFileIcon(files[0].name));
    }

    // Keep mobile screen awake while preparing/waiting for peer to download
    acquireScreenWakeLock('queued');
    updateSelectedSummaryUI();

    if (options.skipAutoSend) {
        const totalSize = files.reduce((acc, f) => acc + (f.size || 0), 0);
        showToast(`${files.length} file(s) ready (${formatBytes(totalSize)}).`);
        return;
    }

    const targetId = extractPeerIdInput(targetIdInput ? targetIdInput.value : '');
    if (currentConn && currentConn.open && (!targetId || (currentConn.peer && currentConn.peer.toUpperCase() === targetId))) {
        sendMetadataBatch(currentConn);
    } else if (targetId) {
        initiateSend(targetId);
    } else {
        showToast("Files ready. Share your ID or scan the QR code to connect.");
    }
}

function initiatePeerConnection(targetId, role, statusMessage) {
    const cleanTargetId = extractPeerIdInput(targetId);
    if (!cleanTargetId) {
        showToast("Enter a valid Connection ID.", "error");
        return;
    }
    if (myPeerId && cleanTargetId === myPeerId.toUpperCase()) {
        showToast("Cannot connect to your own device ID.", "error");
        return;
    }
    if (!peer || peer.destroyed) {
        showToast("P2P connection is not ready yet.", "error");
        return;
    }
    isTransferAborted = false;
    closeFastLanes();
    acquireScreenWakeLock('transfer');

    transferZone.classList.remove('hidden');
    if (radarContainer) radarContainer.classList.remove('hidden');
    if (transferInfo) transferInfo.classList.add('hidden');
    if (radarStatusText) radarStatusText.textContent = peer.open ? statusMessage : "Connecting to signaling server...";
    resetTransferHud();

    const startConnect = () => {
        if (isTransferAborted || !peer || peer.destroyed) return;
        if (radarStatusText) radarStatusText.textContent = statusMessage;
        const conn = peer.connect(cleanTargetId, { reliable: true });
        handleConnection(conn, { role });
    };

    if (peer.open) {
        startConnect();
        return;
    }

    if (peer.disconnected) {
        try { peer.reconnect(); } catch (e) {}
    }

    let settled = false;
    const onPeerOpen = () => {
        if (settled) return;
        settled = true;
        clearTimeout(waitTimer);
        if (typeof peer.off === 'function') peer.off('open', onPeerOpen);
        startConnect();
    };

    const waitTimer = setTimeout(() => {
        if (settled) return;
        settled = true;
        if (typeof peer.off === 'function') peer.off('open', onPeerOpen);
        if (!isTransferAborted) {
            showToast("Signaling server connection timed out. Please retry.", "error");
            transferZone.classList.add('hidden');
            if (radarContainer) radarContainer.classList.add('hidden');
            if (currentFiles.length === 0) releaseScreenWakeLock();
        }
    }, 10000);

    peer.on('open', onPeerOpen);
}

function initiateSend(targetId) {
    initiatePeerConnection(targetId, 'send', "Connecting to peer device...");
}

function initiateReceive(targetId) {
    initiatePeerConnection(targetId, 'receive', "Connecting to sender host...");
}

function waitForCapacitySignal(dcs = [], lowWater = BUFFER_LOW_WATER) {
    return new Promise((resolve) => {
        let settled = false;
        let timer = null;
        const boundDcs = [];
        const finish = () => {
            if (settled) return;
            settled = true;
            senderFlowState.waiters.delete(finish);
            if (timer) clearTimeout(timer);
            for (const dc of boundDcs) {
                try { dc.onbufferedamountlow = null; } catch (e) {}
            }
            resolve();
        };
        senderFlowState.waiters.add(finish);

        for (const dc of dcs) {
            if (dc && typeof dc.bufferedAmount === 'number') {
                try {
                    dc.bufferedAmountLowThreshold = lowWater;
                    dc.onbufferedamountlow = () => finish();
                    boundDcs.push(dc);
                } catch (e) {}
            }
        }
        timer = setTimeout(finish, 20);
    });
}

async function waitForInitialFastLanes(maxWaitMs = 350) {
    if (fastLanes.length === 0 || fastLanes.some(l => l.open)) return;
    const deadline = performance.now() + maxWaitMs;
    while (!isTransferAborted && !fastLanes.some(l => l.open) && fastLanes.some(l => !l.closed)) {
        const left = deadline - performance.now();
        if (left <= 0) break;
        await new Promise((resolve) => {
            let done = false;
            const wake = () => {
                if (done) return;
                done = true;
                senderFlowState.waiters.delete(wake);
                clearTimeout(t);
                resolve();
            };
            senderFlowState.waiters.add(wake);
            const t = setTimeout(wake, Math.min(40, left));
        });
    }
}

async function acquireReadySendLane(fileIndex, sentForFile, profile) {
    while (!isTransferAborted) {
        if (!currentConn || !currentConn.open) return null;

        // Window backpressure against receiver disk flush when sw-v2 receiver is active
        if (receiverCapabilities.supportsWindowAck) {
            const acked = senderFlowState.ackedBytesByFile.get(fileIndex) || 0;
            if ((sentForFile - acked) >= profile.inFlightLimit) {
                await waitForCapacitySignal([], profile.lowWater);
                continue;
            }
        }

        const openRawLanes = fastLanes.filter(l => l.open && !l.closed && l.conn && l.conn.open);
        if (openRawLanes.length > 0) {
            let bestLane = null;
            let bestBuf = Infinity;
            const dcs = [];
            for (const lane of openRawLanes) {
                const dc = lane.dc || lane.conn.dataChannel;
                if (dc) dcs.push(dc);
                const buf = dc && typeof dc.bufferedAmount === 'number' ? dc.bufferedAmount : 0;
                if (buf < profile.highWater && buf < bestBuf) {
                    bestBuf = buf;
                    bestLane = lane;
                }
            }
            if (bestLane) {
                return {
                    kind: 'raw',
                    conn: bestLane.conn,
                    dc: bestLane.dc || bestLane.conn.dataChannel,
                    maxChunk: getOptimalChunkSize(bestLane.conn, true, profile.maxChunkSize),
                    activeLaneCount: openRawLanes.length
                };
            }
            await waitForCapacitySignal(dcs, profile.lowWater);
            continue;
        }

        // Control channel fallback (also handles synchronous/mocked unit test connections)
        const dc = currentConn.dataChannel;
        const buf = dc && typeof dc.bufferedAmount === 'number' ? dc.bufferedAmount : 0;
        if (!dc || buf < profile.highWater) {
            return {
                kind: 'control',
                conn: currentConn,
                dc: dc || null,
                maxChunk: getOptimalChunkSize(currentConn, false, profile.maxChunkSize),
                activeLaneCount: 0
            };
        }
        await waitForCapacitySignal([dc], profile.lowWater);
    }
    return null;
}

async function drainActiveLaneBuffers(maxWaitMs = 5000) {
    const deadline = performance.now() + maxWaitMs;
    while (!isTransferAborted && currentConn && currentConn.open && performance.now() < deadline) {
        const dcs = [];
        let maxBuf = 0;
        for (const lane of fastLanes) {
            if (lane.open && !lane.closed && lane.conn && lane.conn.open) {
                const dc = lane.dc || lane.conn.dataChannel;
                if (dc && typeof dc.bufferedAmount === 'number') {
                    dcs.push(dc);
                    if (dc.bufferedAmount > maxBuf) maxBuf = dc.bufferedAmount;
                }
            }
        }
        if (currentConn.dataChannel && typeof currentConn.dataChannel.bufferedAmount === 'number') {
            dcs.push(currentConn.dataChannel);
            if (currentConn.dataChannel.bufferedAmount > maxBuf) maxBuf = currentConn.dataChannel.bufferedAmount;
        }
        if (maxBuf === 0) break;
        await waitForCapacitySignal(dcs, 0);
    }
}

async function waitForFileVerified(fileIndex, maxWaitMs = 30000) {
    if (!receiverCapabilities.swV2) return;
    const deadline = performance.now() + maxWaitMs;
    while (!isTransferAborted && currentConn && currentConn.open && !senderFlowState.verifiedFiles.has(fileIndex)) {
        if (performance.now() >= deadline) break;
        await waitForCapacitySignal([], 0);
    }
}

async function sendFileDataBatch() {
    isTransferAborted = false;
    acquireScreenWakeLock('transfer');
    senderFlowState.ackedBytesByFile.clear();
    senderFlowState.verifiedFiles.clear();

    transferZone.classList.remove('hidden');
    radarContainer.classList.add('hidden');
    transferInfo.classList.remove('hidden');

    const profile = getActiveProfile();
    const totalBatchSize = currentFiles.reduce((acc, f) => acc + (f.size || 0), 0);
    startMetrics('send', totalBatchSize, currentFiles[0]?.size || 0);

    // If receiver initiated connection or fast lanes aren't started yet, launch them for >= 1 MB transfers
    if (receiverCapabilities.supportsRawLanes && totalBatchSize >= 1024 * 1024 && profile.maxLanes > 1) {
        if (fastLanes.length === 0 && currentConn && currentConn.peer) {
            const desiredLanes = totalBatchSize >= 25 * 1024 * 1024 ? profile.maxLanes : Math.min(2, profile.maxLanes);
            openFastLanes(currentConn.peer, transferSessionId || generateSessionId(), desiredLanes);
        }
        await waitForInitialFastLanes(350);
    }

    const hasArchive = currentFiles.some(f => isArchiveFile(f.name));
    if (transferBadgeText) transferBadgeText.textContent = hasArchive ? "📤 Sending Archive" : "📤 Sending File";
    if (progressStatusLabel) progressStatusLabel.textContent = "Turbo Multi-Lane P2P Streaming...";

    if (currentFiles.length > 1) {
        overallProgressContainer.classList.remove('hidden');
    } else {
        overallProgressContainer.classList.add('hidden');
    }

    let lastDisplayedLanes = -1;

    for (let i = 0; i < currentFiles.length; i++) {
        if (isTransferAborted) break;
        const file = currentFiles[i];

        metrics.currentFileBytes = 0;
        metrics.currentFileSize = file.size;

        fileNameText.textContent = file.name;
        fileNameText.title = file.name;
        fileSizeText.textContent = formatBytes(file.size);

        const extBadge = getArchiveLabel(file.name);
        if (fileFormatBadge) {
            if (extBadge) {
                fileFormatBadge.textContent = extBadge;
                fileFormatBadge.classList.remove('hidden');
            } else {
                fileFormatBadge.classList.add('hidden');
            }
        }

        if (batchCountBadge) {
            if (currentFiles.length > 1) {
                batchCountBadge.textContent = `${i + 1} / ${currentFiles.length}`;
                batchCountBadge.classList.remove('hidden');
            } else {
                batchCountBadge.classList.add('hidden');
            }
        }

        if (fileTypeIcon) {
            fileTypeIcon.setAttribute('data-lucide', getFileIcon(file.name));
            refreshIcons();
        }

        const noun = isArchiveFile(file.name) ? 'Archive' : 'File';
        transferTitle.textContent = currentFiles.length > 1
            ? `Sending ${noun} (${i + 1}/${currentFiles.length})`
            : `Sending ${noun}...`;

        const totalChunks = Math.ceil(file.size / CHUNK_SIZE) || 1;
        const mimeType = resolveFileMimeType(file);

        // Send stream-start
        currentConn.send({
            type: 'stream-start',
            index: i,
            name: file.name,
            size: file.size,
            mimeType: mimeType,
            totalChunks: totalChunks,
            checksumMode: 'crc32'
        });

        // Double-buffered 4-8 MB read-ahead block reader + multi-lane zero-copy dispatch
        const readBlockSize = file.size >= 256 * 1024 * 1024 ? profile.heavyReadBlockSize : profile.readBlockSize;
        const prefetchBlock = (startOffset) => ({
            start: startOffset,
            promise: file.slice(startOffset, Math.min(file.size, startOffset + readBlockSize)).arrayBuffer()
        });

        let offset = 0;
        let sentForFile = 0;
        let chunkIndex = 0;
        let crc = 0xFFFFFFFF;
        let currentBlockReq = file.size > 0 ? prefetchBlock(0) : null;

        while (currentBlockReq && offset < file.size && !isTransferAborted) {
            const blockBuffer = await currentBlockReq.promise;
            const nextBlockStart = currentBlockReq.start + blockBuffer.byteLength;
            currentBlockReq = nextBlockStart < file.size ? prefetchBlock(nextBlockStart) : null;

            const blockBytes = new Uint8Array(blockBuffer);
            let blockPos = 0;

            while (blockPos < blockBytes.byteLength && !isTransferAborted) {
                const lane = await acquireReadySendLane(i, sentForFile, profile);
                if (!lane || isTransferAborted) break;

                if (lane.activeLaneCount !== lastDisplayedLanes) {
                    lastDisplayedLanes = lane.activeLaneCount;
                    updateChannelBadgeUI(lane.activeLaneCount > 0 ? `${lane.activeLaneCount}× Raw Turbo` : 'Standard P2P');
                }

                const chunkLen = Math.min(lane.maxChunk, blockBytes.byteLength - blockPos);
                const payloadView = blockBytes.subarray(blockPos, blockPos + chunkLen);

                try {
                    if (lane.kind === 'raw') {
                        const frameBuf = encodeBinaryChunkFrame(i, chunkIndex, offset, payloadView);
                        lane.conn.send(frameBuf);
                    } else {
                        const exactSlice = blockBuffer.slice(blockPos, blockPos + chunkLen);
                        lane.conn.send({
                            type: 'stream-chunk',
                            index: i,
                            chunkIndex: chunkIndex,
                            offset: offset,
                            data: exactSlice
                        });
                    }
                } catch (sendErr) {
                    if (lane.kind === 'raw') {
                        // Drop failing raw lane and retry this chunk on remaining lanes / control channel
                        const failedLane = fastLanes.find(l => l.conn === lane.conn);
                        if (failedLane) {
                            failedLane.open = false;
                            failedLane.closed = true;
                            try { failedLane.conn.close(); } catch (e) {}
                        }
                        continue;
                    }
                    console.error('Control channel send failed:', sendErr);
                    isTransferAborted = true;
                    showToast("Transfer failed — P2P channel closed.", "error");
                    break;
                }

                crc = crc32Update(crc, payloadView);
                blockPos += chunkLen;
                offset += chunkLen;
                sentForFile += chunkLen;
                chunkIndex++;
                recordProgressBytes(chunkLen);
            }
        }

        if (isTransferAborted) break;

        await drainActiveLaneBuffers();
        if (isTransferAborted) break;

        const finalChecksum = crc32Finish(crc);
        if (currentConn && currentConn.open) {
            try {
                currentConn.send({
                    type: 'stream-end',
                    index: i,
                    name: file.name,
                    size: file.size,
                    checksum: finalChecksum,
                    checksumMode: 'crc32'
                });
            } catch (endErr) {
                isTransferAborted = true;
                showToast("Transfer interrupted before completion.", "error");
                break;
            }
        } else {
            isTransferAborted = true;
            showToast("Connection lost before file finished sending.", "error");
            break;
        }

        await waitForFileVerified(i);
    }

    if (!isTransferAborted) {
        metrics.active = false;
        scheduleMetricsUI(true);
        const totalDurationSec = Math.max(0.1, (performance.now() - metrics.startTime) / 1000);
        const avgSpeed = metrics.transferredTotalBytes / totalDurationSec;
        const verifiedAll = receiverCapabilities.swV2 &&
            currentFiles.every((_, idx) => {
                const v = senderFlowState.verifiedFiles.get(idx);
                return !v || v.ok;
            });

        closeFastLanes();
        releaseScreenWakeLock();

        setTimeout(() => {
            showSuccess(
                `${currentFiles.length} ${hasArchive ? 'Archive' : 'File'}(s) sent successfully!`, 
                false, 
                metrics.transferredTotalBytes, 
                avgSpeed, 
                totalDurationSec,
                verifiedAll
            );
            transferZone.classList.add('hidden');
            updateChannelBadgeUI('');
        }, 350);
    } else {
        closeFastLanes();
        releaseScreenWakeLock();
        updateChannelBadgeUI('');
        if (transferZone) transferZone.classList.add('hidden');
    }
}

function updateProgress(val) {
    if (progressBarFill) progressBarFill.style.width = `${val}%`;
    if (progressPercent) progressPercent.textContent = `${val}%`;
}

// Receiver actions
function startReceivingAcceptedBatch() {
    acquireScreenWakeLock('transfer');
    incomingModal.classList.add('hidden');
    transferZone.classList.remove('hidden');
    radarContainer.classList.add('hidden');
    transferInfo.classList.remove('hidden');

    const totalBatchSize = incomingFiles.reduce((acc, f) => acc + (f.size || 0), 0);
    startMetrics('receive', totalBatchSize, incomingFiles[0]?.size || 0);

    const hasArchive = incomingFiles.some(f => f.isArchive || isArchiveFile(f.name));
    const noun = hasArchive ? 'Archive' : 'File';
    if (transferBadgeText) transferBadgeText.textContent = `📥 Downloading ${noun}`;
    transferTitle.textContent = incomingFiles.length > 1 
        ? `Downloading ${noun} (1/${incomingFiles.length})...`
        : `Downloading ${noun}...`;
    if (progressStatusLabel) progressStatusLabel.textContent = "Requesting high-speed stream from sender...";

    receivedBlobs = [];
    activePipelines.clear();
    earlyChunkQueue.clear();
    if (currentConn && currentConn.open) {
        try {
            currentConn.send({
                type: 'accept',
                protocol: 'sw-v2',
                sessionId: incomingSessionId,
                supportsRawLanes: true,
                supportsWindowAck: true
            });
        } catch (err) {
            metrics.active = false;
            transferZone.classList.add('hidden');
            releaseScreenWakeLock();
            showToast("Connection to sender was lost. Please reconnect.", "error");
        }
    } else {
        metrics.active = false;
        transferZone.classList.add('hidden');
        releaseScreenWakeLock();
        showToast("Connection to sender was lost. Please reconnect.", "error");
    }
}

acceptBtn.addEventListener('click', () => {
    preopenedDirectSave = null;
    startReceivingAcceptedBatch();
});

if (acceptDirectBtn) {
    acceptDirectBtn.addEventListener('click', async () => {
        if (!('showSaveFilePicker' in window) || incomingFiles.length !== 1) {
            preopenedDirectSave = null;
            startReceivingAcceptedBatch();
            return;
        }
        const firstFile = incomingFiles[0];
        const ext = getFileExtension(firstFile.name);
        const pickerOpts = { suggestedName: firstFile.name };
        if (ext && ARCHIVE_MIME_MAP[ext]) {
            pickerOpts.types = [{
                description: `${ext.toUpperCase()} Archive`,
                accept: { [ARCHIVE_MIME_MAP[ext]]: ['.' + ext] }
            }];
        }
        try {
            const fileHandle = await window.showSaveFilePicker(pickerOpts);
            const writable = await fileHandle.createWritable();
            preopenedDirectSave = {
                fileIndex: 0,
                writable,
                name: fileHandle.name || firstFile.name
            };
            startReceivingAcceptedBatch();
        } catch (err) {
            if (err && err.name === 'AbortError') {
                return; // User cancelled save picker; keep modal open
            }
            console.warn('Direct disk picker unavailable, falling back to OPFS/stream:', err);
            preopenedDirectSave = null;
            startReceivingAcceptedBatch();
        }
    });
}

declineBtn.addEventListener('click', () => {
    incomingModal.classList.add('hidden');
    preopenedDirectSave = null;
    incomingSessionId = '';
    releaseScreenWakeLock();
    if (currentConn && currentConn.open) {
        currentConn.send({ type: 'decline' });
    }
});

// --- UI Helpers ---
function updateQR() {
    if (!myPeerId || !qrContainer) return;
    
    qrContainer.innerHTML = '';
    let text = myPeerId;
    let label = "Scan this QR code from another device";
    const urlDisplay = document.getElementById('urlDisplay');
    const siteLocationCode = document.getElementById('siteLocationCode');

    if (currentQrType === 'url') {
        const baseUrl = window.location.origin + window.location.pathname;
        text = baseUrl + '#' + myPeerId;
        label = "Scan this to open site on another device";
        if (siteLocationCode) siteLocationCode.textContent = text;
        if (urlDisplay) urlDisplay.classList.remove('hidden');
    } else if (urlDisplay) {
        urlDisplay.classList.add('hidden');
    }

    if (typeof QRCode !== 'undefined') {
        new QRCode(qrContainer, {
            text: text,
            width: 160,
            height: 160,
            colorDark : "#0f172a",
            colorLight : "#ffffff",
            correctLevel : QRCode.CorrectLevel.H
        });
    }

    const qrLabel = document.getElementById('qrLabel');
    if (qrLabel) qrLabel.textContent = label;
}

// Check for auto-connect in URL hash
window.addEventListener('load', () => {
    const id = extractPeerIdInput(window.location.hash);
    if (isValidConnectionId(id)) {
        targetIdInput.value = id;
        tabBtns.forEach(b => b.classList.remove('active'));
        tabContents.forEach(c => c.classList.remove('active'));
        const recvTabBtn = document.querySelector('[data-tab="receive"]');
        const recvTabPanel = document.getElementById('receiveTab');
        if (recvTabBtn) recvTabBtn.classList.add('active');
        if (recvTabPanel) recvTabPanel.classList.add('active');

        showToast("Auto-filled sender ID from link!");
    }
});

// QR Toggle Listeners
document.getElementById('qrIdBtn').addEventListener('click', () => {
    currentQrType = 'id';
    document.getElementById('qrIdBtn').classList.add('active');
    document.getElementById('qrUrlBtn').classList.remove('active');
    updateQR();
});

document.getElementById('qrUrlBtn').addEventListener('click', () => {
    currentQrType = 'url';
    document.getElementById('qrUrlBtn').classList.add('active');
    document.getElementById('qrIdBtn').classList.remove('active');
    updateQR();
});

function formatBytes(bytes, decimals = 2) {
    if (!bytes || bytes <= 0 || isNaN(bytes)) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

let postDownloadRefreshTimer = null;
let postDownloadCountdownTimer = null;
let lastSuccessWasDownload = false;
let autoRefreshCancelledByUser = false;
let reloadWindowFn = () => {
    if (typeof window !== 'undefined' && window.location && typeof window.location.reload === 'function') {
        window.location.reload();
    }
};

function clearPostDownloadRefreshTimers() {
    if (postDownloadRefreshTimer) {
        clearTimeout(postDownloadRefreshTimer);
        postDownloadRefreshTimer = null;
    }
    if (postDownloadCountdownTimer) {
        clearTimeout(postDownloadCountdownTimer);
        postDownloadCountdownTimer = null;
    }
}

function getPostDownloadRefreshDelayMs() {
    const opfsBytes = receivedBlobs.reduce((acc, item) => acc + (item.opfsFileName ? (item.size || 0) : 0), 0);
    if (opfsBytes > 0) {
        return Math.min(12000, Math.max(4000, Math.ceil(opfsBytes / (128 * 1024 * 1024)) * 1000));
    }
    return 3000;
}

function refreshAppWindow() {
    clearPostDownloadRefreshTimers();
    if (autoRefreshNotice) autoRefreshNotice.classList.add('hidden');
    closeFastLanes();
    if (currentConn) {
        try { currentConn.close(); } catch (e) {}
        currentConn = null;
    }
    if (peer && !peer.destroyed) {
        try { peer.destroy(); } catch (e) {}
    }
    reloadWindowFn();
}

function schedulePostDownloadWindowRefresh() {
    clearPostDownloadRefreshTimers();
    autoRefreshCancelledByUser = false;
    const delayMs = getPostDownloadRefreshDelayMs();
    let remainingSec = Math.max(1, Math.ceil(delayMs / 1000));

    if (autoRefreshNotice && autoRefreshText) {
        autoRefreshText.textContent = `Refreshing window in ${remainingSec}s...`;
        autoRefreshNotice.classList.remove('hidden');
    }

    const tickCountdown = () => {
        remainingSec--;
        if (remainingSec <= 0 || autoRefreshCancelledByUser) return;
        if (autoRefreshText) {
            autoRefreshText.textContent = `Refreshing window in ${remainingSec}s...`;
        }
        postDownloadCountdownTimer = setTimeout(tickCountdown, 1000);
    };
    postDownloadCountdownTimer = setTimeout(tickCountdown, 1000);

    postDownloadRefreshTimer = setTimeout(() => {
        if (!autoRefreshCancelledByUser) {
            refreshAppWindow();
        }
    }, delayMs);
}

function showSuccess(msg, showDownload = false, totalBytes = 0, avgSpeed = 0, durationSec = 0, verified = false) {
    successMsgText.textContent = msg;
    lastSuccessWasDownload = Boolean(showDownload);

    if (integrityVerifiedBadge) {
        if (verified) {
            integrityVerifiedBadge.classList.remove('hidden');
        } else {
            integrityVerifiedBadge.classList.add('hidden');
        }
    }

    if (showDownload && receivedBlobs.length > 0) {
        const hasDownloadableBlobs = receivedBlobs.some(item => Boolean(item.blob));
        if (hasDownloadableBlobs) {
            downloadAgainBtn.classList.remove('hidden');
        } else {
            downloadAgainBtn.classList.add('hidden');
        }

        if (savedFilesList) {
            savedFilesList.innerHTML = '';
            receivedBlobs.forEach(item => {
                const row = document.createElement('div');
                row.className = 'saved-file-item';

                const left = document.createElement('div');
                left.className = 'saved-file-name-wrap';

                const icon = document.createElement('i');
                icon.setAttribute('data-lucide', getFileIcon(item.name));

                const nameSpan = document.createElement('span');
                nameSpan.className = 'saved-file-name';
                nameSpan.textContent = item.name;
                nameSpan.title = item.wasRenamed 
                    ? `Originally: ${item.originalName} → Saved as: ${item.name}` 
                    : item.name;

                left.appendChild(icon);
                left.appendChild(nameSpan);

                const right = document.createElement('div');
                right.className = 'saved-file-meta-right';

                if (item.verified) {
                    const vBadge = document.createElement('span');
                    vBadge.className = 'saved-file-badge verified-badge';
                    vBadge.textContent = 'CRC32 ✓';
                    vBadge.title = 'Byte-exact CRC32 integrity verified';
                    right.appendChild(vBadge);
                }

                if (item.wasRenamed) {
                    const badge = document.createElement('span');
                    badge.className = 'saved-file-badge';
                    badge.textContent = 'Numbered (duplicate)';
                    badge.title = `File name was already in use. Saved with continuous serial number.`;
                    right.appendChild(badge);
                }

                const sizeSpan = document.createElement('span');
                sizeSpan.className = 'saved-file-size';
                sizeSpan.textContent = formatBytes(item.size || 0);
                right.appendChild(sizeSpan);

                row.appendChild(left);
                row.appendChild(right);
                savedFilesList.appendChild(row);
            });
            savedFilesList.classList.remove('hidden');
        }
    } else {
        downloadAgainBtn.classList.add('hidden');
        if (savedFilesList) {
            savedFilesList.innerHTML = '';
            savedFilesList.classList.add('hidden');
        }
    }

    if (transferSummaryBox && totalBytes > 0) {
        transferSummaryBox.classList.remove('hidden');
        if (sumTotalSize) sumTotalSize.textContent = formatBytes(totalBytes);
        if (sumAvgSpeed) sumAvgSpeed.textContent = formatSpeed(avgSpeed);
        if (sumTimeTaken) sumTimeTaken.textContent = durationSec < 1 ? '< 1s' : `${durationSec.toFixed(1)}s`;
    } else if (transferSummaryBox) {
        transferSummaryBox.classList.add('hidden');
    }

    successModal.classList.remove('hidden');
    refreshIcons();

    if (showDownload && receivedBlobs.length > 0) {
        schedulePostDownloadWindowRefresh();
    } else {
        clearPostDownloadRefreshTimers();
        if (autoRefreshNotice) autoRefreshNotice.classList.add('hidden');
    }
}

if (cancelAutoRefreshBtn) {
    cancelAutoRefreshBtn.addEventListener('click', () => {
        autoRefreshCancelledByUser = true;
        clearPostDownloadRefreshTimers();
        if (autoRefreshNotice) autoRefreshNotice.classList.add('hidden');
        showToast('Auto-refresh cancelled.');
    });
}

downloadAgainBtn.addEventListener('click', () => {
    receivedBlobs.forEach(item => {
        if (!item.blob) return;
        triggerBrowserDownload(item.blob, item.name);
        showToast(`Downloaded "${item.name}" (${formatBytes(item.size || item.blob.size)})`, 'info', true);
    });
    if (lastSuccessWasDownload && !autoRefreshCancelledByUser) {
        schedulePostDownloadWindowRefresh();
    }
});

closeSuccessBtn.addEventListener('click', () => {
    const shouldReloadNow = lastSuccessWasDownload && !autoRefreshCancelledByUser;
    clearPostDownloadRefreshTimers();
    if (autoRefreshNotice) autoRefreshNotice.classList.add('hidden');
    successModal.classList.add('hidden');
    if (savedFilesList) {
        savedFilesList.innerHTML = '';
        savedFilesList.classList.add('hidden');
    }
    receivedBlobs.forEach(item => {
        if (item.opfsFileName) {
            scheduleOpfsFileRemoval(item.opfsFileName, 120000);
        }
    });
    receivedBlobs = []; // Clear blobs after closing
    lastSuccessWasDownload = false;
    if (shouldReloadNow) {
        refreshAppWindow();
    }
});

// Copy ID (supports HTTPS Clipboard API and non-HTTPS LAN fallback)
function copyTextSafely(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        return navigator.clipboard.writeText(text).then(() => true).catch(() => false);
    }
    try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.cssText = 'position:fixed;left:-9999px;opacity:0;';
        document.body.appendChild(ta);
        ta.select();
        const ok = typeof document.execCommand === 'function' ? document.execCommand('copy') : false;
        document.body.removeChild(ta);
        return Promise.resolve(ok);
    } catch (e) {
        return Promise.resolve(false);
    }
}

document.getElementById('copyIdBtn').addEventListener('click', () => {
    const idVal = myIdEl ? myIdEl.textContent : '';
    copyTextSafely(idVal).then((ok) => {
        showToast(ok ? "Connection ID copied!" : "Copy failed — select ID manually.", ok ? "info" : "error");
    });
});

// Manual Connect Button
if (targetIdInput) {
    targetIdInput.addEventListener('input', () => {
        if (currentFiles.length > 0) renderSelectedFilesPanel();
    });
}
connectBtn.addEventListener('click', () => {
    const targetId = extractPeerIdInput(targetIdInput ? targetIdInput.value : '');
    if (!targetId) {
        showToast("Enter the ID of the peer.", "error");
        return;
    }
    if (targetIdInput && targetIdInput.value !== targetId) {
        targetIdInput.value = targetId;
    }
    if (myPeerId && targetId === myPeerId.toUpperCase()) {
        showToast("Cannot connect to your own device ID.", "error");
        return;
    }
    if (currentConn && currentConn.open && currentConn.peer && currentConn.peer.toUpperCase() === targetId) {
        if (currentFiles.length > 0) {
            sendMetadataBatch(currentConn);
        } else {
            showToast("Already connected to this peer! Waiting for files...");
        }
        return;
    }
    if (currentFiles.length > 0) {
        initiateSend(targetId);
    } else {
        initiateReceive(targetId);
    }
});

// Cancel Transfer Logic
cancelTransferBtn.addEventListener('click', () => {
    isTransferAborted = true;
    metrics.active = false;
    incomingSessionId = '';
    wakeSendWaiters();
    closeFastLanes();
    abortActivePipelines();
    releaseScreenWakeLock();
    if (currentConn && currentConn.open) {
        try {
            currentConn.send({ type: 'cancel' });
            currentConn.close();
        } catch (e) {}
    }
    transferZone.classList.add('hidden');
    if (radarContainer) radarContainer.classList.add('hidden');
    updateChannelBadgeUI('');
    showToast("Transfer Aborted", "error");
});

// --- Mobile Screen Wake Lock Manager (keeps screen awake while sharing/downloading) ---
let wakeLockSentinel = null;
let wakeLockDesired = false;
let wakeLockReason = ''; // 'queued' | 'transfer'
let fallbackWakeVideo = null;
let fallbackWakeStream = null;

function updateWakeLockUI(isActive) {
    if (wakeLockBadge) {
        if (isActive && wakeLockReason === 'transfer') {
            wakeLockBadge.classList.remove('hidden');
        } else {
            wakeLockBadge.classList.add('hidden');
        }
    }
    if (queueWakeBadge) {
        if (isActive && wakeLockReason === 'queued' && currentFiles && currentFiles.length > 0) {
            queueWakeBadge.classList.remove('hidden');
        } else {
            queueWakeBadge.classList.add('hidden');
        }
    }
}

function startFallbackWakeVideo() {
    if (fallbackWakeVideo || typeof document === 'undefined') return false;
    try {
        const c = document.createElement('canvas');
        c.width = 2;
        c.height = 2;
        if (typeof c.captureStream !== 'function') return false;
        const stream = c.captureStream(1);
        const video = document.createElement('video');
        video.setAttribute('playsinline', '');
        video.setAttribute('aria-hidden', 'true');
        video.muted = true;
        video.loop = true;
        video.style.cssText = 'position:fixed;width:1px;height:1px;opacity:0.001;pointer-events:none;top:0;left:0;';
        video.srcObject = stream;
        if (document.body) document.body.appendChild(video);
        const playRes = typeof video.play === 'function' ? video.play() : null;
        if (playRes && typeof playRes.catch === 'function') {
            playRes.catch(() => {});
        }
        fallbackWakeStream = stream;
        fallbackWakeVideo = video;
        return true;
    } catch (e) {
        return false;
    }
}

function stopFallbackWakeVideo() {
    if (fallbackWakeStream) {
        try {
            fallbackWakeStream.getTracks().forEach(t => t.stop());
        } catch (e) {}
        fallbackWakeStream = null;
    }
    if (fallbackWakeVideo) {
        try {
            if (typeof fallbackWakeVideo.pause === 'function') fallbackWakeVideo.pause();
            fallbackWakeVideo.srcObject = null;
            if (fallbackWakeVideo.parentNode) fallbackWakeVideo.parentNode.removeChild(fallbackWakeVideo);
        } catch (e) {}
        fallbackWakeVideo = null;
    }
}

async function acquireScreenWakeLock(reason = 'transfer') {
    wakeLockDesired = true;
    wakeLockReason = reason;
    updateWakeLockUI(true);

    if (typeof navigator !== 'undefined' && navigator.wakeLock && typeof navigator.wakeLock.request === 'function') {
        if (wakeLockSentinel && !wakeLockSentinel.released) {
            return true;
        }
        try {
            const sentinel = await navigator.wakeLock.request('screen');
            // Guard against race if transfer already finished/cancelled while awaiting Wake Lock
            if (!wakeLockDesired) {
                try { await sentinel.release(); } catch (e) {}
                updateWakeLockUI(false);
                return false;
            }
            wakeLockSentinel = sentinel;
            if (typeof sentinel.addEventListener === 'function') {
                sentinel.addEventListener('release', () => {
                    if (wakeLockSentinel === sentinel) {
                        wakeLockSentinel = null;
                    }
                    updateWakeLockUI(wakeLockDesired && Boolean(wakeLockSentinel || fallbackWakeVideo));
                });
            }
            stopFallbackWakeVideo();
            updateWakeLockUI(true);
            return true;
        } catch (err) {
            // Fall through to silent video fallback when native Wake Lock is rejected or restricted
            const fallbackOk = startFallbackWakeVideo();
            updateWakeLockUI(fallbackOk);
            return fallbackOk;
        }
    }

    const fallbackOk = startFallbackWakeVideo();
    updateWakeLockUI(fallbackOk);
    return fallbackOk;
}

async function releaseScreenWakeLock() {
    wakeLockDesired = false;
    wakeLockReason = '';
    stopFallbackWakeVideo();
    if (wakeLockSentinel) {
        const s = wakeLockSentinel;
        wakeLockSentinel = null;
        try {
            await s.release();
        } catch (e) {}
    }
    updateWakeLockUI(false);
}

if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
    document.addEventListener('visibilitychange', () => {
        if (wakeLockDesired && document.visibilityState === 'visible') {
            acquireScreenWakeLock(wakeLockReason || 'transfer');
        }
    });
}

function setActiveTransferMode(targetMethod) {
    activeTransferMode = TRANSFER_PROFILES[targetMethod] ? targetMethod : 'Smart Connect';
    methodIcons.forEach(icon => {
        if (icon.dataset.method === activeTransferMode) {
            icon.classList.add('active');
        } else {
            icon.classList.remove('active');
        }
    });
    if (methodLabel) {
        methodLabel.textContent = `Optimizing for ${activeTransferMode}...`;
    }
    renderSelectedFilesPanel();
    showToast(`Switched to ${activeTransferMode} mode`);
}

// Method Switching (applies real transfer profile settings)
methodIcons.forEach(icon => {
    icon.addEventListener('click', () => {
        setActiveTransferMode(icon.dataset.method);
    });
});

// --- Logo QR Modal Logic ---
const logoBtn = document.getElementById('logoBtn');
const logoQrModal = document.getElementById('logoQrModal');
const closeLogoQrBtn = document.getElementById('closeLogoQrBtn');
const logoQrCodeContainer = document.getElementById('logoQrCodeContainer');
let logoQrInstance = null;

logoBtn.addEventListener('click', () => {
    logoQrModal.classList.remove('hidden');
    
    // Generate URL including Peer ID if available
    const baseUrl = window.location.origin + window.location.pathname;
    const text = baseUrl + (myPeerId ? '#' + myPeerId : '');
    
    if (typeof QRCode !== 'undefined') {
        if (!logoQrInstance) {
            logoQrInstance = new QRCode(logoQrCodeContainer, {
                text: text,
                width: 180,
                height: 180,
                colorDark : "#0f172a",
                colorLight : "#ffffff",
                correctLevel : QRCode.CorrectLevel.H
            });
        } else {
            logoQrInstance.clear();
            logoQrInstance.makeCode(text);
        }
    }
});

closeLogoQrBtn.addEventListener('click', () => {
    logoQrModal.classList.add('hidden');
});

// --- Help & Connection Guide Modal Logic ---
const syncHelpBtn = document.getElementById('syncHelpBtn');
const helpGuideModal = document.getElementById('helpGuideModal');
const closeHelpGuideBtn = document.getElementById('closeHelpGuideBtn');
const closeHelpGuideBtn2 = document.getElementById('closeHelpGuideBtn2');

function openHelpGuide() {
    if (!helpGuideModal) return;
    helpGuideModal.classList.remove('hidden');
    syncActiveGuideMethod();
    refreshIcons();
}

function closeHelpGuide() {
    if (!helpGuideModal) return;
    helpGuideModal.classList.add('hidden');
}

if (syncHelpBtn) {
    syncHelpBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        openHelpGuide();
    });
}

if (closeHelpGuideBtn) closeHelpGuideBtn.addEventListener('click', closeHelpGuide);
if (closeHelpGuideBtn2) closeHelpGuideBtn2.addEventListener('click', closeHelpGuide);

if (helpGuideModal) {
    helpGuideModal.addEventListener('click', (e) => {
        if (e.target === helpGuideModal) {
            closeHelpGuide();
        }
    });
}

// Sync active method with guide cards
function syncActiveGuideMethod() {
    const activeIcon = document.querySelector('.method-icon.active');
    const activeMethod = activeIcon ? activeIcon.dataset.method : 'Smart Connect';
    
    document.querySelectorAll('.help-option-card').forEach(card => {
        const cardMethod = card.getAttribute('data-guide-method');
        const btnSpan = card.querySelector('.option-select-btn span');
        if (cardMethod === activeMethod) {
            card.classList.add('active');
            if (btnSpan) btnSpan.textContent = 'Active Mode';
        } else {
            card.classList.remove('active');
            if (btnSpan) btnSpan.textContent = `Activate ${cardMethod}`;
        }
    });
}

// Method selection from help guide
document.querySelectorAll('.option-select-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const targetMethod = btn.getAttribute('data-method-target');
        if (targetMethod) {
            setActiveTransferMode(targetMethod);
            syncActiveGuideMethod();
        }
    });
});

// Allow clicking the card directly
document.querySelectorAll('.help-option-card').forEach(card => {
    card.addEventListener('click', () => {
        const targetMethod = card.getAttribute('data-guide-method');
        if (targetMethod) {
            setActiveTransferMode(targetMethod);
            syncActiveGuideMethod();
        }
    });
});

// Global keyboard shortcut (ESC to dismiss modals)
window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        if (helpGuideModal && !helpGuideModal.classList.contains('hidden')) closeHelpGuide();
        if (logoQrModal && !logoQrModal.classList.contains('hidden')) logoQrModal.classList.add('hidden');
        if (scanModal && !scanModal.classList.contains('hidden')) stopScanner();
    }
});

// --- Theme Toggle Logic ---
const themeToggleBtn = document.getElementById('themeToggleBtn');

function getStoredTheme() {
    const saved = localStorage.getItem('sharewith-theme');
    if (saved === 'light' || saved === 'dark') return saved;
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
        return 'light';
    }
    return 'dark';
}

function updateThemeUI(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    if (!themeToggleBtn) return;
    
    const isDark = theme === 'dark';
    themeToggleBtn.innerHTML = `<i data-lucide="${isDark ? 'sun' : 'moon'}"></i>`;
    const label = isDark ? 'Switch to light mode' : 'Switch to dark mode';
    themeToggleBtn.setAttribute('title', label);
    themeToggleBtn.setAttribute('aria-label', label);
    refreshIcons();
}

function setTheme(theme, showNotification = false) {
    localStorage.setItem('sharewith-theme', theme);
    updateThemeUI(theme);
    if (showNotification) {
        showToast(`Theme switched to ${theme.charAt(0).toUpperCase() + theme.slice(1)} mode`);
    }
}

// Initialize theme UI
updateThemeUI(getStoredTheme());

if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        setTheme(newTheme, true);
    });
}

// Listen to system theme preference changes if user hasn't explicitly set one
if (window.matchMedia) {
    window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', (e) => {
        if (!localStorage.getItem('sharewith-theme')) {
            updateThemeUI(e.matches ? 'light' : 'dark');
        }
    });
}

// --- First-Time Welcome Onboarding Notification ---
const welcomeNotification = document.getElementById('welcomeNotification');
const closeWelcomeBtn = document.getElementById('closeWelcomeBtn');
const welcomeGuideBtn = document.getElementById('welcomeGuideBtn');
const welcomeDismissBtn = document.getElementById('welcomeDismissBtn');

const FIRST_TIME_WELCOME_KEY = 'sharewith-welcome-shown';

function isFirstTimeUser() {
    try {
        return !localStorage.getItem(FIRST_TIME_WELCOME_KEY);
    } catch (e) {
        return false;
    }
}

function showWelcomeNotification() {
    if (!welcomeNotification) return;
    welcomeNotification.classList.remove('hidden');
    refreshIcons();
}

function dismissWelcomeNotification() {
    if (!welcomeNotification) return;
    welcomeNotification.classList.add('hidden');
    try {
        localStorage.setItem(FIRST_TIME_WELCOME_KEY, 'true');
    } catch (e) {}
}

function checkFirstTimeWelcome() {
    // Welcome notification disabled — only download file notifications are displayed
    dismissWelcomeNotification();
}

if (closeWelcomeBtn) closeWelcomeBtn.addEventListener('click', dismissWelcomeNotification);
if (welcomeDismissBtn) welcomeDismissBtn.addEventListener('click', dismissWelcomeNotification);
if (welcomeGuideBtn) {
    welcomeGuideBtn.addEventListener('click', () => {
        dismissWelcomeNotification();
        openHelpGuide();
    });
}

// Check first-time welcome notification on startup
checkFirstTimeWelcome();

// Expose ShareWith core APIs for testing, automation, and modular access
if (typeof window !== 'undefined') {
    window.ShareWith = {
        getFileIcon,
        isArchiveFile,
        getArchiveLabel,
        resolveFileMimeType,
        formatBytes,
        formatSpeed,
        formatEta,
        crc32Update,
        crc32Finish,
        crc32Compute,
        encodeBinaryChunkFrame,
        decodeBinaryChunkFrame,
        buildStreamingZipFile,
        getOptimalChunkSize,
        getActiveProfile,
        setActiveTransferMode,
        getDownloadedFilesHistory,
        recordDownloadedFileName,
        isFileNameTaken,
        getUniqueDownloadName,
        sessionDownloadedFiles,
        startMetrics,
        recordProgressBytes,
        updateMetricsUI,
        getStoredTheme,
        setTheme,
        updateThemeUI,
        handleConnection,
        registerIncomingFastLane,
        sendMetadataBatch,
        sendFileDataBatch,
        showToast,
        showSuccess,
        initPeer,
        refreshConnection,
        getStableConnectionId,
        CONNECTION_ID_KEY,
        acquireScreenWakeLock,
        releaseScreenWakeLock,
        getWakeLockState: () => ({
            desired: wakeLockDesired,
            reason: wakeLockReason,
            active: Boolean((wakeLockSentinel && !wakeLockSentinel.released) || fallbackWakeVideo)
        }),
        refreshAppWindow,
        setReloadWindowHandler: (fn) => { reloadWindowFn = fn; },
        clearPostDownloadRefreshTimers,
        cleanupStaleOpfsFiles,
        CHUNK_SIZE,
        BUFFER_LOW_WATER,
        DISK_STREAM_THRESHOLD,
        FIRST_TIME_WELCOME_KEY,
        isFirstTimeUser,
        showWelcomeNotification,
        dismissWelcomeNotification,
        checkFirstTimeWelcome,
        getPeer: () => peer,
        getMyPeerId: () => myPeerId,
        setMyPeerId: (id) => { myPeerId = id; },
        getCurrentConn: () => currentConn,
        setCurrentConn: (conn) => { currentConn = conn; },
        getCurrentFiles: () => currentFiles,
        setCurrentFiles: (files) => { currentFiles = files; },
        getIncomingFiles: () => incomingFiles,
        setIncomingFiles: (files) => { incomingFiles = files; },
        getReceivedBlobs: () => receivedBlobs,
        getFastLanes: () => fastLanes,
        getActivePipelines: () => activePipelines,
        getMetrics: () => metrics,
        getReceiveState: () => receiveState,
        resetReceiveState: () => {
            abortActivePipelines();
            closeFastLanes();
            incomingSessionId = '';
            receiveState = {
                active: false,
                currentFileIndex: 0,
                currentChunks: [],
                receivedBytesForFile: 0
            };
            incomingFiles = [];
            receivedBlobs = [];
        }
    };
}

// Initial Start
if (typeof window !== 'undefined' && !window.__DISABLE_AUTO_INIT_PEER__) {
    cleanupStaleOpfsFiles();
    initPeer();
    window.addEventListener('beforeunload', () => {
        if (peer && !peer.destroyed) {
            try { peer.destroy(); } catch (e) {}
        }
    });
}



