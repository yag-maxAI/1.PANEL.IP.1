import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../home/components/Navbar';

interface RealSysInfo {
  platform: string;
  cores: number;
  memory: number | null;
  language: string;
  languages: string[];
  screenW: number;
  screenH: number;
  availW: number;
  availH: number;
  colorDepth: number;
  pixelRatio: number;
  online: boolean;
  userAgent: string;
  vendor: string;
  onLine: boolean;
  pdfViewerEnabled: boolean;
  hardwareConcurrency: number;
  deviceMemory: number | null;
  maxTouchPoints: number;
  cookieEnabled: boolean;
  connectionType: string;
  downlink: number | null;
  effectiveType: string;
  rtt: number | null;
  saveData: boolean;
  batteryLevel: number | null;
  batteryCharging: boolean | null;
  timeZone: string;
  performanceEntries: number;
  loadTime: number;
  domReadyTime: number;
  referrer: string;
  url: string;
  protocol: string;
  host: string;
  hostname: string;
  pathname: string;
  hash: string;
  search: string;
  historyLength: number;
  timezoneOffset: number;
  clipboardRead: boolean;
  clipboardWrite: boolean;
  notifications: boolean;
  webdriver: boolean;
  doNotTrack: string | null;
  plugins: string[];
  mimeTypes: string[];
  javaEnabled: boolean;
  buildID: string | null;
  product: string;
  productSub: string;
  oscpu: string | null;
  geolocationLat: number | null;
  geolocationLng: number | null;
  geolocationAccuracy: number | null;
  storageQuota: number | null;
  storageUsage: number | null;
  localStorageItems: number;
  sessionStorageItems: number;
  cookiesCount: number;
  serviceWorkerActive: boolean;
  bluetoothAvailable: boolean;
  usbAvailable: boolean;
  nfcAvailable: boolean;
  wakeLockAvailable: boolean;
  deviceOrientationSupported: boolean;
  vibrationSupported: boolean;
  webglRenderer: string;
  webglVendor: string;
  canvasFingerprint: string;
  audioFingerprint: string | null;
  fontList: string[];
  webpSupport: boolean;
  avifSupport: boolean;
  touchEventSupported: boolean;
  pointerEventSupported: boolean;
  speechRecognitionSupported: boolean;
  paymentRequestSupported: boolean;
  credentialManagementSupported: boolean;
  permissionsQuerySupported: boolean;
  getUserMediaSupported: boolean;
  getDisplayMediaSupported: boolean;
  mediaCapabilitiesDecodingInfo: boolean;
  prefersDarkMode: boolean;
  prefersReducedMotion: boolean;
  prefersContrast: string;
  prefersColorScheme: string;
  forcedColors: boolean;
  invertedColors: boolean;
  mathMLSupport: boolean;
  dateTimeFormat: string;
  numberingSystem: string;
  calendar: string;
  hourCycle: string;
  region: string;
  currency: string;
  firstPaint: number | null;
  firstContentfulPaint: number | null;
  largestContentfulPaint: number | null;
  domInteractive: number;
  domComplete: number;
  responseEnd: number;
  navigationType: string;
  redirectCount: number;
  serviceWorkerControlled: boolean;
  serviceWorkerState: string;
  networkInformationDownlink: number | null;
  networkInformationRtt: number | null;
  webShareSupported: boolean;
  contactsPickerSupported: boolean;
  idleDetectionSupported: boolean;
  screenOrientation: string;
  screenOrientationAngle: number;
  devicePixelRatio: number;
  logicalProcessors: number;
  deviceMemoryTier: string;
  prefersReducedTransparency: boolean;
  prefersReducedData: boolean;
  standaloneDisplayMode: boolean;
  displayMode: string;
  installedRelatedApps: string[];
}

function gatherSystemInfo(): RealSysInfo {
  const nav = navigator as any;
  const conn = (nav.connection || nav.mozConnection || nav.webkitConnection) as any;
  const perf = performance as any;
  const screenObj = window.screen;
  const loc = window.location;
  const doc = document;

  // WebGL fingerprint
  let webglRenderer = 'Unknown';
  let webglVendor = 'Unknown';
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    if (gl) {
      const dbg = gl.getExtension('WEBGL_debug_renderer_info');
      if (dbg) {
        webglRenderer = gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || 'Unknown';
        webglVendor = gl.getParameter(dbg.UNMASKED_VENDOR_WEBGL) || 'Unknown';
      }
    }
  } catch { /* noop */ }

  // Canvas fingerprint (simplified hash)
  let canvasFingerprint = 'N/A';
  try {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (ctx) {
      canvas.width = 200;
      canvas.height = 50;
      ctx.textBaseline = 'top';
      ctx.font = '14px Arial';
      ctx.fillStyle = '#f60';
      ctx.fillRect(0, 0, 200, 50);
      ctx.fillStyle = '#069';
      ctx.fillText('1.ROOT.PANEL.1', 2, 15);
      ctx.fillStyle = 'rgba(102, 204, 0, 0.7)';
      ctx.fillText('root@panel:~#', 4, 30);
      canvasFingerprint = canvas.toDataURL().slice(-24);
    }
  } catch { /* noop */ }

  // Audio fingerprint
  let audioFingerprint: string | null = null;
  try {
    const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const analyser = audioCtx.createAnalyser();
    const gain = audioCtx.createGain();
    const script = audioCtx.createScriptProcessor(4096, 1, 1);
    osc.type = 'triangle';
    osc.frequency.value = 10000;
    gain.gain.value = 0;
    osc.connect(analyser);
    analyser.connect(script);
    script.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(0);
    const data = new Float32Array(analyser.frequencyBinCount);
    analyser.getFloatFrequencyData(data);
    audioFingerprint = data.slice(0, 5).map((v) => v.toFixed(2)).join(',');
    osc.stop();
    audioCtx.close();
  } catch { /* noop */ }

  // Font detection
  const fontList = [
    'Arial', 'Courier New', 'Georgia', 'Times New Roman', 'Verdana',
    'Helvetica', 'Tahoma', 'Trebuchet MS', 'Impact', 'Comic Sans MS',
    'Palatino Linotype', 'Book Antiqua', 'Arial Black', 'Lucida Console',
  ];
  const detectedFonts: string[] = [];
  const baseFonts = ['monospace', 'sans-serif', 'serif'];
  const testString = 'mmmmmmmmlli';
  const testSize = '72px';
  const body = document.body;
  const span = document.createElement('span');
  span.style.position = 'absolute';
  span.style.left = '-9999px';
  span.style.fontSize = testSize;
  span.innerHTML = testString;
  const defaultWidths: Record<string, number> = {};
  const defaultHeights: Record<string, number> = {};
  for (const base of baseFonts) {
    span.style.fontFamily = base;
    body.appendChild(span);
    defaultWidths[base] = span.offsetWidth;
    defaultHeights[base] = span.offsetHeight;
    body.removeChild(span);
  }
  for (const font of fontList) {
    let detected = false;
    for (const base of baseFonts) {
      span.style.fontFamily = `${font},${base}`;
      body.appendChild(span);
      const matched = span.offsetWidth !== defaultWidths[base] || span.offsetHeight !== defaultHeights[base];
      body.removeChild(span);
      if (matched) { detected = true; break; }
    }
    if (detected) detectedFonts.push(font);
  }

  // Storage
  let storageQuota: number | null = null;
  let storageUsage: number | null = null;
  if (nav.storage && nav.storage.estimate) {
    try {
      nav.storage.estimate().then((est: any) => {
        storageQuota = est.quota || null;
        storageUsage = est.usage || null;
      }).catch(() => { /* noop */ });
    } catch { /* noop */ }
  }

  // Timing
  const timing = perf.timing;
  let loadTime = 0;
  let domReadyTime = 0;
  let domInteractive = 0;
  let domComplete = 0;
  let responseEnd = 0;
  if (timing) {
    loadTime = timing.loadEventEnd - timing.navigationStart;
    domReadyTime = timing.domContentLoadedEventEnd - timing.navigationStart;
    domInteractive = timing.domInteractive - timing.navigationStart;
    domComplete = timing.domComplete - timing.navigationStart;
    responseEnd = timing.responseEnd - timing.navigationStart;
  }

  // Navigation entries
  const navEntries = perf.getEntriesByType && perf.getEntriesByType('navigation');
  const navEntry = navEntries && navEntries[0] ? navEntries[0] as any : null;

  // Paint entries
  const paintEntries = perf.getEntriesByType && perf.getEntriesByType('paint');
  let firstPaint: number | null = null;
  let firstContentfulPaint: number | null = null;
  for (const pe of paintEntries || []) {
    const p = pe as PerformanceEntry;
    if (p.name === 'first-paint') firstPaint = p.startTime;
    if (p.name === 'first-contentful-paint') firstContentfulPaint = p.startTime;
  }

  // LCP
  let largestContentfulPaint: number | null = null;
  const lcpEntries = perf.getEntriesByType && perf.getEntriesByType('largest-contentful-paint');
  if (lcpEntries && lcpEntries.length > 0) {
    largestContentfulPaint = (lcpEntries[lcpEntries.length - 1] as PerformanceEntry).startTime;
  }

  // Service Worker
  let serviceWorkerActive = false;
  let serviceWorkerControlled = false;
  let serviceWorkerState = 'N/A';
  if (nav.serviceWorker) {
    serviceWorkerControlled = nav.serviceWorker.controller !== null;
    serviceWorkerActive = serviceWorkerControlled;
    serviceWorkerState = nav.serviceWorker.controller?.state || 'N/A';
  }

  // Cookie count
  let cookiesCount = 0;
  try { cookiesCount = doc.cookie.split(';').filter((c) => c.trim()).length; } catch { /* noop */ }

  // Storage items
  let localStorageItems = 0;
  let sessionStorageItems = 0;
  try { localStorageItems = localStorage.length; } catch { /* noop */ }
  try { sessionStorageItems = sessionStorage.length; } catch { /* noop */ }

  // Media capabilities
  let mediaCapabilitiesDecodingInfo = false;
  if (nav.mediaCapabilities && nav.mediaCapabilities.decodingInfo) {
    mediaCapabilitiesDecodingInfo = true;
  }

  // Feature detection
  const supports = (api: string) => api in window || api in nav;

  // Timezone
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const dateTimeFormat = new Intl.DateTimeFormat(nav.language).resolvedOptions();

  // Permissions
  let clipboardRead = false;
  let clipboardWrite = false;
  let notifications = false;
  let webShareSupported = false;
  let contactsPickerSupported = false;
  let idleDetectionSupported = false;
  let permissionsQuerySupported = false;
  let getUserMediaSupported = false;
  let getDisplayMediaSupported = false;
  try {
    if (nav.permissions) {
      permissionsQuerySupported = true;
      nav.permissions.query({ name: 'clipboard-read' as any }).then((r: any) => { clipboardRead = r.state === 'granted'; }).catch(() => {});
      nav.permissions.query({ name: 'clipboard-write' as any }).then((r: any) => { clipboardWrite = r.state === 'granted'; }).catch(() => {});
      nav.permissions.query({ name: 'notifications' }).then((r: any) => { notifications = r.state === 'granted'; }).catch(() => {});
    }
    webShareSupported = 'share' in nav;
    contactsPickerSupported = 'contacts' in nav && 'ContactsManager' in window;
    idleDetectionSupported = 'IdleDetector' in window;
    getUserMediaSupported = !!(nav.mediaDevices && nav.mediaDevices.getUserMedia);
    getDisplayMediaSupported = !!(nav.mediaDevices && nav.mediaDevices.getDisplayMedia);
  } catch { /* noop */ }

  // Webdriver detection
  const webdriver = nav.webdriver || false;

  // Plugins & MIME types
  const plugins: string[] = [];
  const mimeTypes: string[] = [];
  try {
    for (let i = 0; i < nav.plugins.length; i++) {
      plugins.push(nav.plugins[i].name);
    }
    for (let i = 0; i < nav.mimeTypes.length; i++) {
      mimeTypes.push(nav.mimeTypes[i].type);
    }
  } catch { /* noop */ }

  // Image format support
  const checkImgFormat = (format: string) => {
    const img = document.createElement('img');
    const src = `data:image/${format};base64,`;
    return img.src !== src;
  };
  let webpSupport = false;
  let avifSupport = false;
  const canvas = document.createElement('canvas');
  canvas.width = 1;
  canvas.height = 1;
  try { webpSupport = canvas.toDataURL('image/webp').indexOf('data:image/webp') === 0; } catch { /* noop */ }

  // Media Queries
  const prefersDarkMode = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const prefersReducedTransparency = window.matchMedia('(prefers-reduced-transparency: reduce)').matches;
  const prefersReducedData = window.matchMedia('(prefers-reduced-data: reduce)').matches;
  const prefersContrast = window.matchMedia('(prefers-contrast: more)').matches ? 'more' :
    window.matchMedia('(prefers-contrast: less)').matches ? 'less' : 'no-preference';
  const prefersColorScheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' :
    window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'no-preference';
  const forcedColors = window.matchMedia('(forced-colors: active)').matches;
  const invertedColors = window.matchMedia('(inverted-colors: inverted)').matches;

  // Standalone / display mode
  const standaloneDisplayMode = window.matchMedia('(display-mode: standalone)').matches;
  const displayMode = standaloneDisplayMode ? 'standalone' : 'browser';

  // Installed related apps
  const installedRelatedApps: string[] = [];
  if ((nav as any).getInstalledRelatedApps && window.self === window.top) {
    try {
      (nav as any).getInstalledRelatedApps().then((apps: any[]) => {
        apps.forEach((a) => installedRelatedApps.push(a.id || a.platform));
      }).catch(() => { /* noop */ });
    } catch { /* noop */ }
  }

  return {
    platform: nav.platform || 'Unknown',
    cores: nav.hardwareConcurrency || 1,
    memory: nav.deviceMemory || null,
    language: nav.language || 'Unknown',
    languages: Array.from(nav.languages || []),
    screenW: screenObj.width,
    screenH: screenObj.height,
    availW: screenObj.availWidth,
    availH: screenObj.availHeight,
    colorDepth: screenObj.colorDepth,
    pixelRatio: window.devicePixelRatio || 1,
    online: nav.onLine,
    userAgent: nav.userAgent,
    vendor: nav.vendor || 'Unknown',
    onLine: nav.onLine,
    pdfViewerEnabled: nav.pdfViewerEnabled || false,
    hardwareConcurrency: nav.hardwareConcurrency || 1,
    deviceMemory: nav.deviceMemory || null,
    maxTouchPoints: nav.maxTouchPoints || 0,
    cookieEnabled: nav.cookieEnabled,
    connectionType: conn?.effectiveType || 'Unknown',
    downlink: conn?.downlink || null,
    effectiveType: conn?.effectiveType || 'Unknown',
    rtt: conn?.rtt || null,
    saveData: conn?.saveData || false,
    batteryLevel: null,
    batteryCharging: null,
    timeZone,
    performanceEntries: perf.getEntries().length,
    loadTime,
    domReadyTime,
    referrer: doc.referrer || 'Direct',
    url: loc.href,
    protocol: loc.protocol,
    host: loc.host,
    hostname: loc.hostname,
    pathname: loc.pathname,
    hash: loc.hash,
    search: loc.search,
    historyLength: window.history.length,
    timezoneOffset: new Date().getTimezoneOffset(),
    clipboardRead,
    clipboardWrite,
    notifications,
    webdriver,
    doNotTrack: nav.doNotTrack || null,
    plugins,
    mimeTypes,
    javaEnabled: nav.javaEnabled ? nav.javaEnabled() : false,
    buildID: (nav as any).buildID || null,
    product: nav.product || 'Unknown',
    productSub: nav.productSub || 'Unknown',
    oscpu: (nav as any).oscpu || null,
    geolocationLat: null,
    geolocationLng: null,
    geolocationAccuracy: null,
    storageQuota,
    storageUsage,
    localStorageItems,
    sessionStorageItems,
    cookiesCount,
    serviceWorkerActive,
    serviceWorkerControlled,
    serviceWorkerState,
    networkInformationDownlink: conn?.downlink || null,
    networkInformationRtt: conn?.rtt || null,
    bluetoothAvailable: 'bluetooth' in nav,
    usbAvailable: 'usb' in nav,
    nfcAvailable: 'nfc' in nav,
    wakeLockAvailable: 'wakeLock' in nav,
    deviceOrientationSupported: 'DeviceOrientationEvent' in window,
    vibrationSupported: 'vibrate' in nav,
    webglRenderer,
    webglVendor,
    canvasFingerprint,
    audioFingerprint,
    fontList: detectedFonts,
    webpSupport,
    avifSupport,
    touchEventSupported: 'ontouchstart' in window,
    pointerEventSupported: 'PointerEvent' in window,
    speechRecognitionSupported: 'SpeechRecognition' in window || 'webkitSpeechRecognition' in window,
    paymentRequestSupported: 'PaymentRequest' in window,
    credentialManagementSupported: 'credentials' in nav,
    permissionsQuerySupported,
    getUserMediaSupported,
    getDisplayMediaSupported,
    mediaCapabilitiesDecodingInfo,
    prefersDarkMode,
    prefersReducedMotion,
    prefersContrast,
    prefersColorScheme,
    forcedColors,
    invertedColors,
    mathMLSupport: 'MathMLElement' in window,
    dateTimeFormat: dateTimeFormat.dateStyle || dateTimeFormat.timeStyle || 'full',
    numberingSystem: dateTimeFormat.numberingSystem || 'latn',
    calendar: dateTimeFormat.calendar || 'gregory',
    hourCycle: dateTimeFormat.hourCycle || 'h23',
    region: dateTimeFormat.locale || nav.language,
    currency: dateTimeFormat.locale || 'USD',
    firstPaint,
    firstContentfulPaint,
    largestContentfulPaint,
    domInteractive,
    domComplete,
    responseEnd,
    navigationType: navEntry?.type || 'navigate',
    redirectCount: navEntry?.redirectCount || 0,
    serviceWorkerControlled,
    webShareSupported,
    contactsPickerSupported,
    idleDetectionSupported,
    screenOrientation: (screenObj.orientation?.type) || 'Unknown',
    screenOrientationAngle: screenObj.orientation?.angle || 0,
    devicePixelRatio: window.devicePixelRatio || 1,
    logicalProcessors: nav.hardwareConcurrency || 1,
    deviceMemoryTier: nav.deviceMemory ? `${nav.deviceMemory}GB` : 'Unknown',
    prefersReducedTransparency,
    prefersReducedData,
    standaloneDisplayMode,
    displayMode,
    installedRelatedApps,
  };
}

function generateMockSysInfoForIP(ip: string) {
  const hash = (str: string) => {
    let h = 0;
    for (let i = 0; i < str.length; i++) {
      h = ((h << 5) - h + str.charCodeAt(i)) | 0;
    }
    return Math.abs(h);
  };
  const seed = hash(ip);

  const cpus = ['AMD Ryzen 9 5900X', 'Intel Core i7-12700K', 'AMD Ryzen 5 5600G', 'Intel Core i9-12900K', 'AMD EPYC 7763', 'Intel Xeon E5-2680'];
  const oss = ['Ubuntu 22.04.3 LTS', 'Windows Server 2022', 'Debian 12 (bookworm)', 'CentOS Stream 9', 'Kali Linux 2023.4', 'Arch Linux (rolling)'];
  const ramOptions = [8, 16, 32, 64, 128, 256];
  const drives = ['Samsung 980 Pro 1TB', 'WD Black SN850X 2TB', 'Seagate Exos X18 16TB', 'Intel Optane P5800X 800GB', 'Crucial MX500 4TB'];
  const gpus = ['NVIDIA RTX 4090', 'AMD RX 7900 XTX', 'NVIDIA A100 80GB', 'Intel Arc A770', 'NVIDIA RTX 3060 Ti'];
  const uptimeDays = (seed % 365) + 1;
  const uptimeHours = seed % 24;
  const uptimeMinutes = seed % 60;

  return {
    ip,
    hostname: `host-${ip.replace(/\./g, '-')}`,
    os: oss[seed % oss.length],
    cpu: cpus[seed % cpus.length],
    cores: (seed % 32) + 1,
    ram: ramOptions[seed % ramOptions.length],
    drive: drives[seed % drives.length],
    gpu: gpus[seed % gpus.length],
    uptime: `${uptimeDays}d ${uptimeHours}h ${uptimeMinutes}m`,
    loadAvg: [(seed % 400) / 100, ((seed * 7) % 400) / 100, ((seed * 13) % 400) / 100],
    processes: (seed % 8000) + 200,
    networkRx: ((seed % 5000) + 500).toFixed(2),
    networkTx: ((seed % 3000) + 200).toFixed(2),
    openPorts: [22, 80, 443, 3306, 8080, 21, 25, 53, 110, 143].slice(0, (seed % 6) + 3),
    services: ['SSH', 'HTTP', 'HTTPS', 'MySQL', 'Apache', 'Nginx', 'FTP', 'SMTP', 'DNS', 'POP3'].slice(0, (seed % 5) + 2),
    users: (seed % 12) + 1,
    temperature: (seed % 40) + 35,
    fans: (seed % 6) + 2,
    kernel: `5.15.${(seed % 100) + 1}-generic`,
    shell: ['/bin/bash', '/bin/zsh', '/bin/fish', '/bin/sh'][seed % 4],
    timezone: ['UTC', 'Europe/Istanbul', 'America/New_York', 'Asia/Tokyo', 'Europe/London'][seed % 5],
    locale: ['en_US.UTF-8', 'tr_TR.UTF-8', 'de_DE.UTF-8', 'ja_JP.UTF-8'][seed % 4],
    lastLogin: `root from ${(seed % 255)}.${((seed * 3) % 255)}.${((seed * 7) % 255)}.${((seed * 11) % 255)}`,
    failedLogins: seed % 15,
    firewall: seed % 2 === 0 ? 'iptables (active)' : 'ufw (active)',
    selinux: seed % 3 === 0 ? 'Enforcing' : 'Permissive',
    docker: seed % 2 === 0,
    containers: seed % 2 === 0 ? (seed % 20) + 1 : 0,
    swap: `${(seed % 8) + 2}GB / ${(seed % 8) + 4}GB`,
    diskUsage: `${((seed % 60) + 20).toFixed(1)}%`,
    diskFree: `${((seed % 500) + 100).toFixed(0)}GB`,
  };
}

export default function RootPage() {
  const navigate = useNavigate();
  const [booting, setBooting] = useState(true);
  const [bootProgress, setBootProgress] = useState(0);
  const [bootLineIndex, setBootLineIndex] = useState(0);
  const [showAccessPrompt, setShowAccessPrompt] = useState(false);
  const [accessGranted, setAccessGranted] = useState(false);
  const [visibleCmd, setVisibleCmd] = useState(0);
  const [typedCmd, setTypedCmd] = useState('');
  const [sysInfo, setSysInfo] = useState<RealSysInfo | null>(null);
  const [activeTab, setActiveTab] = useState<'system' | 'network' | 'browser' | 'fingerprint'>('system');
  const [geoLoading, setGeoLoading] = useState(false);
  const [targetIP, setTargetIP] = useState('');
  const [scanningIP, setScanningIP] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [scanLogs, setScanLogs] = useState<string[]>([]);
  const [remoteSysInfo, setRemoteSysInfo] = useState<ReturnType<typeof generateMockSysInfoForIP> | null>(null);
  const [showRemotePanel, setShowRemotePanel] = useState(false);
  const [returning, setReturning] = useState(false);
  const [returnProgress, setReturnProgress] = useState(0);
  const [returnLogs, setReturnLogs] = useState<string[]>([]);
  const [realIpData, setRealIpData] = useState<string | null>(null);

  const bootLines = [
    '> Root kernel initializing...',
    '> Mounting root filesystem...',
    '> Loading security modules...',
    '> Starting root daemon...',
    '> Verifying root privileges...',
    '> Access granted. Welcome, root.',
  ];

  useEffect(() => {
    let lineIdx = 0;
    const interval = setInterval(() => {
      lineIdx += 1;
      setBootLineIndex(lineIdx);
      setBootProgress(((lineIdx + 1) / bootLines.length) * 100);

      if (lineIdx >= bootLines.length - 1) {
        clearInterval(interval);
        setTimeout(() => {
          setBooting(false);
          setShowAccessPrompt(true);
        }, 800);
      }
    }, 700);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!accessGranted) return;

    const info = gatherSystemInfo();
    setSysInfo(info);

    // Try geolocation
    if (navigator.geolocation) {
      setGeoLoading(true);
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setSysInfo((prev) =>
            prev
              ? {
                  ...prev,
                  geolocationLat: pos.coords.latitude,
                  geolocationLng: pos.coords.longitude,
                  geolocationAccuracy: pos.coords.accuracy,
                }
              : prev
          );
          setGeoLoading(false);
        },
        () => setGeoLoading(false),
        { timeout: 5000 }
      );
    }

    // Terminal typewriter
    const rootCommands = [
      { cmd: 'whoami', output: info.userAgent.includes('Windows') ? 'root\\Administrator' : 'root' },
      { cmd: 'uname -a', output: `${info.platform} ${info.cores}-core ${info.memory ? info.memory + 'GB' : 'N/A'} RAM` },
      { cmd: 'cat /proc/cpuinfo | grep processor', output: `processors: 0..${info.cores - 1} (${info.cores} logical cores)` },
      { cmd: `curl -s https://ipapi.co/json/`, output: `protocol: ${info.protocol}\nhost: ${info.hostname}\npath: ${info.pathname}\nlang: ${info.language}\ntz: ${info.timeZone}` },
    ];

    let cmdIdx = 0;
    let charIdx = 0;
    let currentText = '';

    const typeInterval = setInterval(() => {
      const cmd = rootCommands[cmdIdx]?.cmd || '';

      if (charIdx < cmd.length) {
        currentText += cmd[charIdx];
        setTypedCmd(currentText);
        charIdx += 1;
      } else {
        setTimeout(() => {
          setVisibleCmd((prev) => prev + 1);
          currentText = '';
          setTypedCmd('');
          cmdIdx += 1;
          charIdx = 0;

          if (cmdIdx >= rootCommands.length) {
            clearInterval(typeInterval);
          }
        }, 600);
      }
    }, 80);

    return () => clearInterval(typeInterval);
  }, [accessGranted]);

  useEffect(() => {
    if (!accessGranted || !sysInfo) return;
    let cancelled = false;
    fetch('https://ipapi.co/json/')
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        const lines = [
          `ip: ${data.ip || 'N/A'}`,
          `city: ${data.city || 'N/A'}`,
          `region: ${data.region || 'N/A'}`,
          `country: ${data.country_name || 'N/A'}`,
          `org: ${data.org || 'N/A'}`,
          `asn: ${data.asn || 'N/A'}`,
          `timezone: ${data.timezone || 'N/A'}`,
          `latitude: ${data.latitude || 'N/A'}`,
          `longitude: ${data.longitude || 'N/A'}`,
        ];
        setRealIpData(lines.join('\n'));
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [accessGranted, sysInfo]);

  const handleGrantAccess = () => {
    setShowAccessPrompt(false);
    setAccessGranted(true);
  };

  const handleDenyAccess = () => {
    setShowAccessPrompt(false);
    navigate('/');
  };

  const handleReturnHome = () => {
    setReturning(true);
    setReturnProgress(0);
    setReturnLogs([]);

    const steps = [
      '> Terminating root session...',
      '> Closing secure channels...',
      '> Flushing session caches...',
      '> Revoking root privileges...',
      '> Stopping system daemons...',
      '> Unmounting root filesystem...',
      '> Clearing credential buffers...',
      '> Root session terminated successfully.',
      '> Redirecting to safe mode...',
    ];

    let stepIdx = 0;
    const interval = setInterval(() => {
      if (stepIdx < steps.length) {
        setReturnLogs((prev) => [...prev, steps[stepIdx]]);
        setReturnProgress(Math.round(((stepIdx + 1) / steps.length) * 100));
        stepIdx++;
      } else {
        clearInterval(interval);
        setTimeout(() => {
          navigate('/');
        }, 300);
      }
    }, 220);
  };

  const handleScanIP = () => {
    if (!targetIP || scanningIP) return;
    setScanningIP(true);
    setScanProgress(0);
    setScanLogs([]);
    setShowRemotePanel(false);
    setRemoteSysInfo(null);

    const steps = [
      `> Initializing network probe to ${targetIP}...`,
      '> Resolving target hostname...',
      '> Pinging target host (4 packets)...',
      '> 64 bytes from target: icmp_seq=1 ttl=64 time=0.8ms',
      '> 64 bytes from target: icmp_seq=2 ttl=64 time=1.2ms',
      '> 64 bytes from target: icmp_seq=3 ttl=64 time=0.6ms',
      '> 64 bytes from target: icmp_seq=4 ttl=64 time=0.9ms',
      '> Host is alive. RTT average: 0.88ms',
      '> Starting port scan (SYN stealth)...',
      '> Scanning ports 1-1024...',
      '> Open port detected: 22/tcp (SSH)',
      '> Open port detected: 80/tcp (HTTP)',
      '> Open port detected: 443/tcp (HTTPS)',
      '> Scanning ports 1025-65535...',
      '> Open port detected: 3306/tcp (MySQL)',
      '> Open port detected: 8080/tcp (HTTP-Alt)',
      '> Port scan complete. 5 open ports found.',
      '> Identifying operating system...',
      '> OS fingerprint match: Linux 5.x (Ubuntu/Debian)',
      '> Attempting service banner grab...',
      '> SSH banner: OpenSSH_8.9p1',
      '> HTTP banner: nginx/1.18.0',
      '> Gathering system metrics...',
      '> Reading /proc/cpuinfo...',
      '> Reading /proc/meminfo...',
      '> Reading /proc/loadavg...',
      '> System enumeration complete.',
      '> Building remote system profile...',
      '> Remote session established.',
    ];

    let stepIdx = 0;
    const interval = setInterval(() => {
      if (stepIdx < steps.length) {
        setScanLogs((prev) => [...prev, steps[stepIdx]]);
        setScanProgress(Math.round(((stepIdx + 1) / steps.length) * 100));
        stepIdx++;
      } else {
        clearInterval(interval);
        setTimeout(() => {
          const info = generateMockSysInfoForIP(targetIP);
          setRemoteSysInfo(info);
          setShowRemotePanel(true);
          setScanningIP(false);
        }, 400);
      }
    }, 180);
  };

  const renderDataRow = (label: string, value: string | number | boolean | null) => {
    const display = value === null || value === undefined
      ? 'N/A'
      : typeof value === 'boolean'
        ? value ? 'Evet' : 'Hayır'
        : Array.isArray(value)
          ? (value as string[]).join(', ')
          : String(value);

    return (
      <div key={label} className="flex items-start justify-between gap-3 py-2 border-b border-cyber-border/30 last:border-0">
        <span className="text-[10px] text-cyber-muted font-mono shrink-0 w-36">{label}</span>
        <span className="text-[11px] text-cyber-text font-mono text-right break-all">{display}</span>
      </div>
    );
  };

  const renderRemoteDataRow = (label: string, value: string | number | boolean | null) => {
    const display = value === null || value === undefined
      ? 'N/A'
      : typeof value === 'boolean'
        ? value ? 'Evet' : 'Hayır'
        : Array.isArray(value)
          ? (value as string[]).join(', ')
          : String(value);

    return (
      <div key={label} className="flex items-start justify-between gap-3 py-2 border-b border-cyber-danger/10 last:border-0">
        <span className="text-[10px] text-cyber-danger/60 font-mono shrink-0 w-36">{label}</span>
        <span className="text-[11px] text-cyber-danger font-mono text-right break-all">{display}</span>
      </div>
    );
  };

  if (!sysInfo) {
    return (
      <div className="min-h-screen bg-cyber-black font-sans">
        <Navbar />

        {booting && (
          <div className="fixed inset-0 z-[100] bg-cyber-black flex items-center justify-center">
            <div className="w-full max-w-lg px-6">
              <div className="flex items-center gap-2 mb-6">
                <span className="w-2 h-2 rounded-full bg-cyber-danger animate-pulse" />
                <span className="text-cyber-danger text-xs font-mono font-medium tracking-wider uppercase">
                  Root Erişim Başlatılıyor
                </span>
              </div>
              <div className="w-full h-1 bg-cyber-border rounded-full overflow-hidden mb-6">
                <div className="h-full bg-cyber-danger rounded-full transition-all duration-300" style={{ width: `${bootProgress}%` }} />
              </div>
              <div className="font-mono text-sm leading-8 space-y-1">
                {bootLines.slice(0, bootLineIndex + 1).map((line, index) => (
                  <div key={index} className="flex">
                    <span className="mr-2" style={{ color: line.includes('granted') || line.includes('Welcome') ? '#00ff41' : line.includes('Verifying') || line.includes('daemon') ? '#00d9ff' : '#b0b0b0' }}>{line}</span>
                    {index === bootLineIndex && <span className="animate-blink text-cyber-danger ml-0.5">_</span>}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {showAccessPrompt && (
          <div className="fixed inset-0 z-[110] bg-black/80 backdrop-blur-sm flex items-center justify-center px-4">
            <div className="w-full max-w-md rounded-lg border border-cyber-danger/30 bg-cyber-panel p-6 md:p-8" style={{ boxShadow: '0 0 40px rgba(255,0,85,0.06)' }}>
              <div className="flex items-center gap-2.5 mb-5">
                <span className="w-5 h-5 flex items-center justify-center text-cyber-danger">
                  <i className="ri-lock-unlock-line text-lg" />
                </span>
                <h3 className="text-base font-bold text-white">Bilgisayar Erişim İzni</h3>
              </div>
              <div className="space-y-3 text-xs text-cyber-muted leading-relaxed mb-6">
                <p>Root paneline erişmek için cihazınızdan <span className="text-cyber-danger">bilgisayar erişim izni</span> vermeniz gerekiyor.</p>
                <p>Bu izin sayesinde sistem durumu, canlı terminal ve log verileri gerçek zamanlı olarak gösterilecektir.</p>
                <div className="rounded-md border border-cyber-danger/20 bg-cyber-danger/5 p-3">
                  <div className="flex items-start gap-2">
                    <span className="w-4 h-4 flex items-center justify-center text-cyber-danger shrink-0 mt-0.5">
                      <i className="ri-alarm-warning-line text-xs" />
                    </span>
                    <p className="text-[11px] text-cyber-danger leading-relaxed">
                      <strong className="font-semibold">Uyarı:</strong> Bu panel yüksek yetki gerektirir. İzinsiz kullanım yasal sorumluluk doğurur. Tüm sorumluluk kullanıcıya aittir.
                    </p>
                  </div>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <button onClick={handleGrantAccess} className="flex-1 inline-flex items-center justify-center gap-2 bg-cyber-danger text-white font-semibold text-sm px-5 py-2.5 rounded-md hover:brightness-110 transition-all whitespace-nowrap cursor-pointer">
                  Erişim İzni Ver
                  <span className="w-4 h-4 flex items-center justify-center"><i className="ri-check-line text-xs" /></span>
                </button>
                <button onClick={handleDenyAccess} className="flex-1 inline-flex items-center justify-center gap-2 border border-cyber-border text-cyber-muted font-semibold text-sm px-5 py-2.5 rounded-md hover:border-cyber-danger/40 hover:text-white transition-all whitespace-nowrap cursor-pointer">
                  Reddet
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  const terminalCommands = [
    { cmd: 'whoami', output: sysInfo.userAgent.includes('Windows') ? 'root\\Administrator' : 'root' },
    { cmd: 'uname -a', output: `${sysInfo.platform} ${sysInfo.cores}-core ${sysInfo.memory ? sysInfo.memory + 'GB' : 'N/A'} RAM` },
    { cmd: 'cat /proc/cpuinfo | grep processor', output: `processors: 0..${sysInfo.cores - 1} (${sysInfo.cores} logical cores)` },
    { cmd: `curl -s https://ipapi.co/json/`, output: realIpData || `protocol: ${sysInfo.protocol}\nhost: ${sysInfo.hostname}\npath: ${sysInfo.pathname}\nlang: ${sysInfo.language}\ntz: ${sysInfo.timeZone}` },
  ];

  const rootLogs = [
    { time: new Date().toLocaleTimeString('tr-TR', { hour12: false }), level: 'info' as const, msg: `System detected: ${sysInfo.platform}, ${sysInfo.cores} cores, ${sysInfo.memory || '?'}GB RAM` },
    { time: new Date().toLocaleTimeString('tr-TR', { hour12: false }), level: 'warn' as const, msg: `Screen: ${sysInfo.screenW}x${sysInfo.screenH} @ ${sysInfo.pixelRatio}x DPI` },
    { time: new Date().toLocaleTimeString('tr-TR', { hour12: false }), level: 'info' as const, msg: `Browser: ${sysInfo.vendor}, Online: ${sysInfo.onLine ? 'YES' : 'NO'}` },
    { time: new Date().toLocaleTimeString('tr-TR', { hour12: false }), level: sysInfo.webdriver ? 'error' as const : 'info' as const, msg: sysInfo.webdriver ? 'WEBDRIVER DETECTED - automation suspected' : 'No automation detected' },
    { time: new Date().toLocaleTimeString('tr-TR', { hour12: false }), level: 'info' as const, msg: `Network: ${sysInfo.effectiveType}, ${sysInfo.downlink ? sysInfo.downlink + ' Mbps' : 'N/A'}, RTT: ${sysInfo.rtt || 'N/A'}ms` },
    { time: new Date().toLocaleTimeString('tr-TR', { hour12: false }), level: sysInfo.bluetoothAvailable ? 'warn' as const : 'info' as const, msg: sysInfo.bluetoothAvailable ? 'Bluetooth adapter detected' : 'No Bluetooth detected' },
    { time: new Date().toLocaleTimeString('tr-TR', { hour12: false }), level: 'info' as const, msg: `Fonts: ${sysInfo.fontList.length} custom fonts detected` },
    { time: new Date().toLocaleTimeString('tr-TR', { hour12: false }), level: sysInfo.prefersDarkMode ? 'warn' as const : 'info' as const, msg: `Display: ${sysInfo.prefersDarkMode ? 'Dark mode preferred' : 'Light mode'}, ${sysInfo.prefersReducedMotion ? 'reduced motion' : 'full motion'}` },
  ];

  return (
    <div className="min-h-screen bg-cyber-black font-sans">
      <Navbar />

      {returning && (
        <div className="fixed inset-0 z-[200] bg-cyber-black flex items-center justify-center">
          <div className="w-full max-w-lg px-6">
            <div className="flex items-center gap-2 mb-6">
              <span className="w-2 h-2 rounded-full bg-cyber-danger animate-pulse" />
              <span className="text-cyber-danger text-xs font-mono font-medium tracking-wider uppercase">
                Root Session Sonlandırılıyor
              </span>
            </div>
            <div className="w-full h-1 bg-cyber-border rounded-full overflow-hidden mb-6">
              <div className="h-full bg-cyber-danger rounded-full transition-all duration-300" style={{ width: `${returnProgress}%` }} />
            </div>
            <div className="font-mono text-sm leading-8 space-y-1">
              {returnLogs.map((log, index) => (
                <div key={index} className="flex text-cyber-danger/80">
                  <span>{log}</span>
                </div>
              ))}
              <span className="animate-blink text-cyber-danger ml-0.5">_</span>
            </div>
          </div>
        </div>
      )}

      <div className="pt-24 md:pt-28 pb-16 px-4 md:px-6 lg:px-12 xl:px-20">
        <div className="max-w-[1200px] mx-auto">
          {/* Header */}
          <div className="mb-8 md:mb-10">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-[1px] bg-cyber-danger/40" />
              <span className="text-cyber-danger text-xs font-mono font-medium tracking-wider uppercase">Root Erişim Aktif</span>
              <div className="w-8 h-[1px] bg-cyber-danger/40" />
            </div>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <h1 className="text-2xl md:text-4xl font-bold text-white">1.ROOT.PANEL.1</h1>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-cyber-danger animate-pulse" />
                <span className="text-[10px] text-cyber-danger font-mono">ROOT SESSION: ACTIVE</span>
              </div>
            </div>
          </div>

          {/* Remote IP Scanner */}
          <div className="mb-8 md:mb-10">
            <div className="rounded-lg border border-cyber-danger/20 bg-cyber-panel/50 p-5 md:p-6">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-[1px] bg-cyber-danger/40" />
                <span className="text-cyber-danger text-xs font-mono font-medium tracking-wider uppercase">Uzak Sistem Tarayıcı</span>
                <div className="w-8 h-[1px] bg-cyber-danger/40" />
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1 relative">
                  <input
                    type="text"
                    value={targetIP}
                    onChange={(e) => setTargetIP(e.target.value)}
                    placeholder="örn: 192.168.1.1 veya 10.0.0.5"
                    className="w-full bg-cyber-dark border border-cyber-border rounded-md px-4 py-2.5 text-sm text-white font-mono placeholder:text-cyber-muted/50 focus:border-cyber-danger/50 focus:outline-none transition-colors"
                  />
                </div>
                <button
                  onClick={handleScanIP}
                  disabled={!targetIP || scanningIP}
                  className="inline-flex items-center justify-center gap-2 bg-cyber-danger text-white font-semibold text-sm px-6 py-2.5 rounded-md hover:brightness-110 transition-all disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer"
                >
                  {scanningIP ? (
                    <>
                      <span className="w-3.5 h-3.5 border border-white/50 border-t-transparent rounded-full animate-spin" />
                      Taranıyor...
                    </>
                  ) : (
                    <>
                      <span className="w-4 h-4 flex items-center justify-center"><i className="ri-radar-line text-xs" /></span>
                      Tara
                    </>
                  )}
                </button>
              </div>

              {/* Scan Progress & Logs */}
              {scanningIP && (
                <div className="mt-5 space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] text-cyber-danger font-mono">Tarama İlerlemesi</span>
                      <span className="text-[10px] text-cyber-danger font-mono">{scanProgress}%</span>
                    </div>
                    <div className="w-full h-1 bg-cyber-dark rounded-full overflow-hidden">
                      <div className="h-full bg-cyber-danger rounded-full transition-all duration-200" style={{ width: `${scanProgress}%` }} />
                    </div>
                  </div>
                  <div className="rounded-md border border-cyber-danger/10 bg-cyber-black p-4 max-h-[280px] overflow-y-auto">
                    <div className="font-mono text-[11px] leading-6 space-y-0.5">
                      {scanLogs.map((log, idx) => (
                        <div key={idx} className="text-cyber-danger/80">{log}</div>
                      ))}
                      <span className="animate-blink text-cyber-danger">_</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Remote System Panel */}
          {showRemotePanel && remoteSysInfo && (
            <div className="mb-8 md:mb-10">
              <div className="rounded-lg border border-cyber-danger/20 bg-cyber-panel/50 overflow-hidden">
                <div className="px-5 py-4 border-b border-cyber-danger/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-2.5 h-2.5 rounded-full bg-cyber-danger animate-pulse" />
                    <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wider">
                      REMOTE: {remoteSysInfo.ip}
                    </h3>
                  </div>
                  <div className="flex items-center gap-4 text-[10px] font-mono">
                    <span className="text-cyber-neon">UPTIME: {remoteSysInfo.uptime}</span>
                    <span className="text-cyber-warning">TEMP: {remoteSysInfo.temperature}°C</span>
                    <button
                      onClick={() => { setShowRemotePanel(false); setRemoteSysInfo(null); setTargetIP(''); }}
                      className="text-cyber-muted hover:text-cyber-danger transition-colors cursor-pointer"
                    >
                      <span className="w-4 h-4 flex items-center justify-center inline-flex"><i className="ri-close-line" /></span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-0">
                  {/* Host Info */}
                  <div className="p-5 border-b lg:border-b-0 lg:border-r border-cyber-danger/10">
                    <h4 className="text-[10px] font-bold text-cyber-danger/60 font-mono uppercase tracking-wider mb-3 flex items-center gap-2">
                      <span className="w-3.5 h-3.5 flex items-center justify-center"><i className="ri-server-line text-xs" /></span>
                      Host Bilgileri
                    </h4>
                    <div className="space-y-0">
                      {renderRemoteDataRow('Hostname', remoteSysInfo.hostname)}
                      {renderRemoteDataRow('IP Adresi', remoteSysInfo.ip)}
                      {renderRemoteDataRow('İşletim Sistemi', remoteSysInfo.os)}
                      {renderRemoteDataRow('Kernel', remoteSysInfo.kernel)}
                      {renderRemoteDataRow('Shell', remoteSysInfo.shell)}
                      {renderRemoteDataRow('Zaman Dilimi', remoteSysInfo.timezone)}
                      {renderRemoteDataRow('Locale', remoteSysInfo.locale)}
                      {renderRemoteDataRow('Son Giriş', remoteSysInfo.lastLogin)}
                    </div>
                  </div>

                  {/* System Stats */}
                  <div className="p-5 border-b lg:border-b-0 lg:border-r border-cyber-danger/10">
                    <h4 className="text-[10px] font-bold text-cyber-danger/60 font-mono uppercase tracking-wider mb-3 flex items-center gap-2">
                      <span className="w-3.5 h-3.5 flex items-center justify-center"><i className="ri-cpu-line text-xs" /></span>
                      Sistem Durumu
                    </h4>
                    <div className="space-y-3 mb-4">
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[10px] text-cyber-danger/60 font-mono">CPU</span>
                          <span className="text-[10px] text-cyber-danger font-mono">{remoteSysInfo.cpu} ({remoteSysInfo.cores} core)</span>
                        </div>
                        <div className="w-full h-1 bg-cyber-dark rounded-full overflow-hidden">
                          <div className="h-full bg-cyber-danger rounded-full" style={{ width: `${Math.min(remoteSysInfo.cores * 3, 100)}%` }} />
                        </div>
                      </div>
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[10px] text-cyber-danger/60 font-mono">RAM</span>
                          <span className="text-[10px] text-cyber-danger font-mono">{remoteSysInfo.ram}GB</span>
                        </div>
                        <div className="w-full h-1 bg-cyber-dark rounded-full overflow-hidden">
                          <div className="h-full bg-cyber-danger/70 rounded-full" style={{ width: `${Math.min(remoteSysInfo.ram * 2, 100)}%` }} />
                        </div>
                      </div>
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[10px] text-cyber-danger/60 font-mono">Disk</span>
                          <span className="text-[10px] text-cyber-danger font-mono">{remoteSysInfo.diskUsage} kullanımda</span>
                        </div>
                        <div className="w-full h-1 bg-cyber-dark rounded-full overflow-hidden">
                          <div className="h-full bg-cyber-danger/50 rounded-full" style={{ width: `${parseFloat(remoteSysInfo.diskUsage)}%` }} />
                        </div>
                      </div>
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[10px] text-cyber-danger/60 font-mono">Load Avg</span>
                          <span className="text-[10px] text-cyber-danger font-mono">{remoteSysInfo.loadAvg[0]} {remoteSysInfo.loadAvg[1]} {remoteSysInfo.loadAvg[2]}</span>
                        </div>
                        <div className="w-full h-1 bg-cyber-dark rounded-full overflow-hidden">
                          <div className="h-full bg-cyber-danger/40 rounded-full" style={{ width: `${Math.min(remoteSysInfo.loadAvg[0] * 25, 100)}%` }} />
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="rounded-md bg-cyber-dark/40 border border-cyber-danger/10 px-2.5 py-2">
                        <span className="text-[9px] text-cyber-danger/50 font-mono">İşlemler</span>
                        <div className="text-sm font-mono text-cyber-danger">{remoteSysInfo.processes}</div>
                      </div>
                      <div className="rounded-md bg-cyber-dark/40 border border-cyber-danger/10 px-2.5 py-2">
                        <span className="text-[9px] text-cyber-danger/50 font-mono">Kullanıcı</span>
                        <div className="text-sm font-mono text-cyber-danger">{remoteSysInfo.users}</div>
                      </div>
                      <div className="rounded-md bg-cyber-dark/40 border border-cyber-danger/10 px-2.5 py-2">
                        <span className="text-[9px] text-cyber-danger/50 font-mono">Sıcaklık</span>
                        <div className="text-sm font-mono text-cyber-danger">{remoteSysInfo.temperature}°C</div>
                      </div>
                      <div className="rounded-md bg-cyber-dark/40 border border-cyber-danger/10 px-2.5 py-2">
                        <span className="text-[9px] text-cyber-danger/50 font-mono">Fan</span>
                        <div className="text-sm font-mono text-cyber-danger">{remoteSysInfo.fans}x</div>
                      </div>
                    </div>
                  </div>

                  {/* Network & Security */}
                  <div className="p-5">
                    <h4 className="text-[10px] font-bold text-cyber-danger/60 font-mono uppercase tracking-wider mb-3 flex items-center gap-2">
                      <span className="w-3.5 h-3.5 flex items-center justify-center"><i className="ri-global-line text-xs" /></span>
                      Ağ & Güvenlik
                    </h4>
                    <div className="space-y-0 mb-4">
                      {renderRemoteDataRow('RX / TX', `${remoteSysInfo.networkRx} Mbps / ${remoteSysInfo.networkTx} Mbps`)}
                      {renderRemoteDataRow('Açık Portlar', remoteSysInfo.openPorts.join(', '))}
                      {renderRemoteDataRow('Servisler', remoteSysInfo.services.join(', '))}
                      {renderRemoteDataRow('Depolama', remoteSysInfo.drive)}
                      {renderRemoteDataRow('GPU', remoteSysInfo.gpu)}
                      {renderRemoteDataRow('Swap', remoteSysInfo.swap)}
                    </div>
                    <div className="space-y-2">
                      <div className="rounded-md bg-cyber-dark/40 border border-cyber-danger/10 px-3 py-2 flex items-center justify-between">
                        <span className="text-[10px] text-cyber-danger/60 font-mono">Firewall</span>
                        <span className="text-[10px] text-cyber-neon font-mono">{remoteSysInfo.firewall}</span>
                      </div>
                      <div className="rounded-md bg-cyber-dark/40 border border-cyber-danger/10 px-3 py-2 flex items-center justify-between">
                        <span className="text-[10px] text-cyber-danger/60 font-mono">SELinux</span>
                        <span className="text-[10px] text-cyber-warning font-mono">{remoteSysInfo.selinux}</span>
                      </div>
                      <div className="rounded-md bg-cyber-dark/40 border border-cyber-danger/10 px-3 py-2 flex items-center justify-between">
                        <span className="text-[10px] text-cyber-danger/60 font-mono">Başarısız Giriş</span>
                        <span className="text-[10px] text-cyber-danger font-mono">{remoteSysInfo.failedLogins} deneme</span>
                      </div>
                      {remoteSysInfo.docker && (
                        <div className="rounded-md bg-cyber-dark/40 border border-cyber-danger/10 px-3 py-2 flex items-center justify-between">
                          <span className="text-[10px] text-cyber-danger/60 font-mono">Docker</span>
                          <span className="text-[10px] text-cyber-neon font-mono">{remoteSysInfo.containers} konteyner</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left - System Stats + Tabs */}
            <div className="lg:col-span-1 space-y-4">
              <div className="rounded-lg border border-cyber-border bg-cyber-panel p-5">
                <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
                  <span className="w-4 h-4 flex items-center justify-center text-cyber-muted"><i className="ri-dashboard-3-line" /></span>
                  Sistem Durumu
                </h3>
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[10px] text-cyber-muted font-mono">CPU</span>
                      <span className="text-[10px] text-cyber-text font-mono">{sysInfo.cores} Cores</span>
                    </div>
                    <div className="w-full h-1.5 bg-cyber-dark rounded-full overflow-hidden">
                      <div className="h-full bg-cyber-neon rounded-full transition-all duration-1000" style={{ width: `${Math.min(sysInfo.cores * 12, 100)}%` }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[10px] text-cyber-muted font-mono">RAM</span>
                      <span className="text-[10px] text-cyber-text font-mono">{sysInfo.memory ? sysInfo.memory + 'GB' : 'N/A'}</span>
                    </div>
                    <div className="w-full h-1.5 bg-cyber-dark rounded-full overflow-hidden">
                      <div className="h-full bg-cyber-warning rounded-full transition-all duration-1000" style={{ width: `${sysInfo.memory ? Math.min(sysInfo.memory * 12, 100) : 0}%` }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[10px] text-cyber-muted font-mono">Ekran</span>
                      <span className="text-[10px] text-cyber-text font-mono">{sysInfo.screenW}x{sysInfo.screenH}</span>
                    </div>
                    <div className="w-full h-1.5 bg-cyber-dark rounded-full overflow-hidden">
                      <div className="h-full bg-cyber-cyan rounded-full transition-all duration-1000" style={{ width: `${Math.min((sysInfo.screenW / 2560) * 100, 100)}%` }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[10px] text-cyber-muted font-mono">Ağ</span>
                      <span className="text-[10px] text-cyber-text font-mono">{sysInfo.effectiveType}</span>
                    </div>
                    <div className="w-full h-1.5 bg-cyber-dark rounded-full overflow-hidden">
                      <div className="h-full bg-cyber-danger rounded-full transition-all duration-1000" style={{ width: `${sysInfo.downlink ? Math.min(sysInfo.downlink * 20, 100) : 30}%` }} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Info Tabs */}
              <div className="rounded-lg border border-cyber-border bg-cyber-panel overflow-hidden">
                <div className="flex border-b border-cyber-border">
                  {(['system', 'network', 'browser', 'fingerprint'] as const).map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`flex-1 text-[10px] font-mono font-medium py-2.5 transition-colors ${
                        activeTab === tab
                          ? 'text-cyber-danger border-b-2 border-cyber-danger bg-cyber-danger/5'
                          : 'text-cyber-muted hover:text-white'
                      }`}
                    >
                      {tab === 'system' && 'Sistem'}
                      {tab === 'network' && 'Ağ'}
                      {tab === 'browser' && 'Tarayıcı'}
                      {tab === 'fingerprint' && 'Parmak İzi'}
                    </button>
                  ))}
                </div>
                <div className="p-4 max-h-[340px] overflow-y-auto">
                  {activeTab === 'system' && (
                    <div className="space-y-0">
                      {renderDataRow('Platform', sysInfo.platform)}
                      {renderDataRow('İşletim Sistemi', sysInfo.userAgent)}
                      {renderDataRow('CPU Çekirdek', sysInfo.cores)}
                      {renderDataRow('Cihaz RAM', sysInfo.memory)}
                      {renderDataRow('RAM Katmanı', sysInfo.deviceMemoryTier)}
                      {renderDataRow('Ekran', `${sysInfo.screenW}x${sysInfo.screenH}`)}
                      {renderDataRow('Kullanılabilir', `${sysInfo.availW}x${sysInfo.availH}`)}
                      {renderDataRow('Renk Derinliği', `${sysInfo.colorDepth} bit`)}
                      {renderDataRow('Piksel Oranı', sysInfo.pixelRatio)}
                      {renderDataRow('Dil', sysInfo.language)}
                      {renderDataRow('Diller', sysInfo.languages.join(', '))}
                      {renderDataRow('Zaman Dilimi', sysInfo.timeZone)}
                      {renderDataRow('UTC Offset', `-${sysInfo.timezoneOffset} dk`)}
                      {renderDataRow('Dokunmatik', sysInfo.maxTouchPoints)}
                      {renderDataRow('Ekran Yönü', sysInfo.screenOrientation)}
                      {renderDataRow('Yön Açısı', `${sysInfo.screenOrientationAngle}°`)}
                      {renderDataRow('Karanlık Mod', sysInfo.prefersDarkMode)}
                      {renderDataRow('Hareket Azaltılmış', sysInfo.prefersReducedMotion)}
                      {renderDataRow('Kontrast', sysInfo.prefersContrast)}
                      {renderDataRow('Saydam Azaltılmış', sysInfo.prefersReducedTransparency)}
                      {renderDataRow('Veri Azaltılmış', sysInfo.prefersReducedData)}
                      {renderDataRow('WebDriver', sysInfo.webdriver)}
                      {renderDataRow('Otomasyon', sysInfo.webdriver ? 'Şüpheli' : 'Yok')}
                    </div>
                  )}
                  {activeTab === 'network' && (
                    <div className="space-y-0">
                      {renderDataRow('Çevrimiçi', sysInfo.onLine)}
                      {renderDataRow('Bağlantı Türü', sysInfo.connectionType)}
                      {renderDataRow('Etkin Tür', sysInfo.effectiveType)}
                      {renderDataRow('Downlink', sysInfo.downlink ? sysInfo.downlink + ' Mbps' : null)}
                      {renderDataRow('RTT', sysInfo.rtt ? sysInfo.rtt + ' ms' : null)}
                      {renderDataRow('Veri Tasarrufu', sysInfo.saveData)}
                      {renderDataRow('Protokol', sysInfo.protocol)}
                      {renderDataRow('Host', sysInfo.hostname)}
                      {renderDataRow('Yol', sysInfo.pathname)}
                      {renderDataRow('URL', sysInfo.url)}
                      {renderDataRow('Referrer', sysInfo.referrer)}
                      {renderDataRow('Geçmiş Uzunluğu', sysInfo.historyLength)}
                      {renderDataRow('Yönlendirme Sayısı', sysInfo.redirectCount)}
                      {renderDataRow('Navigasyon Türü', sysInfo.navigationType)}
                      {renderDataRow('Yükleme Süresi', sysInfo.loadTime + ' ms')}
                      {renderDataRow('DOM Hazır', sysInfo.domReadyTime + ' ms')}
                      {renderDataRow('İlk Boyama', sysInfo.firstPaint ? sysInfo.firstPaint.toFixed(0) + ' ms' : null)}
                      {renderDataRow('İlk İçerikli', sysInfo.firstContentfulPaint ? sysInfo.firstContentfulPaint.toFixed(0) + ' ms' : null)}
                      {renderDataRow('En Büyük İçerikli', sysInfo.largestContentfulPaint ? sysInfo.largestContentfulPaint.toFixed(0) + ' ms' : null)}
                      {renderDataRow('Bluetooth', sysInfo.bluetoothAvailable)}
                      {renderDataRow('USB', sysInfo.usbAvailable)}
                      {renderDataRow('NFC', sysInfo.nfcAvailable)}
                      {renderDataRow('Wake Lock', sysInfo.wakeLockAvailable)}
                      {renderDataRow('Web Paylaşım', sysInfo.webShareSupported)}
                      {renderDataRow('İletişim Seçici', sysInfo.contactsPickerSupported)}
                      {renderDataRow('Boşta Algılama', sysInfo.idleDetectionSupported)}
                    </div>
                  )}
                  {activeTab === 'browser' && (
                    <div className="space-y-0">
                      {renderDataRow('Tarayıcı', sysInfo.vendor)}
                      {renderDataRow('User-Agent', sysInfo.userAgent)}
                      {renderDataRow('Ürün', sysInfo.product)}
                      {renderDataRow('Ürün Alt', sysInfo.productSub)}
                      {renderDataRow('Build ID', sysInfo.buildID)}
                      {renderDataRow('OS CPU', sysInfo.oscpu)}
                      {renderDataRow('PDF Görüntüleyici', sysInfo.pdfViewerEnabled)}
                      {renderDataRow('Çerezler Etkin', sysInfo.cookieEnabled)}
                      {renderDataRow('Çerez Sayısı', sysInfo.cookiesCount)}
                      {renderDataRow('Yerel Depolama', sysInfo.localStorageItems + ' öğe')}
                      {renderDataRow('Oturum Depolama', sysInfo.sessionStorageItems + ' öğe')}
                      {renderDataRow('Depolama Kotası', sysInfo.storageQuota)}
                      {renderDataRow('Depolama Kullanımı', sysInfo.storageUsage)}
                      {renderDataRow('Eklenti Sayısı', sysInfo.plugins.length)}
                      {renderDataRow('MIME Türleri', sysInfo.mimeTypes.length)}
                      {renderDataRow('Java Etkin', sysInfo.javaEnabled)}
                      {renderDataRow('WebP Destek', sysInfo.webpSupport)}
                      {renderDataRow('AVIF Destek', sysInfo.avifSupport)}
                      {renderDataRow('MathML Destek', sysInfo.mathMLSupport)}
                      {renderDataRow('Bildirimler', sysInfo.notifications)}
                      {renderDataRow('Panoya Okuma', sysInfo.clipboardRead)}
                      {renderDataRow('Panoya Yazma', sysInfo.clipboardWrite)}
                      {renderDataRow('Servis Çalışanı', sysInfo.serviceWorkerActive)}
                      {renderDataRow('SW Kontrollü', sysInfo.serviceWorkerControlled)}
                      {renderDataRow('SW Durum', sysInfo.serviceWorkerState)}
                      {renderDataRow('Medya Yetenekleri', sysInfo.mediaCapabilitiesDecodingInfo)}
                      {renderDataRow('Kullanıcı Medyası', sysInfo.getUserMediaSupported)}
                      {renderDataRow('Ekran Paylaşımı', sysInfo.getDisplayMediaSupported)}
                      {renderDataRow('Ödeme İsteği', sysInfo.paymentRequestSupported)}
                      {renderDataRow('Kimlik Yönetimi', sysInfo.credentialManagementSupported)}
                      {renderDataRow('İzin Sorgusu', sysInfo.permissionsQuerySupported)}
                      {renderDataRow('Konuşma Tanıma', sysInfo.speechRecognitionSupported)}
                      {renderDataRow('Dokunma Olayı', sysInfo.touchEventSupported)}
                      {renderDataRow('İşaretçi Olayı', sysInfo.pointerEventSupported)}
                      {renderDataRow('Cihaz Yönü', sysInfo.deviceOrientationSupported)}
                      {renderDataRow('Titreşim', sysInfo.vibrationSupported)}
                      {renderDataRow('Do Not Track', sysInfo.doNotTrack)}
                      {renderDataRow('Standalone', sysInfo.standaloneDisplayMode)}
                      {renderDataRow('Görünüm Modu', sysInfo.displayMode)}
                    </div>
                  )}
                  {activeTab === 'fingerprint' && (
                    <div className="space-y-0">
                      {renderDataRow('WebGL İşleyici', sysInfo.webglRenderer)}
                      {renderDataRow('WebGL Satıcı', sysInfo.webglVendor)}
                      {renderDataRow('Tuval Parmak İzi', sysInfo.canvasFingerprint)}
                      {renderDataRow('Ses Parmak İzi', sysInfo.audioFingerprint)}
                      {renderDataRow('Yazı Tipi Sayısı', sysInfo.fontList.length)}
                      {renderDataRow('Algılanan Yazı Tipleri', sysInfo.fontList.join(', '))}
                      {renderDataRow('Görüntülü Uygulamalar', sysInfo.installedRelatedApps.join(', '))}
                      {renderDataRow('Ters Çevrilmiş Renkler', sysInfo.invertedColors)}
                      {renderDataRow('Zorlanmış Renkler', sysInfo.forcedColors)}
                      {renderDataRow('Renk Şeması', sysInfo.prefersColorScheme)}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Center - Terminal + Logs */}
            <div className="lg:col-span-2 space-y-6">
              <div className="rounded-lg border border-cyber-border bg-cyber-panel overflow-hidden">
                <div className="flex items-center gap-2 px-4 py-3 border-b border-cyber-border bg-[#0d0d0d]">
                  <div className="w-3 h-3 rounded-full bg-[#ff5f56]" />
                  <div className="w-3 h-3 rounded-full bg-[#ffbd2e]" />
                  <div className="w-3 h-3 rounded-full bg-[#27c93f]" />
                  <span className="ml-3 text-[10px] text-cyber-muted font-mono">root@{sysInfo.hostname || '1.ROOT.PANEL.1'}:~#</span>
                </div>
                <div className="px-4 py-5 font-mono text-[13px] leading-7 min-h-[200px]">
                  {terminalCommands.slice(0, visibleCmd).map((item, idx) => (
                    <div key={idx} className="mb-3">
                      <div className="flex text-cyber-text">
                        <span className="text-cyber-danger mr-2">{sysInfo.userAgent.includes('Windows') ? 'root@windows:~#' : 'root@linux:~#'}</span>
                        <span>{item.cmd}</span>
                      </div>
                      <div className="text-cyber-muted whitespace-pre-line pl-0 mt-1">{item.output}</div>
                    </div>
                  ))}
                  {visibleCmd < terminalCommands.length && (
                    <div className="flex text-cyber-text">
                      <span className="text-cyber-danger mr-2">{sysInfo.userAgent.includes('Windows') ? 'root@windows:~#' : 'root@linux:~#'}</span>
                      <span>{typedCmd}</span>
                      <span className="animate-blink text-cyber-danger ml-0.5">_</span>
                    </div>
                  )}
                  {visibleCmd >= terminalCommands.length && (
                    <div className="flex text-cyber-text">
                      <span className="text-cyber-danger mr-2">{sysInfo.userAgent.includes('Windows') ? 'root@windows:~#' : 'root@linux:~#'}</span>
                      <span className="animate-blink text-cyber-danger ml-0.5">_</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Geolocation Card */}
              {geoLoading || sysInfo.geolocationLat !== null ? (
                <div className="rounded-lg border border-cyber-border bg-cyber-panel p-5">
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-3 flex items-center gap-2">
                    <span className="w-4 h-4 flex items-center justify-center text-cyber-muted"><i className="ri-map-pin-line" /></span>
                    Coğrafi Konum
                  </h3>
                  {geoLoading ? (
                    <div className="flex items-center gap-2 text-xs text-cyber-muted font-mono">
                      <span className="w-3 h-3 border border-cyber-cyan border-t-transparent rounded-full animate-spin" />
                      Konum alınıyor...
                    </div>
                  ) : sysInfo.geolocationLat !== null ? (
                    <div className="grid grid-cols-3 gap-3">
                      <div className="rounded-md bg-cyber-dark/50 border border-cyber-border/50 px-3 py-2">
                        <span className="text-[10px] text-cyber-muted font-mono">Enlem</span>
                        <div className="text-sm font-mono text-white">{sysInfo.geolocationLat?.toFixed(4)}</div>
                      </div>
                      <div className="rounded-md bg-cyber-dark/50 border border-cyber-border/50 px-3 py-2">
                        <span className="text-[10px] text-cyber-muted font-mono">Boylam</span>
                        <div className="text-sm font-mono text-white">{sysInfo.geolocationLng?.toFixed(4)}</div>
                      </div>
                      <div className="rounded-md bg-cyber-dark/50 border border-cyber-border/50 px-3 py-2">
                        <span className="text-[10px] text-cyber-muted font-mono">Doğruluk</span>
                        <div className="text-sm font-mono text-cyber-neon">±{Math.round(sysInfo.geolocationAccuracy || 0)}m</div>
                      </div>
                    </div>
                  ) : null}
                </div>
              ) : null}

              {/* Logs Table */}
              <div className="rounded-lg border border-cyber-border bg-cyber-panel overflow-hidden">
                <div className="px-5 py-4 border-b border-cyber-border">
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                    <span className="w-4 h-4 flex items-center justify-center text-cyber-muted"><i className="ri-file-list-3-line" /></span>
                    Sistem Logları
                  </h3>
                </div>
                <div className="divide-y divide-cyber-border/50">
                  {rootLogs.map((log, idx) => (
                    <div key={idx} className="px-5 py-3 flex items-start gap-3 hover:bg-cyber-dark/30 transition-colors">
                      <span className="text-[10px] text-cyber-muted font-mono shrink-0 w-16">{log.time}</span>
                      <span className={`text-[10px] font-mono font-medium px-1.5 py-0.5 rounded shrink-0 ${
                        log.level === 'error'
                          ? 'bg-cyber-danger/10 text-cyber-danger'
                          : log.level === 'warn'
                            ? 'bg-cyber-warning/10 text-cyber-warning'
                            : 'bg-cyber-neon/10 text-cyber-neon'
                      }`}>
                        {log.level.toUpperCase()}
                      </span>
                      <span className="text-[11px] text-cyber-text">{log.msg}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-10 text-center">
            <button
              onClick={handleReturnHome}
              className="inline-flex items-center gap-2 text-xs text-cyber-muted hover:text-cyber-neon transition-colors cursor-pointer"
            >
              <span className="w-4 h-4 flex items-center justify-center"><i className="ri-arrow-left-line" /></span>
              Ana Sayfaya Dön
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}