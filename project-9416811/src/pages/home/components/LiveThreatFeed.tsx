import { useEffect, useRef, useState } from 'react';

interface LogEntry {
  id: number;
  timestamp: string;
  level: 'info' | 'warn' | 'error' | 'success';
  source: string;
  message: string;
  ip: string;
  country: string;
  isNew?: boolean;
}

const threatTypes = [
  'SQL Injection',
  'XSS Attempt',
  'Brute Force',
  'Port Scan',
  'DDoS Probe',
  'Malware Beacon',
  'Credential Stuffing',
  'Botnet C&C',
  'Phishing Redirect',
  'Zero-Day Probe',
];

const countries = ['US', 'RU', 'CN', 'BR', 'DE', 'TR', 'IN', 'GB', 'FR', 'JP', 'KR', 'NL', 'SG', 'CA'];
const sources = ['Firewall-Alpha', 'IDS-Node-3', 'WAF-Primary', 'Honeypot-DMZ', 'SIEM-Core', 'EDR-Endpoint'];

function generateLog(id: number): LogEntry {
  const now = new Date();
  const timeStr = now.toLocaleTimeString('tr-TR', { hour12: false });
  const ms = String(now.getMilliseconds()).padStart(3, '0');

  const threat = threatTypes[Math.floor(Math.random() * threatTypes.length)];
  const country = countries[Math.floor(Math.random() * countries.length)];
  const source = sources[Math.floor(Math.random() * sources.length)];
  const ip = `${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;

  const actions = [
    `blocked from ${ip}`,
    `detected on port ${Math.floor(Math.random() * 65535)}`,
    `quarantined`,
    `rate-limited`,
    `flagged for review`,
    `auto-mitigated`,
    `sinkholed`,
    `dropped packet`,
  ];

  const levels: LogEntry['level'][] = ['info', 'warn', 'error', 'success'];
  const levelWeights = [0.3, 0.25, 0.2, 0.25];
  let levelRoll = Math.random();
  let level: LogEntry['level'] = 'info';
  for (let i = 0; i < levels.length; i++) {
    levelRoll -= levelWeights[i];
    if (levelRoll <= 0) { level = levels[i]; break; }
  }

  return {
    id,
    timestamp: `${timeStr}.${ms}`,
    level,
    source,
    message: `${threat} ${actions[Math.floor(Math.random() * actions.length)]}`,
    ip,
    country,
    isNew: true,
  };
}

function getLevelColor(level: LogEntry['level']) {
  switch (level) {
    case 'info': return 'text-cyber-cyan';
    case 'warn': return 'text-cyber-warning';
    case 'error': return 'text-cyber-danger';
    case 'success': return 'text-cyber-neon';
  }
}

function getLevelBadge(level: LogEntry['level']) {
  switch (level) {
    case 'info': return 'bg-cyber-cyan/10 text-cyber-cyan border-cyber-cyan/20';
    case 'warn': return 'bg-cyber-warning/10 text-cyber-warning border-cyber-warning/20';
    case 'error': return 'bg-cyber-danger/10 text-cyber-danger border-cyber-danger/20';
    case 'success': return 'bg-cyber-neon/10 text-cyber-neon border-cyber-neon/20';
  }
}

export default function LiveThreatFeed() {
  const [logs, setLogs] = useState<LogEntry[]>(() =>
    Array.from({ length: 12 }, (_, i) => generateLog(i)).map((l, i) => ({ ...l, isNew: i < 3 }))
  );
  const [counter, setCounter] = useState(12);
  const [isPaused, setIsPaused] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (isPaused) return;

    const interval = setInterval(() => {
      setCounter((prev) => {
        const nextId = prev + 1;
        setLogs((prevLogs) => {
          const newLog = generateLog(nextId);
          const updated = [newLog, ...prevLogs.map((l) => ({ ...l, isNew: false }))].slice(0, 30);
          return updated;
        });
        return nextId;
      });
    }, 1200 + Math.random() * 800);

    return () => clearInterval(interval);
  }, [isPaused]);

  // Clear isNew flag after 2 seconds
  useEffect(() => {
    if (logs.length === 0 || !logs[0].isNew) return;
    const timeout = setTimeout(() => {
      setLogs((prev) => prev.map((l, i) => (i === 0 ? { ...l, isNew: false } : l)));
    }, 2000);
    return () => clearTimeout(timeout);
  }, [logs]);

  const stats = [
    { label: 'İşlenen Olay', value: counter + 2847 },
    { label: 'Engellenen', value: Math.floor(counter * 0.7) + 1983 },
    { label: 'Kritik', value: Math.floor(counter * 0.15) + 423 },
    { label: 'Dak./Ort.', value: (counter / 60).toFixed(1) },
  ];

  return (
    <section
      ref={sectionRef}
      id="tehdit-akisi"
      className="relative w-full bg-cyber-black py-16 md:py-24 px-4 md:px-6 lg:px-12 xl:px-20"
    >
      <div className="max-w-[1400px] mx-auto">
        <div
          className="transition-all duration-700"
          style={{
            opacity: isVisible ? 1 : 0,
            transform: isVisible ? 'translateY(0)' : 'translateY(30px)',
          }}
        >
          <div className="text-center mb-10 md:mb-14">
            <div className="flex items-center justify-center gap-2 mb-4">
              <div className="w-8 h-[1px] bg-cyber-danger/40" />
              <span className="text-cyber-danger text-xs font-mono font-medium tracking-wider uppercase">
                Canlı Tehdit Akışı
              </span>
              <div className="w-8 h-[1px] bg-cyber-danger/40" />
            </div>
            <h2 className="text-2xl md:text-4xl font-bold text-white mb-3">
              Gerçek Zamanlı Güvenlik Olayları
            </h2>
            <p className="text-sm text-cyber-muted max-w-lg mx-auto">
              Küresel tehdit istihbarat ağından canlı veri akışı. Her saniye yeni olaylar işleniyor.
            </p>
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-lg border border-cyber-border bg-cyber-panel p-4 text-center"
              >
                <div className="text-xl md:text-2xl font-bold font-mono text-white mb-1">
                  {stat.value.toLocaleString('tr-TR')}
                </div>
                <div className="text-[10px] text-cyber-muted font-mono uppercase tracking-wider">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>

          {/* Log Table */}
          <div
            ref={containerRef}
            className="rounded-lg border border-cyber-border bg-cyber-panel overflow-hidden"
          >
            {/* Table Header */}
            <div className="flex items-center justify-between px-5 py-3 border-b border-cyber-border bg-[#0d0d0d]">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-cyber-danger animate-pulse" />
                <span className="text-[10px] text-cyber-danger font-mono uppercase tracking-wider">
                  LIVE FEED
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-[10px] text-cyber-muted font-mono">
                  Son 30 olay
                </span>
                <button
                  onClick={() => setIsPaused(!isPaused)}
                  className="text-[10px] text-cyber-muted hover:text-white transition-colors font-mono flex items-center gap-1 cursor-pointer"
                >
                  <span className="w-3 h-3 flex items-center justify-center">
                    <i className={isPaused ? 'ri-play-line' : 'ri-pause-line'} />
                  </span>
                  {isPaused ? 'DEVAM ET' : 'DURDUR'}
                </button>
              </div>
            </div>

            {/* Column Headers */}
            <div className="hidden md:grid grid-cols-12 gap-3 px-5 py-2 border-b border-cyber-border/50 bg-cyber-dark/30">
              <span className="col-span-2 text-[9px] text-cyber-muted font-mono uppercase">Zaman</span>
              <span className="col-span-1 text-[9px] text-cyber-muted font-mono uppercase">Seviye</span>
              <span className="col-span-2 text-[9px] text-cyber-muted font-mono uppercase">Kaynak</span>
              <span className="col-span-4 text-[9px] text-cyber-muted font-mono uppercase">Olay</span>
              <span className="col-span-2 text-[9px] text-cyber-muted font-mono uppercase">IP</span>
              <span className="col-span-1 text-[9px] text-cyber-muted font-mono uppercase text-right">Ülke</span>
            </div>

            {/* Log Rows */}
            <div className="max-h-[420px] overflow-y-auto">
              {logs.map((log, index) => (
                <div
                  key={log.id}
                  className={`grid grid-cols-1 md:grid-cols-12 gap-1 md:gap-3 px-5 py-2.5 border-b border-cyber-border/30 hover:bg-cyber-dark/30 transition-all items-start md:items-center ${
                    log.isNew ? 'bg-cyber-neon/5' : ''
                  }`}
                  style={{
                    animation: log.isNew ? 'fadeSlideIn 0.4s ease-out' : undefined,
                  }}
                >
                  <span className="md:col-span-2 text-[10px] text-cyber-muted font-mono">
                    {log.timestamp}
                  </span>
                  <span className="md:col-span-1">
                    <span className={`inline-block text-[9px] px-1.5 py-0.5 rounded border font-mono ${getLevelBadge(log.level)}`}>
                      {log.level.toUpperCase()}
                    </span>
                  </span>
                  <span className="md:col-span-2 text-[10px] text-cyber-text font-mono hidden md:block">
                    {log.source}
                  </span>
                  <span className={`md:col-span-4 text-[11px] font-mono ${getLevelColor(log.level)}`}>
                    <span className="md:hidden text-cyber-muted mr-2">[{log.source}]</span>
                    {log.message}
                  </span>
                  <span className="md:col-span-2 text-[10px] text-cyber-muted font-mono hidden md:block">
                    {log.ip}
                  </span>
                  <span className="md:col-span-1 text-[10px] text-cyber-muted font-mono text-right hidden md:block">
                    {log.country}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom Note */}
          <div className="flex items-center justify-center gap-2 mt-5 text-[10px] text-cyber-muted font-mono">
            <span className="w-1.5 h-1.5 rounded-full bg-cyber-neon animate-pulse" />
            Veriler simüle edilmiştir. Gerçek tehdit istihbaratı için sistem bağlantısı gerekir.
          </div>
        </div>
      </div>

      {/* Fade-in slide animation keyframes */}
      <style>{`
        @keyframes fadeSlideIn {
          from {
            opacity: 0;
            transform: translateY(-8px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </section>
  );
}