import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

interface NavLink {
  label: string;
  href: string;
  type: 'anchor' | 'route';
}

const navLinks: NavLink[] = [
  { label: 'Dashboard', href: '#dashboard', type: 'anchor' },
  { label: 'Tehdit Akışı', href: '#tehdit-akisi', type: 'anchor' },
];

const routeLinks: NavLink[] = [
  { label: 'IP Tarama', href: '/scan', type: 'route' },
  { label: 'Root Panel', href: '/root', type: 'route' },
];

const scanNavLines = [
  '> Bağlantı kuruluyor...',
  '> Sistem hazırlanıyor...',
  '> Veriler yükleniyor...',
  '> Panele yönlendiriliyor...',
];

const rootNavLines = [
  '> Root erişimi doğrulanıyor...',
  '> Güvenlik anahtarı kontrol ediliyor...',
  '> Sistem hazırlanıyor...',
  '> Root panele yönlendiriliyor...',
];

const termsContent = `1.PANEL.IP.1 platformu, yalnızca yetkili güvenlik uzmanları ve sistem yöneticileri tarafından kullanılması önerilir.

Platform üzerinden gerçekleştirilen tüm tarama ve analiz işlemleri, yalnızca size ait veya açık izniniz bulunan sistemler üzerinde yapılması önerilir aksi takdir de sorumluluk size ait.

Bu platformu kullanarak, aşağıdaki şartları kabul etmiş olursunuz:

• Tüm sorumluluğun size ait olduğunu,
• Platformun yasadışı faaliyetlerde kullanılmayacağını,
• Tüm sorumluluğun size ait olduğunu,
• Üçüncü şahıslara zarar vermeyeceğinizi,
• Yerel ve uluslararası siber güvenlik yasalarına uyacağınızı taahhüt edersiniz.`;

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isNavigating, setIsNavigating] = useState(false);
  const [navTarget, setNavTarget] = useState<'scan' | 'root' | null>(null);
  const [navProgress, setNavProgress] = useState(0);
  const [navLineIndex, setNavLineIndex] = useState(0);
  const [showTerms, setShowTerms] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [pendingTarget, setPendingTarget] = useState<'scan' | 'root' | null>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const isHome = location.pathname === '/';

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!isNavigating || !navTarget) return;

    const lines = navTarget === 'scan' ? scanNavLines : rootNavLines;
    let lineIdx = 0;
    const interval = setInterval(() => {
      lineIdx += 1;
      setNavLineIndex(lineIdx);
      setNavProgress(((lineIdx + 1) / lines.length) * 100);

      if (lineIdx >= lines.length - 1) {
        clearInterval(interval);
        setTimeout(() => {
          navigate(navTarget === 'scan' ? '/scan' : '/root');
        }, 600);
      }
    }, 500);

    return () => clearInterval(interval);
  }, [isNavigating, navTarget, navigate]);

  const startNavigation = (target: 'scan' | 'root') => {
    if (location.pathname === `/${target}`) return;
    setNavTarget(target);
    setIsNavigating(true);
    setNavProgress(0);
    setNavLineIndex(0);
    setMobileOpen(false);
  };

  const openTermsModal = (target: 'scan' | 'root') => {
    if (location.pathname === `/${target}`) return;
    setPendingTarget(target);
    setTermsAccepted(false);
    setShowTerms(true);
    setMobileOpen(false);
  };

  const handleAcceptTerms = () => {
    if (!termsAccepted || !pendingTarget) return;
    setShowTerms(false);
    startNavigation(pendingTarget);
  };

  const handleCancelTerms = () => {
    setShowTerms(false);
    setTermsAccepted(false);
    setPendingTarget(null);
  };

  const handleAnchorClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (!isHome) return;
    e.preventDefault();
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
    setMobileOpen(false);
  };

  const navLines = navTarget === 'scan' ? scanNavLines : rootNavLines;

  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'bg-cyber-dark/90 backdrop-blur-md border-b border-cyber-border'
            : 'bg-transparent'
        }`}
      >
        <div className="max-w-[1400px] mx-auto px-4 md:px-6 lg:px-12 xl:px-20">
          <div className="flex items-center justify-between h-14 md:h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2 group">
              <span className="w-7 h-7 flex items-center justify-center">
                <i className="ri-shield-keyhole-line text-cyber-neon text-lg group-hover:animate-pulse-slow" />
              </span>
              <span className="text-sm font-bold text-cyber-neon font-mono tracking-wider">
                1.PANEL.IP.1
              </span>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-6">
              {navLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={(e) => link.type === 'anchor' && handleAnchorClick(e, link.href)}
                  className="text-xs text-cyber-text hover:text-cyber-neon transition-colors font-medium tracking-wide"
                >
                  {link.label}
                </a>
              ))}
              <div className="w-[1px] h-4 bg-cyber-border" />
              {routeLinks.map((link) => (
                <button
                  key={link.label}
                  onClick={() => openTermsModal(link.href === '/scan' ? 'scan' : 'root')}
                  disabled={isNavigating || location.pathname === link.href}
                  className={`text-xs font-medium tracking-wide transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap ${
                    link.href === '/root'
                      ? 'text-cyber-danger hover:text-cyber-danger/80'
                      : 'text-cyber-cyan hover:text-cyber-cyan/80'
                  }`}
                >
                  {link.label}
                </button>
              ))}
            </div>

            {/* Right Side */}
            <div className="hidden md:flex items-center gap-4">
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-cyber-neon animate-pulse-slow" />
                <span className="text-[10px] text-cyber-muted font-mono">Sistem Aktif</span>
              </div>
            </div>

            {/* Mobile Hamburger */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden w-8 h-8 flex items-center justify-center text-cyber-text"
              aria-label="Menüyü aç"
            >
              <span className="w-5 h-5 flex items-center justify-center">
                {mobileOpen ? (
                  <i className="ri-close-line text-lg" />
                ) : (
                  <i className="ri-menu-line text-lg" />
                )}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="md:hidden bg-cyber-dark/95 backdrop-blur-md border-t border-cyber-border">
            <div className="px-4 py-4 space-y-1">
              {navLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={(e) => link.type === 'anchor' && handleAnchorClick(e, link.href)}
                  className="block text-sm text-cyber-text hover:text-cyber-neon transition-colors py-2.5"
                >
                  {link.label}
                </a>
              ))}
              <div className="border-t border-cyber-border/50 my-2" />
              {routeLinks.map((link) => (
                <button
                  key={link.label}
                  onClick={() => openTermsModal(link.href === '/scan' ? 'scan' : 'root')}
                  disabled={isNavigating || location.pathname === link.href}
                  className={`block w-full text-left text-sm transition-colors py-2.5 cursor-pointer disabled:opacity-40 ${
                    link.href === '/root'
                      ? 'text-cyber-danger hover:text-cyber-danger/80'
                      : 'text-cyber-cyan hover:text-cyber-cyan/80'
                  }`}
                >
                  {link.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </nav>

      {/* Terms Modal */}
      {showTerms && (
        <div className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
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
      {isNavigating && navTarget && (
        <div className="fixed inset-0 z-[200] bg-cyber-black flex items-center justify-center">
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
                  <span className="mr-2" style={{ color: line.includes('yönlendiriliyor') ? '#00ff41' : line.includes('hazırlanıyor') ? '#00d9ff' : '#b0b0b0' }}>
                    {line}
                  </span>
                  {index === navLineIndex && <span className="animate-blink text-cyber-neon ml-0.5">_</span>}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}