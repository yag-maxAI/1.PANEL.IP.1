import { useRef, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const footerLinks = {
  platform: [
    { label: 'Ana Sayfa', href: '/' },
    { label: 'IP Tarama', href: '/scan' },
    { label: 'Root Panel', href: '/root' },
    { label: 'Canlı Akış', href: '#tehdit-akisi' },
    { label: 'SSS', href: '#sss' },
  ],
  tools: [
    { label: 'IP Lookup', href: '/scan' },
    { label: 'Sistem Analizi', href: '/root' },
    { label: 'Tehdit Haritası', href: '#tehdit-akisi' },
    { label: 'SSL Kontrol', href: '/scan' },
    { label: 'DNS Sorgu', href: '/scan' },
  ],
  resources: [
    { label: 'Dokümantasyon', href: '#' },
    { label: 'API Referans', href: '#' },
    { label: 'Blog', href: '#' },
    { label: 'Güvenlik Raporları', href: '#' },
    { label: 'Eğitimler', href: '#' },
  ],
  legal: [
    { label: 'Kullanım Koşulları', href: '#' },
    { label: 'Gizlilik Politikası', href: '#' },
    { label: 'Sorumluluk Reddi', href: '#' },
    { label: 'Etik Kurallar', href: '#' },
  ],
};

function getElapsedText(seconds: number): string {
  if (seconds < 60) return `${seconds}s önce`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}dk önce`;
  return `${Math.floor(seconds / 3600)}sa önce`;
}

export default function Footer() {
  const footerRef = useRef<HTMLElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [lastSync, setLastSync] = useState(0);
  const [uptime, setUptime] = useState(0);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.05 }
    );

    if (footerRef.current) observer.observe(footerRef.current);
    return () => observer.disconnect();
  }, []);

  // Update sync timer and uptime every second
  useEffect(() => {
    const interval = setInterval(() => {
      setLastSync((prev) => prev + 1);
      setUptime((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <footer
      ref={footerRef}
      className="relative w-full border-t border-cyber-border bg-cyber-panel"
    >
      <div
        className="max-w-[1400px] mx-auto px-4 md:px-6 lg:px-12 xl:px-20 py-12 md:py-16 transition-all duration-700"
        style={{
          opacity: isVisible ? 1 : 0,
          transform: isVisible ? 'translateY(0)' : 'translateY(20px)',
        }}
      >
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 lg:gap-6 mb-12">
          {/* Brand Column */}
          <div className="col-span-2 md:col-span-4 lg:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <span className="w-7 h-7 flex items-center justify-center">
                <i className="ri-shield-keyhole-line text-cyber-neon text-lg" />
              </span>
              <span className="text-sm font-bold text-cyber-neon font-mono tracking-wider">
                1.PANEL.IP.1
              </span>
            </div>
            <p className="text-xs text-cyber-muted leading-relaxed mb-4 max-w-xs">
              Etik siber güvenlik profesyonelleri için geliştirilmiş interaktif kontrol paneli ve tehdit analiz platformu.
            </p>
            <div className="flex items-center gap-2 text-[10px] text-cyber-muted font-mono mb-2">
              <span className="w-1.5 h-1.5 rounded-full bg-cyber-neon animate-pulse" />
              Sistem Aktif — v1.0.0
            </div>
            <div className="text-[10px] text-cyber-muted font-mono">
              Son Senkronizasyon: <span className="text-cyber-neon">{getElapsedText(lastSync)}</span>
            </div>
            <div className="text-[10px] text-cyber-muted font-mono mt-1">
              Uptime: <span className="text-cyber-cyan">{Math.floor(uptime / 3600)}:{String(Math.floor((uptime % 3600) / 60)).padStart(2, '0')}:{String(uptime % 60).padStart(2, '0')}</span>
            </div>
          </div>

          {/* Platform */}
          <div>
            <h4 className="text-[10px] font-bold text-white font-mono uppercase tracking-wider mb-4">
              Platform
            </h4>
            <ul className="space-y-2.5">
              {footerLinks.platform.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.href}
                    className="text-xs text-cyber-muted hover:text-cyber-neon transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Araçlar */}
          <div>
            <h4 className="text-[10px] font-bold text-white font-mono uppercase tracking-wider mb-4">
              Araçlar
            </h4>
            <ul className="space-y-2.5">
              {footerLinks.tools.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.href}
                    className="text-xs text-cyber-muted hover:text-cyber-neon transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Kaynaklar */}
          <div>
            <h4 className="text-[10px] font-bold text-white font-mono uppercase tracking-wider mb-4">
              Kaynaklar
            </h4>
            <ul className="space-y-2.5">
              {footerLinks.resources.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    rel="nofollow"
                    className="text-xs text-cyber-muted hover:text-cyber-neon transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Yasal */}
          <div>
            <h4 className="text-[10px] font-bold text-white font-mono uppercase tracking-wider mb-4">
              Yasal
            </h4>
            <ul className="space-y-2.5">
              {footerLinks.legal.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    rel="nofollow"
                    className="text-xs text-cyber-muted hover:text-cyber-neon transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 border-t border-cyber-border/50 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-[10px] text-cyber-muted font-mono">
            2026 1.PANEL.IP.1 — Tüm hakları saklıdır.
          </div>
          <div className="flex items-center gap-3">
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
                className="w-7 h-7 flex items-center justify-center rounded-md text-cyber-muted hover:text-cyber-neon transition-colors"
              >
                <span className="w-4 h-4 flex items-center justify-center">
                  <i className={social.icon} />
                </span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}