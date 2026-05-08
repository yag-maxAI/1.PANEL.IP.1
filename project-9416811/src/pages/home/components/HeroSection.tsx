import { useNavigate } from 'react-router-dom';
import { useState, useEffect, useCallback } from 'react';
import MatrixRain from './MatrixRain';

function generateTerminalLines() {
  const ips = [
    `192.168.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
    `10.0.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
    `172.16.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
    `45.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
    `185.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
  ];
  const randomIP = ips[Math.floor(Math.random() * ips.length)];
  const ports = [22, 80, 443, 3389, 445, 3306, 5432, 8080, 21, 23, 25, 53, 1433, 27017];
  const randomPort = ports[Math.floor(Math.random() * ports.length)];
  const progress = Math.floor(Math.random() * 50) + 30;
  const threats = Math.floor(Math.random() * 8) + 1;
  const actions = ['rate-limited', 'quarantined', 'auto-mitigated', 'blocked', 'flagged', 'dropped', 'sinkholed'];
  const randomAction = actions[Math.floor(Math.random() * actions.length)];
  const statuses = ['GÜVENLİ', 'TEHLİKELİ', 'KUŞKULU', 'BİLİNMİYOR'];
  const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];
  const engines = ['Yapay zeka', 'Heuristik', 'İmza tabanlı', 'Davranışsal'];
  const randomEngine = engines[Math.floor(Math.random() * engines.length)];
  const protocols = ['TCP', 'UDP', 'ICMP', 'HTTP/2', 'TLS 1.3'];
  const randomProtocol = protocols[Math.floor(Math.random() * protocols.length)];
  const packets = Math.floor(Math.random() * 5000) + 500;

  const bars = '█'.repeat(Math.floor(progress / 10)) + '░'.repeat(10 - Math.floor(progress / 10));

  const lines = [
    `> Sistem taraması başlatılıyor [${randomProtocol}]...`,
    `> Port analizi: [${bars}] ${progress}% — ${randomPort}/open`,
    `> Güvenlik açığı tespiti: ${threats} potansiyel bulundu`,
    `> IP: ${randomIP} — Port: ${randomPort} — Durum: ${randomStatus}`,
    `> Paket analizi: ${packets.toLocaleString('tr-TR')} paket incelendi`,
    `> ${randomEngine} motoru aktif — algılama devrede`,
    `> Engelleyici sistem ${randomAction}`,
    `> Tarama tamamlandı. ${Math.random() > 0.6 ? randomAction.toUpperCase() + ' UYGULANDI' : 'Sistem güvenli.'}`,
  ];
  return lines;
}

const navLines = [
  '> Bağlantı kuruluyor...',
  '> Sistem hazırlanıyor...',
  '> Veriler yükleniyor...',
  '> Panele yönlendiriliyor...',
];

const termsContent = `1.PANEL.IP.1 platformu, yalnızca yetkili güvenlik uzmanları ve sistem yöneticileri tarafından kullanılması önerilir.

Platform üzerinden gerçekleştirilen tüm tarama ve analiz işlemleri, yalnızca size ait veya açık izniniz bulunan sistemler üzerinde yapılması önerilir aksi takdir de sorumluluk size ait.

Bu platformu kullanarak, aşağıdaki şartları kabul etmiş olursunuz:

• Tüm sorumluluğun size ait olduğunu,
• Platformun yasadışı faaliyetlerde kullanılmayacağını,
• Tüm sorumluluğun size ait olduğunu,
• Üçüncü şahıslara zarar vermeyeceğinizi,
• Yerel ve uluslararası siber güvenlik yasalarına uyacağınızı taahhüt edersiniz.`;

export default function HeroSection() {
  const navigate = useNavigate();
  const [terminalLines, setTerminalLines] = useState(() => generateTerminalLines());
  const [visibleLines, setVisibleLines] = useState(1);
  const [cursorLine, setCursorLine] = useState(0);
  const [isNavigating, setIsNavigating] = useState(false);
  const [navTarget, setNavTarget] = useState<'scan' | 'root' | null>(null);
  const [navProgress, setNavProgress] = useState(0);
  const [navLineIndex, setNavLineIndex] = useState(0);
  const [showTerms, setShowTerms] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [pendingTarget, setPendingTarget] = useState<'scan' | 'root' | null>(null);

  // Live threat counter - auto refresh every 4 seconds
  const [threatCount, setThreatCount] = useState(1247);

  useEffect(() => {
    const interval = setInterval(() => {
      setThreatCount((prev) => prev + Math.floor(Math.random() * 6) + 1);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  // Terminal typewriter effect
  useEffect(() => {
    const interval = setInterval(() => {
      setVisibleLines((prev) => {
        if (prev < terminalLines.length) {
          setCursorLine(prev);
          return prev + 1;
        }
        return prev;
      });
    }, 900);

    return () => clearInterval(interval);
  }, [terminalLines.length]);

  // Terminal loop - reset with new random lines
  useEffect(() => {
    if (visibleLines < terminalLines.length) return;

    const timeout = setTimeout(() => {
      const newLines = generateTerminalLines();
      setTerminalLines(newLines);
      setVisibleLines(1);
      setCursorLine(0);
    }, 4000);

    return () => clearTimeout(timeout);
  }, [visibleLines, terminalLines.length]);

  useEffect(() => {
    if (!isNavigating || !navTarget) return;

    let lineIdx = 0;
    const interval = setInterval(() => {
      lineIdx += 1;
      setNavLineIndex(lineIdx);
      setNavProgress(((lineIdx + 1) / navLines.length) * 100);

      if (lineIdx >= navLines.length - 1) {
        clearInterval(interval);
        setTimeout(() => {
          navigate(navTarget === 'scan' ? '/scan' : '/root');
        }, 600);
      }
    }, 500);

    return () => clearInterval(interval);
  }, [isNavigating, navTarget, navigate]);

  const openTermsModal = useCallback((target: 'scan' | 'root') => {
    setPendingTarget(target);
    setTermsAccepted(false);
    setShowTerms(true);
  }, []);

  const handleAcceptTerms = () => {
    if (!termsAccepted || !pendingTarget) return;
    setShowTerms(false);
    setNavTarget(pendingTarget);
    setIsNavigating(true);
    setNavProgress(0);
    setNavLineIndex(0);
  };

  const handleCancelTerms = () => {
    setShowTerms(false);
    setTermsAccepted(false);
    setPendingTarget(null);
  };

  return (
    <section className="relative min-h-[700px] md:min-h-[800px] w-full bg-cyber-black flex items-center overflow-hidden">
      {/* Matrix Rain Background */}
      <MatrixRain />

      {/* Subtle grid overlay */}
      <div className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: 'linear-gradient(rgba(0,255,65,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(0,255,65,0.3) 1px, transparent 1px)',
          backgroundSize: '50px 50px',
        }}
      />

      {/* Terms Modal */}
      {showTerms && (
        <div className="fixed inset-0 z-[150] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-lg border border-cyber-border bg-cyber-panel overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-cyber-border">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 flex items-center justify-center">
                  <i className="ri-file-list-3-line text-cyber-neon" />
                </span>
                <span className="text-sm font-bold text-white">Hizmet Şartları</span>
              </div>
              <button
                onClick={handleCancelTerms}
                className="w-7 h-7 flex items-center justify-center text-cyber-muted hover:text-white transition-colors cursor-pointer"
              >
                <i className="ri-close-line text-lg" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="px-5 py-4">
              <div className="rounded-md border border-cyber-border/50 bg-cyber-dark/50 p-4 mb-5 max-h-[280px] overflow-y-auto">
                <pre className="text-xs text-cyber-muted leading-relaxed whitespace-pre-wrap font-mono">
                  {termsContent}
                </pre>
              </div>

              <label className="flex items-start gap-3 cursor-pointer group">
                <span className="w-5 h-5 flex items-center justify-center mt-0.5">
                  <input
                    type="checkbox"
                    checked={termsAccepted}
                    onChange={(e) => setTermsAccepted(e.target.checked)}
                    className="w-4 h-4 rounded border border-cyber-border bg-cyber-dark accent-cyber-neon cursor-pointer"
                  />
                </span>
                <span className="text-xs text-cyber-muted group-hover:text-cyber-text transition-colors">
                  Hizmet şartlarını okudum, anladım ve kabul ediyorum. Platformu yalnızca yetkili sistemler üzerinde kullanacağımı taahhüt ederim.
                </span>
              </label>
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-end gap-3 px-5 py-4 border-t border-cyber-border">
              <button
                onClick={handleCancelTerms}
                className="text-xs font-medium text-cyber-muted hover:text-white px-4 py-2 rounded-md transition-colors cursor-pointer whitespace-nowrap"
              >
                İptal
              </button>
              <button
                onClick={handleAcceptTerms}
                disabled={!termsAccepted}
                className="text-xs font-semibold text-cyber-black bg-cyber-neon hover:bg-cyber-neon/80 px-5 py-2 rounded-md transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
              >
                {pendingTarget === 'scan' ? '1.PANEL.IP.1 Başlat' : '1.ROOT.PANEL.1 Başlat'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Navigation Loading Overlay */}
      {isNavigating && (
        <div className="fixed inset-0 z-[100] bg-cyber-black flex items-center justify-center">
          <div className="w-full max-w-lg px-6">
            <div className="flex items-center gap-2 mb-6">
              <span className={`w-2 h-2 rounded-full animate-pulse ${
                navTarget === 'scan' ? 'bg-cyber-cyan' : 'bg-cyber-danger'
              }`} />
              <span className={`text-xs font-mono font-medium tracking-wider uppercase ${
                navTarget === 'scan' ? 'text-cyber-cyan' : 'text-cyber-danger'
              }`}>
                {navTarget === 'scan' ? '1.PANEL.IP.1' : '1.ROOT.PANEL.1'} Başlatılıyor
              </span>
            </div>
            <div className="w-full h-1 bg-cyber-border rounded-full overflow-hidden mb-6">
              <div className={`h-full rounded-full transition-all duration-300 ${
                navTarget === 'scan' ? 'bg-cyber-cyan' : 'bg-cyber-danger'
              }`} style={{ width: `${navProgress}%` }} />
            </div>
            <div className="font-mono text-sm leading-8 space-y-1">
              {navLines.slice(0, navLineIndex + 1).map((line, index) => (
                <div key={index} className="flex">
                  <span className="mr-2" style={{ color: line.includes('yönlendiriliyor') ? '#00ff41' : line.includes('yükleniyor') ? '#00d9ff' : '#b0b0b0' }}>
                    {line}
                  </span>
                  {index === navLineIndex && <span className="animate-blink text-cyber-neon ml-0.5">_</span>}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="relative z-10 w-full px-4 md:px-6 lg:px-12 xl:px-20 py-16 md:py-20">
        <div className="max-w-[1400px] mx-auto flex flex-col lg:flex-row items-center justify-between gap-10 lg:gap-16">
          {/* Left - Title and CTA */}
          <div className="flex-1 max-w-xl lg:max-w-lg">
            <div className="flex items-center gap-2 mb-6">
              <div className="w-2 h-2 rounded-full bg-cyber-neon animate-pulse-slow" />
              <span className="text-cyber-neon text-xs font-mono font-medium tracking-wider uppercase">
                Etik Siber Güvenlik Platformu
              </span>
            </div>

            <h1 className="text-3xl md:text-5xl lg:text-[56px] font-extrabold text-white leading-tight tracking-tight mb-5">
              Siber Güvenliğinizi
              <br />
              <span className="text-cyber-neon">Gerçek Zamanlı</span>
              <br />
              İzleyin
            </h1>

            <p className="text-sm md:text-base text-cyber-muted font-sans leading-relaxed mb-8 max-w-md">
              Panelleri Keşfedin
            </p>

            <div className="flex flex-col sm:flex-row flex-wrap gap-3 mb-8">
              <button
                onClick={() => openTermsModal('scan')}
                disabled={isNavigating}
                className="inline-flex items-center justify-center gap-2 border border-cyber-cyan/40 text-cyber-cyan font-semibold text-sm px-6 py-3 rounded-md hover:bg-cyber-cyan/10 transition-all whitespace-nowrap cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                1.PANEL.IP.1
                <span className="w-4 h-4 flex items-center justify-center">
                  <i className="ri-global-line text-xs" />
                </span>
              </button>
              <button
                onClick={() => openTermsModal('root')}
                disabled={isNavigating}
                className="inline-flex items-center justify-center gap-2 border border-cyber-danger/40 text-cyber-danger font-semibold text-sm px-6 py-3 rounded-md hover:bg-cyber-danger/10 transition-all whitespace-nowrap cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                1.ROOT.PANEL.1
                <span className="w-4 h-4 flex items-center justify-center">
                  <i className="ri-shield-flash-line text-xs" />
                </span>
              </button>
            </div>

            <div className="flex items-center gap-3 text-xs font-mono text-cyber-muted">
              <span className="w-1.5 h-1.5 rounded-full bg-cyber-neon animate-pulse" />
              <span>
                Son 24 saatte{' '}
                <span className="text-cyber-neon font-bold">{threatCount.toLocaleString('tr-TR')}</span>{' '}
                tehdit engellendi
              </span>
            </div>
          </div>

          {/* Right - Terminal */}
          <div className="flex-1 w-full max-w-lg lg:max-w-xl">
            <div
              className="rounded-lg overflow-hidden"
              style={{
                backgroundColor: '#111111',
                border: '1px solid rgba(0,255,65,0.15)',
                boxShadow: '0 0 30px rgba(0,255,65,0.05), 0 0 60px rgba(0,255,65,0.02)',
              }}
            >
              {/* Terminal header */}
              <div className="flex items-center gap-2 px-4 py-3 border-b border-white/5 bg-[#0d0d0d]">
                <div className="w-3 h-3 rounded-full bg-[#ff5f56]" />
                <div className="w-3 h-3 rounded-full bg-[#ffbd2e]" />
                <div className="w-3 h-3 rounded-full bg-[#27c93f]" />
                <span className="ml-3 text-[10px] text-cyber-muted font-mono">root@1.PANEL.IP.1:~</span>
                <span className="ml-auto text-[9px] text-cyber-muted font-mono animate-pulse">● CANLI</span>
              </div>

              {/* Terminal body */}
              <div className="px-4 py-5 font-mono text-[13px] leading-7 min-h-[240px] md:min-h-[260px]">
                {terminalLines.slice(0, visibleLines).map((line, index) => (
                  <div key={index} className="flex">
                    <span
                      className="mr-2"
                      style={{
                        color: line.includes('TEHLİKELİ') || line.includes('BİLİNMİYOR') || line.includes('kritik')
                          ? '#ff0055'
                          : line.includes('GÜVENLİ') || line.includes('güvenli')
                            ? '#00ff41'
                            : line.includes('aktif') || line.includes('devrede') || line.includes('motoru')
                              ? '#00d9ff'
                              : '#b0b0b0',
                      }}
                    >
                      {line}
                    </span>
                    {index === cursorLine && (
                      <span className="animate-blink text-cyber-neon ml-0.5">_</span>
                    )}
                  </div>
                ))}
                {visibleLines < terminalLines.length && (
                  <div className="flex items-center">
                    <span className="text-cyber-muted mr-2">{'>'}</span>
                    <span className="animate-blink text-cyber-neon">_</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}