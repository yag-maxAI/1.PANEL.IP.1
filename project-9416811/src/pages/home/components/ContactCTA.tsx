import { useState, useRef, useEffect } from 'react';

export default function ContactCTA() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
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
      { threshold: 0.15 }
    );

    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.trim()) {
      setError('E-posta adresi gereklidir');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setError('Geçerli bir e-posta adresi girin');
      return;
    }

    setSubmitted(true);
    setEmail('');
  };

  return (
    <section
      ref={sectionRef}
      id="iletisim"
      className="relative w-full bg-cyber-black py-16 md:py-24 px-4 md:px-6 lg:px-12 xl:px-20"
    >
      <div className="max-w-[1200px] mx-auto">
        <div
          className="transition-all duration-700"
          style={{
            opacity: isVisible ? 1 : 0,
            transform: isVisible ? 'translateY(0)' : 'translateY(30px)',
          }}
        >
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-start">
            {/* Left - Info */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-[1px] bg-cyber-cyan/40" />
                <span className="text-cyber-cyan text-xs font-mono font-medium tracking-wider uppercase">
                  İletişim
                </span>
              </div>
              <h2 className="text-2xl md:text-4xl font-bold text-white mb-4">
                Güvenlik Ekibimize Katılın
              </h2>
              <p className="text-sm text-cyber-muted leading-relaxed mb-8 max-w-md">
                Platform güncellemeleri, yeni tehdit istihbaratı ve etik hacking eğitimleri hakkında bilgi almak için bültenimize abone olun.
              </p>

              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-cyber-dark border border-cyber-border">
                    <span className="w-5 h-5 flex items-center justify-center text-cyber-cyan">
                      <i className="ri-mail-line" />
                    </span>
                  </div>
                  <div>
                    <div className="text-[10px] text-cyber-muted font-mono uppercase">E-posta</div>
                    <div className="text-sm text-white">contact@1panelip1.io</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-cyber-dark border border-cyber-border">
                    <span className="w-5 h-5 flex items-center justify-center text-cyber-neon">
                      <i className="ri-map-pin-line" />
                    </span>
                  </div>
                  <div>
                    <div className="text-[10px] text-cyber-muted font-mono uppercase">Konum</div>
                    <div className="text-sm text-white">İstanbul, Türkiye</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-cyber-dark border border-cyber-border">
                    <span className="w-5 h-5 flex items-center justify-center text-cyber-warning">
                      <i className="ri-time-line" />
                    </span>
                  </div>
                  <div>
                    <div className="text-[10px] text-cyber-muted font-mono uppercase">Yanıt Süresi</div>
                    <div className="text-sm text-white">&lt; 24 saat</div>
                  </div>
                </div>
              </div>

              {/* Social Links */}
              <div className="flex items-center gap-2 mt-8">
                {[
                  { icon: 'ri-github-line', label: 'GitHub' },
                  { icon: 'ri-twitter-x-line', label: 'X' },
                  { icon: 'ri-discord-line', label: 'Discord' },
                  { icon: 'ri-telegram-line', label: 'Telegram' },
                ].map((social) => (
                  <a
                    key={social.label}
                    href="#"
                    rel="noopener noreferrer nofollow"
                    aria-label={social.label}
                    className="w-9 h-9 flex items-center justify-center rounded-lg border border-cyber-border text-cyber-muted hover:text-cyber-neon hover:border-cyber-neon/30 transition-all"
                  >
                    <span className="w-4 h-4 flex items-center justify-center">
                      <i className={social.icon} />
                    </span>
                  </a>
                ))}
              </div>
            </div>

            {/* Right - Newsletter Form */}
            <div className="rounded-lg border border-cyber-border bg-cyber-panel p-6 md:p-8">
              <h3 className="text-sm font-bold text-white mb-1">Bülten Aboneliği</h3>
              <p className="text-xs text-cyber-muted mb-5">
                Yeni özellikler ve güvenlik uyarıları için kaydolun.
              </p>

              {submitted ? (
                <div className="rounded-lg border border-cyber-neon/20 bg-cyber-neon/5 p-5 text-center">
                  <span className="w-10 h-10 flex items-center justify-center mx-auto mb-3 text-cyber-neon">
                    <i className="ri-checkbox-circle-line text-xl" />
                  </span>
                  <p className="text-sm font-medium text-white mb-1">Abonelik Tamamlandı</p>
                  <p className="text-xs text-cyber-muted">
                    Teşekkürler! Bülten listesine eklendiniz.
                  </p>
                  <button
                    onClick={() => setSubmitted(false)}
                    className="mt-3 text-[10px] text-cyber-neon hover:text-cyber-neon/80 transition-colors font-mono cursor-pointer"
                  >
                    Yeni abonelik ekle
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-3">
                  <div>
                    <label className="block text-[10px] text-cyber-muted font-mono uppercase mb-1.5">
                      E-posta Adresi
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setError('');
                      }}
                      placeholder="ornek@email.com"
                      className="w-full bg-cyber-dark border border-cyber-border rounded-md px-4 py-2.5 text-sm text-white placeholder-cyber-muted/50 focus:outline-none focus:border-cyber-cyan/50 transition-colors font-mono"
                    />
                    {error && (
                      <p className="text-[10px] text-cyber-danger mt-1.5 flex items-center gap-1">
                        <span className="w-3 h-3 flex items-center justify-center">
                          <i className="ri-error-warning-line" />
                        </span>
                        {error}
                      </p>
                    )}
                  </div>

                  <div className="flex items-start gap-2">
                    <input
                      type="checkbox"
                      id="consent"
                      className="mt-0.5 w-3.5 h-3.5 rounded border-cyber-border bg-cyber-dark text-cyber-neon focus:ring-cyber-neon/30 cursor-pointer"
                      required
                    />
                    <label htmlFor="consent" className="text-[10px] text-cyber-muted leading-relaxed cursor-pointer">
                      Bülten gönderimini kabul ediyorum. Gizlilik politikasına uygun şekilde verilerim işlenecektir.
                    </label>
                  </div>

                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-2 bg-cyber-cyan text-cyber-black font-bold text-sm px-5 py-2.5 rounded-md hover:brightness-110 transition-all whitespace-nowrap cursor-pointer"
                  >
                    <span className="w-4 h-4 flex items-center justify-center">
                      <i className="ri-send-plane-line text-xs" />
                    </span>
                    Abone Ol
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}