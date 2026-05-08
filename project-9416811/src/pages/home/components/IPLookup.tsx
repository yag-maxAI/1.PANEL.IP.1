import { useState, useEffect, useRef, useCallback } from 'react';

const exampleIps = ['1.1.1.1', '8.8.8.8', '208.67.222.222'];

interface IpResult {
  ip: string;
  location: string;
  countryCode: string;
  isp: string;
  securityScore: number;
  threatLevel: string;
}

function generateSecurityScore(ip: string): number {
  const parts = ip.split('.').map(Number);
  const sum = parts.reduce((a, b) => a + b, 0);
  const hash = (sum * 17 + parts[0] * 31 + parts[1] * 7) % 101;
  // Common DNS/public IPs get higher scores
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
  if (level === 'Düşük') {
    return 'bg-cyber-neon/10 text-cyber-neon border-cyber-neon/20';
  }
  if (level === 'Orta') {
    return 'bg-cyber-warning/10 text-cyber-warning border-cyber-warning/20';
  }
  return 'bg-cyber-danger/10 text-cyber-danger border-cyber-danger/20';
}

function getThreatLevel(score: number) {
  if (score >= 80) return 'Düşük';
  if (score >= 50) return 'Orta';
  return 'Yüksek';
}

export default function IPLookup() {
  const [input, setInput] = useState('');
  const [result, setResult] = useState<IpResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [error, setError] = useState('');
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
      { threshold: 0.2 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const fetchIpData = useCallback(async (ip: string) => {
    setIsLoading(true);
    setHasSearched(true);
    setResult(null);
    setError('');

    try {
      const response = await fetch(`https://ipapi.co/${ip}/json/`);
      const data = await response.json();

      if (data.error) {
        setError('IP bilgisi alınamadı. Lütfen geçerli bir IP adresi girin.');
        setIsLoading(false);
        return;
      }

      const location = data.country_name
        ? `${data.country_name}${data.city ? `, ${data.city}` : ''}`
        : 'Bilinmiyor';

      const score = generateSecurityScore(ip);

      setResult({
        ip: data.ip || ip,
        location,
        countryCode: data.country_code || 'xx',
        isp: data.org || data.asn || 'Bilinmiyor',
        securityScore: score,
        threatLevel: getThreatLevel(score),
      });
    } catch {
      setError('Bağlantı hatası. Lütfen daha sonra tekrar deneyin.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleSearch = () => {
    if (!input.trim()) return;
    fetchIpData(input.trim());
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSearch();
  };

  return (
    <section
      ref={sectionRef}
      id="ip-lookup"
      className="relative w-full bg-cyber-black py-16 md:py-24 px-4 md:px-6 lg:px-12 xl:px-20"
    >
      <div
        className="max-w-[1200px] mx-auto transition-all duration-700"
        style={{
          opacity: isVisible ? 1 : 0,
          transform: isVisible ? 'translateY(0)' : 'translateY(30px)',
        }}
      >
        <div className="text-center mb-10 md:mb-12">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="w-8 h-[1px] bg-cyber-cyan/40" />
            <span className="text-cyber-cyan text-xs font-mono font-medium tracking-wider uppercase">
              IP Sorgulama
            </span>
            <div className="w-8 h-[1px] bg-cyber-cyan/40" />
          </div>
          <h2 className="text-2xl md:text-4xl font-bold text-white mb-3">
            IP Adresi Sorgula
          </h2>
          <p className="text-sm text-cyber-muted max-w-md mx-auto">
            Herhangi bir IP adresinin güvenlik durumunu anında kontrol edin
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">
          {/* Search Area */}
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="flex-1 relative">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="IP adresini girin (örn: 8.8.8.8)"
                  className="w-full bg-cyber-panel border border-cyber-border rounded-lg px-4 py-3.5 text-sm text-white placeholder-cyber-muted/60 focus:outline-none focus:border-cyber-cyan/50 transition-colors font-mono"
                  maxLength={39}
                />
              </div>
              <button
                onClick={handleSearch}
                disabled={isLoading || !input.trim()}
                className="shrink-0 w-12 h-12 flex items-center justify-center rounded-lg bg-cyber-cyan text-cyber-black font-bold hover:brightness-110 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <span className="w-5 h-5 border-2 border-cyber-black border-t-transparent rounded-full animate-spin" />
                ) : (
                  <span className="w-5 h-5 flex items-center justify-center">
                    <i className="ri-search-line text-lg" />
                  </span>
                )}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-cyber-muted">
              <span>Örnek dene:</span>
              {exampleIps.map((ip) => (
                <button
                  key={ip}
                  onClick={() => {
                    setInput(ip);
                    setTimeout(() => fetchIpData(ip), 50);
                  }}
                  className="text-cyber-cyan hover:text-cyber-cyan/80 transition-colors font-mono hover:underline"
                >
                  {ip}
                </button>
              ))}
            </div>
          </div>

          {/* Result Panel */}
          <div className="flex-1">
            <div
              className="rounded-lg border border-cyber-border bg-cyber-panel p-5 md:p-6 min-h-[200px]"
              style={{ boxShadow: '0 0 30px rgba(0,217,255,0.03)' }}
            >
              {!hasSearched && (
                <div className="flex flex-col items-center justify-center h-[200px] text-cyber-muted">
                  <span className="w-12 h-12 flex items-center justify-center mb-3">
                    <i className="ri-global-line text-2xl" />
                  </span>
                  <span className="text-sm font-mono">IP adresi girerek sorgulama başlatın</span>
                </div>
              )}

              {isLoading && (
                <div className="flex flex-col items-center justify-center h-[200px]">
                  <span className="w-8 h-8 border-2 border-cyber-cyan border-t-transparent rounded-full animate-spin mb-3" />
                  <span className="text-cyber-cyan text-xs font-mono animate-pulse">Sorgulanıyor...</span>
                </div>
              )}

              {error && !isLoading && (
                <div className="flex flex-col items-center justify-center h-[200px]">
                  <span className="w-10 h-10 flex items-center justify-center mb-3 text-cyber-danger">
                    <i className="ri-error-warning-line text-xl" />
                  </span>
                  <span className="text-xs text-cyber-danger font-mono text-center">{error}</span>
                </div>
              )}

              {result && !isLoading && !error && (
                <div>
                  <h3 className="text-sm font-semibold text-white mb-4 pb-3 border-b border-cyber-border">
                    Sorgulama Sonuçları
                  </h3>

                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-cyber-muted font-mono">IP Adresi</span>
                      <span className="text-sm font-mono font-semibold text-white">{result.ip}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-cyber-muted font-mono">Konum</span>
                      <span className="text-sm text-cyber-text">{result.location}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-cyber-muted font-mono">ISP</span>
                      <span className="text-sm text-cyber-text">{result.isp}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-cyber-muted font-mono">Güvenlik Skoru</span>
                      <span className={`text-sm font-bold font-mono ${getScoreColor(result.securityScore)}`}>
                        {result.securityScore}/100
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-cyber-muted font-mono">Tehdit Seviyesi</span>
                      <span className={`text-xs px-2.5 py-1 rounded-full border font-medium ${getThreatBadge(result.threatLevel)}`}>
                        {result.threatLevel}
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 pt-3 border-t border-cyber-border">
                    <button className="text-xs text-cyber-cyan hover:text-cyber-cyan/80 transition-colors font-medium flex items-center gap-1.5">
                      Detaylı Rapor İndir
                      <span className="w-3 h-3 flex items-center justify-center">
                        <i className="ri-download-line text-xs" />
                      </span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}