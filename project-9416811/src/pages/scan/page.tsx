import { useState, useCallback, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Navbar from '../home/components/Navbar';

interface ScanResult {
  ip: string;
  location: string;
  countryCode: string;
  isp: string;
  securityScore: number;
  threatLevel: string;
  ports: { port: number; status: string; service: string }[];
  scanTime: number;
}

interface ScanHistory {
  ip: string;
  date: string;
  score: number;
}

const exampleIps = ['1.1.1.1', '8.8.8.8', '208.67.222.222'];

const homeRedirectLines = [
  '> Oturum kapatılıyor...',
  '> Veriler senkronize ediliyor...',
  '> Ana panele yönlendiriliyor...',
];

function generateSecurityScore(ip: string): number {
  const parts = ip.split('.').map(Number);
  const sum = parts.reduce((a, b) => a + b, 0);
  const hash = (sum * 17 + parts[0] * 31 + parts[1] * 7) % 101;
  if (['1.1.1.1', '8.8.8.8', '208.67.222.222', '9.9.9.9'].includes(ip)) {
    return 95 + (hash % 5);
  }
  return 20 + (hash % 60);
}

function getScoreColor(score: number) {
  if (score >= 80) return 'text-cyber-neon';
  if (score >= 50) return 'text-cyber-warning';
  return 'text-cyber-danger';
}

function getThreatBadge(level: string) {
  if (level === 'Düşük') return 'bg-cyber-neon/10 text-cyber-neon border-cyber-neon/20';
  if (level === 'Orta') return 'bg-cyber-warning/10 text-cyber-warning border-cyber-warning/20';
  return 'bg-cyber-danger/10 text-cyber-danger border-cyber-danger/20';
}

function getThreatLevel(score: number) {
  if (score >= 80) return 'Düşük';
  if (score >= 50) return 'Orta';
  return 'Yüksek';
}

function generatePorts(ip: string) {
  const seed = ip.split('.').reduce((a, b) => a + Number(b), 0);
  const commonPorts = [
    { port: 80, service: 'HTTP' },
    { port: 443, service: 'HTTPS' },
    { port: 22, service: 'SSH' },
    { port: 21, service: 'FTP' },
    { port: 25, service: 'SMTP' },
    { port: 53, service: 'DNS' },
    { port: 3306, service: 'MySQL' },
    { port: 8080, service: 'HTTP-Alt' },
  ];

  const openCount = (seed % 4) + 1;
  const shuffled = [...commonPorts].sort(() => (seed % 3) - 1);
  const selected = shuffled.slice(0, 5);

  return selected.map((p, i) => ({
    ...p,
    status: i < openCount ? 'Açık' : 'Kapalı',
  }));
}

const scanHistory: ScanHistory[] = [
  { ip: '185.220.101.42', date: '2026-05-08 14:32', score: 34 },
  { ip: '1.1.1.1', date: '2026-05-08 12:15', score: 98 },
  { ip: '103.253.145.180', date: '2026-05-07 09:44', score: 67 },
  { ip: '8.8.8.8', date: '2026-05-06 18:22', score: 97 },
];

function ScanProgress({ progress, phase }: { progress: number; phase: string }) {
  return (
    <div className="mb-6">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs text-cyber-cyan font-mono">{phase}</span>
        <span className="text-xs text-cyber-cyan font-mono">{Math.round(progress)}%</span>
      </div>
      <div className="w-full h-1.5 bg-cyber-border rounded-full overflow-hidden">
        <div
          className="h-full bg-cyber-cyan rounded-full transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}

function PortTable({ ports }: { ports: { port: number; status: string; service: string }[] }) {
  return (
    <div className="mt-5 pt-4 border-t border-cyber-border">
      <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">Port Taraması</h4>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {ports.map((p) => (
          <div
            key={p.port}
            className={`rounded-md border px-3 py-2 text-center ${
              p.status === 'Açık' ? 'border-cyber-neon/20 bg-cyber-neon/5' : 'border-cyber-border bg-cyber-dark/50'
            }`}
          >
            <div className="text-xs font-mono font-bold text-white">{p.port}</div>
            <div className="text-[10px] text-cyber-muted">{p.service}</div>
            <div className={`text-[10px] font-medium mt-0.5 ${p.status === 'Açık' ? 'text-cyber-neon' : 'text-cyber-muted'}`}>
              {p.status}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ScanPage() {
  const navigate = useNavigate();
  const [input, setInput] = useState('');
  const [result, setResult] = useState<ScanResult | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState('');
  const [error, setError] = useState('');
  const [isGoingHome, setIsGoingHome] = useState(false);
  const [homeRedirectIdx, setHomeRedirectIdx] = useState(0);
  const [homeRedirectProgress, setHomeRedirectProgress] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isGoingHome) return;

    let lineIdx = 0;
    const lineInterval = setInterval(() => {
      lineIdx += 1;
      setHomeRedirectIdx(lineIdx);
      setHomeRedirectProgress(((lineIdx + 1) / homeRedirectLines.length) * 100);

      if (lineIdx >= homeRedirectLines.length - 1) {
        clearInterval(lineInterval);
        setTimeout(() => {
          navigate('/');
        }, 500);
      }
    }, 600);

    return () => clearInterval(lineInterval);
  }, [isGoingHome, navigate]);

  const runScan = useCallback(async (ip: string) => {
    setIsScanning(true);
    setResult(null);
    setError('');
    setProgress(0);

    const phases = [
      'Bağlantı kuruluyor...',
      'Coğrafi konum analiz ediliyor...',
      'ISP bilgisi alınıyor...',
      'Güvenlik skoru hesaplanıyor...',
      'Port taraması yapılıyor...',
    ];

    for (let i = 0; i < phases.length; i++) {
      setPhase(phases[i]);
      const target = ((i + 1) / phases.length) * 100;
      for (let p = progress; p < target; p += 5) {
        setProgress(Math.min(p, target));
        await new Promise((r) => setTimeout(r, 120));
      }
    }

    try {
      const response = await fetch(`https://ipapi.co/${ip}/json/`);
      const data = await response.json();

      if (data.error) {
        setError('IP bilgisi alınamadı. Lütfen geçerli bir IP adresi girin.');
        setIsScanning(false);
        return;
      }

      const location = data.country_name
        ? `${data.country_name}${data.city ? `, ${data.city}` : ''}${data.region ? `, ${data.region}` : ''}`
        : 'Bilinmiyor';

      const score = generateSecurityScore(ip);
      const startTime = performance.now();

      setResult({
        ip: data.ip || ip,
        location,
        countryCode: data.country_code || 'xx',
        isp: data.org || data.asn || 'Bilinmiyor',
        securityScore: score,
        threatLevel: getThreatLevel(score),
        ports: generatePorts(ip),
        scanTime: performance.now() - startTime,
      });
    } catch {
      setError('Bağlantı hatası. Lütfen daha sonra tekrar deneyin.');
    } finally {
      setIsScanning(false);
      setProgress(100);
    }
  }, []);

  // Auto-detect user's own IP on page load
  useEffect(() => {
    let cancelled = false;
    fetch('https://ipapi.co/json/')
      .then((r) => r.json())
      .then((data) => {
        if (cancelled || !data.ip) return;
        setInput(data.ip);
        runScan(data.ip);
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [runScan]);

  const handleSearch = () => {
    if (!input.trim()) return;
    runScan(input.trim());
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSearch();
  };

  const handleGoHome = () => {
    setIsGoingHome(true);
    setHomeRedirectIdx(0);
    setHomeRedirectProgress(0);
  };

  return (
    <div className="min-h-screen bg-cyber-black font-sans">
      <Navbar />

      {/* Go Home Overlay */}
      {isGoingHome && (
        <div className="fixed inset-0 z-[100] bg-cyber-black/95 backdrop-blur-sm flex items-center justify-center">
          <div className="w-full max-w-lg px-6">
            <div className="mb-8">
              <div className="flex items-center gap-2 mb-6">
                <span className="w-2 h-2 rounded-full bg-cyber-neon animate-pulse" />
                <span className="text-cyber-neon text-xs font-mono font-medium tracking-wider uppercase">
                  Ana Sayfaya Dönülüyor
                </span>
              </div>

              <div className="w-full h-1 bg-cyber-border rounded-full overflow-hidden mb-6">
                <div
                  className="h-full bg-cyber-neon rounded-full transition-all duration-300"
                  style={{ width: `${homeRedirectProgress}%` }}
                />
              </div>
            </div>

            <div className="font-mono text-sm leading-8 space-y-1">
              {homeRedirectLines.slice(0, homeRedirectIdx + 1).map((line, index) => (
                <div key={index} className="flex">
                  <span
                    className="mr-2"
                    style={{
                      color: line.includes('yönlendiriliyor')
                        ? '#00ff41'
                        : line.includes('senkronize')
                          ? '#00d9ff'
                          : '#b0b0b0',
                    }}
                  >
                    {line}
                  </span>
                  {index === homeRedirectIdx && (
                    <span className="animate-blink text-cyber-neon ml-0.5">_</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Hero Search Area */}
      <section className="relative pt-28 md:pt-32 pb-12 md:pb-16 px-4 md:px-6 lg:px-12 xl:px-20">
        <div className="max-w-[900px] mx-auto text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="w-8 h-[1px] bg-cyber-cyan/40" />
            <span className="text-cyber-cyan text-xs font-mono font-medium tracking-wider uppercase">
              IP Tarama Motoru
            </span>
            <div className="w-8 h-[1px] bg-cyber-cyan/40" />
          </div>

          <h1 className="text-2xl md:text-4xl font-bold text-white mb-3">
            IP Adresini T
            <span className="text-cyber-cyan">a</span>
            ra
          </h1>
          <p className="text-sm text-cyber-muted max-w-md mx-auto mb-6">
            Herhangi bir IP adresinin güvenlik durumunu, konumunu ve açık portlarını detaylı şekilde analiz edin
          </p>

          <Link
            to="/root"
            className="inline-flex items-center gap-2 text-xs font-semibold text-cyber-danger border border-cyber-danger/30 rounded-md px-4 py-2 hover:bg-cyber-danger/10 transition-all whitespace-nowrap mb-8"
          >
            <span className="w-4 h-4 flex items-center justify-center">
              <i className="ri-shield-keyhole-line text-sm" />
            </span>
            1.ROOT.PANEL.1
          </Link>

          {/* Big Search Input */}
          <div className="flex items-center gap-3 max-w-xl mx-auto">
            <div className="flex-1 relative">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="IP adresini girin (örn: 8.8.8.8)"
                className="w-full bg-cyber-panel border border-cyber-border rounded-lg px-5 py-4 text-sm text-white placeholder-cyber-muted/60 focus:outline-none focus:border-cyber-cyan/50 transition-colors font-mono"
                maxLength={39}
              />
            </div>
            <button
              onClick={handleSearch}
              disabled={isScanning || !input.trim() || isGoingHome}
              className="shrink-0 flex items-center gap-2 bg-cyber-cyan text-cyber-black font-bold text-sm px-6 py-4 rounded-lg hover:brightness-110 transition-all disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
            >
              {isScanning ? (
                <>
                  <span className="w-4 h-4 border-2 border-cyber-black border-t-transparent rounded-full animate-spin" />
                  Taranıyor...
                </>
              ) : (
                <>
                  <span className="w-4 h-4 flex items-center justify-center">
                    <i className="ri-radar-line text-sm" />
                  </span>
                  Tara
                </>
              )}
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 mt-4 text-xs text-cyber-muted">
            <span>Örnek dene:</span>
            {exampleIps.map((ip) => (
              <button
                key={ip}
                onClick={() => {
                  setInput(ip);
                  setTimeout(() => runScan(ip), 50);
                }}
                className="text-cyber-cyan hover:text-cyber-cyan/80 transition-colors font-mono hover:underline"
              >
                {ip}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Results Area */}
      <section className="px-4 md:px-6 lg:px-12 xl:px-20 pb-12 md:pb-20">
        <div className="max-w-[900px] mx-auto">
          {/* Scanning Progress */}
          {isScanning && (
            <div className="rounded-lg border border-cyber-border bg-cyber-panel p-6 md:p-8 mb-6">
              <ScanProgress progress={progress} phase={phase} />
              <div className="flex items-center gap-2 text-xs text-cyber-muted font-mono">
                <span className="w-1.5 h-1.5 rounded-full bg-cyber-cyan animate-pulse" />
                Tarama devam ediyor... Lütfen bekleyin
              </div>
            </div>
          )}

          {/* Error */}
          {error && !isScanning && (
            <div className="rounded-lg border border-cyber-danger/20 bg-cyber-danger/5 p-6 text-center mb-6">
              <span className="w-10 h-10 flex items-center justify-center mx-auto mb-3 text-cyber-danger">
                <i className="ri-error-warning-line text-xl" />
              </span>
              <span className="text-sm text-cyber-danger font-mono">{error}</span>
            </div>
          )}

          {/* Result */}
          {result && !isScanning && (
            <div className="rounded-lg border border-cyber-cyan/20 bg-cyber-panel overflow-hidden">
              {/* Header */}
              <div className="px-5 md:px-8 py-4 border-b border-cyber-border flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 flex items-center justify-center text-cyber-cyan">
                    <i className="ri-shield-check-line" />
                  </span>
                  <span className="text-sm font-bold text-white">Tarama Sonuçları</span>
                </div>
                <span className="text-[10px] text-cyber-muted font-mono">
                  {Math.round(result.scanTime)}ms sürdü
                </span>
              </div>

              <div className="px-5 md:px-8 py-6">
                {/* Score Banner */}
                <div className="flex items-center gap-4 mb-6 pb-5 border-b border-cyber-border">
                  <div className={`text-4xl md:text-5xl font-bold font-mono ${getScoreColor(result.securityScore)}`}>
                    {result.securityScore}
                  </div>
                  <div className="flex-1">
                    <div className="text-xs text-cyber-muted mb-1">Güvenlik Skoru / 100</div>
                    <span className={`text-xs px-2.5 py-1 rounded-full border font-medium ${getThreatBadge(result.threatLevel)}`}>
                      Tehdit: {result.threatLevel}
                    </span>
                  </div>
                </div>

                {/* Info Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-2">
                  <div className="rounded-md bg-cyber-dark/50 border border-cyber-border/50 px-4 py-3">
                    <span className="text-[10px] text-cyber-muted font-mono uppercase tracking-wider">IP Adresi</span>
                    <div className="text-sm font-mono font-semibold text-white mt-1">{result.ip}</div>
                  </div>
                  <div className="rounded-md bg-cyber-dark/50 border border-cyber-border/50 px-4 py-3">
                    <span className="text-[10px] text-cyber-muted font-mono uppercase tracking-wider">Konum</span>
                    <div className="text-sm text-white mt-1">{result.location}</div>
                  </div>
                  <div className="rounded-md bg-cyber-dark/50 border border-cyber-border/50 px-4 py-3">
                    <span className="text-[10px] text-cyber-muted font-mono uppercase tracking-wider">ISP / Kuruluş</span>
                    <div className="text-sm text-white mt-1">{result.isp}</div>
                  </div>
                  <div className="rounded-md bg-cyber-dark/50 border border-cyber-border/50 px-4 py-3">
                    <span className="text-[10px] text-cyber-muted font-mono uppercase tracking-wider">Ülke Kodu</span>
                    <div className="text-sm font-mono text-white mt-1">{result.countryCode.toUpperCase()}</div>
                  </div>
                </div>

                {/* Ports */}
                <PortTable ports={result.ports} />
              </div>
            </div>
          )}

          {/* Scan History */}
          {!result && !isScanning && (
            <div className="mt-4">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-2">
                <span className="w-4 h-4 flex items-center justify-center text-cyber-muted">
                  <i className="ri-history-line" />
                </span>
                Son Taramalar
              </h3>
              <div className="space-y-2">
                {scanHistory.map((item) => (
                  <button
                    key={item.ip}
                    onClick={() => {
                      setInput(item.ip);
                      setTimeout(() => runScan(item.ip), 50);
                    }}
                    className="w-full flex items-center justify-between rounded-lg border border-cyber-border bg-cyber-panel px-4 py-3 hover:border-cyber-cyan/30 transition-all text-left"
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-8 h-8 flex items-center justify-center rounded-md bg-cyber-dark text-cyber-muted">
                        <i className="ri-global-line" />
                      </span>
                      <div>
                        <div className="text-sm font-mono text-white">{item.ip}</div>
                        <div className="text-[10px] text-cyber-muted">{item.date}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`text-sm font-bold font-mono ${getScoreColor(item.score)}`}>
                        {item.score}
                      </span>
                      <span className="w-4 h-4 flex items-center justify-center text-cyber-muted">
                        <i className="ri-arrow-right-s-line" />
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Back to Home */}
          <div className="mt-8 text-center">
            <button
              onClick={handleGoHome}
              disabled={isGoingHome}
              className="inline-flex items-center gap-2 text-xs text-cyber-muted hover:text-cyber-neon transition-colors disabled:opacity-50"
            >
              <span className="w-4 h-4 flex items-center justify-center">
                <i className="ri-arrow-left-line" />
              </span>
              Ana Sayfaya Dön
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}