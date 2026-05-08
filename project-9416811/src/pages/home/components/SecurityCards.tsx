import { useEffect, useRef, useState } from 'react';

function MiniTrend({ trend, color }: { trend: number[]; color: string }) {
  const max = Math.max(...trend);
  const min = Math.min(...trend);
  const range = max - min || 1;
  const points = trend.map((v, i) => {
    const x = (i / (trend.length - 1)) * 100;
    const y = 100 - ((v - min) / range) * 80 - 10;
    return `${x},${y}`;
  }).join(' ');

  return (
    <svg viewBox="0 0 100 100" className="w-full h-10 mt-3" preserveAspectRatio="none">
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.5"
      />
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray="4 2"
        opacity="0.3"
      />
    </svg>
  );
}

interface CardData {
  title: string;
  value: string;
  label: string;
  rawValue: number;
  icon: string;
  borderColor: string;
  iconColor: string;
  glowColor: string;
  trend: number[];
}

const initialCards: CardData[] = [
  {
    title: 'Aktif Tehditler',
    value: '12',
    label: 'Şu an tespit edilen',
    rawValue: 12,
    icon: 'ri-shield-line',
    borderColor: 'border-cyber-neon/30',
    iconColor: 'text-cyber-neon',
    glowColor: 'rgba(0,255,65,0.08)',
    trend: [12, 8, 5, 3, 2, 1, 0],
  },
  {
    title: 'Tarama Sayısı',
    value: '1247',
    label: 'Toplam tarama',
    rawValue: 1247,
    icon: 'ri-radar-line',
    borderColor: 'border-cyber-cyan/30',
    iconColor: 'text-cyber-cyan',
    glowColor: 'rgba(0,217,255,0.08)',
    trend: [800, 920, 1050, 980, 1100, 1180, 1247],
  },
  {
    title: 'Engellenen Saldırılar',
    value: '89',
    label: 'Son 24 saat',
    rawValue: 89,
    icon: 'ri-lock-line',
    borderColor: 'border-cyber-warning/30',
    iconColor: 'text-cyber-warning',
    glowColor: 'rgba(255,153,0,0.08)',
    trend: [45, 52, 38, 60, 55, 72, 89],
  },
  {
    title: 'Kritik Uyarılar',
    value: '3',
    label: 'Derhal müdahale gerekli',
    rawValue: 3,
    icon: 'ri-alert-line',
    borderColor: 'border-cyber-danger/30',
    iconColor: 'text-cyber-danger',
    glowColor: 'rgba(255,0,85,0.08)',
    trend: [5, 4, 6, 3, 2, 4, 3],
  },
];

export default function SecurityCards() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [cards, setCards] = useState<CardData[]>(initialCards);
  const [updateTick, setUpdateTick] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setUpdateTick((t) => t + 1);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  // Update values when tick changes
  useEffect(() => {
    setCards((prev) =>
      prev.map((card) => {
        if (card.title === 'Tarama Sayısı') {
          // Scan count always increases
          const added = Math.floor(Math.random() * 8) + 2;
          const newRaw = card.rawValue + added;
          const newTrend = [...card.trend.slice(1), newRaw];
          return {
            ...card,
            rawValue: newRaw,
            value: newRaw.toLocaleString('tr-TR'),
            trend: newTrend,
          };
        }
        if (card.title === 'Aktif Tehditler') {
          const delta = Math.floor(Math.random() * 5) - 2; // -2 to +2
          const newRaw = Math.max(0, card.rawValue + delta);
          const newTrend = [...card.trend.slice(1), newRaw];
          return {
            ...card,
            rawValue: newRaw,
            value: String(newRaw),
            trend: newTrend,
          };
        }
        if (card.title === 'Engellenen Saldırılar') {
          const added = Math.floor(Math.random() * 4) + 1;
          const newRaw = card.rawValue + added;
          const newTrend = [...card.trend.slice(1), newRaw];
          return {
            ...card,
            rawValue: newRaw,
            value: String(newRaw),
            trend: newTrend,
          };
        }
        if (card.title === 'Kritik Uyarılar') {
          const delta = Math.floor(Math.random() * 3) - 1; // -1 to +1
          const newRaw = Math.max(0, card.rawValue + delta);
          const newTrend = [...card.trend.slice(1), newRaw];
          return {
            ...card,
            rawValue: newRaw,
            value: String(newRaw),
            trend: newTrend,
          };
        }
        return card;
      })
    );
  }, [updateTick]);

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

  return (
    <section
      ref={sectionRef}
      id="tarama"
      className="relative w-full bg-cyber-black py-16 md:py-20 px-4 md:px-6 lg:px-12 xl:px-20"
    >
      <div className="max-w-[1400px] mx-auto">
        <div className="flex items-center gap-2 mb-10 md:mb-12">
          <div className="w-8 h-[1px] bg-cyber-neon/40" />
          <span className="text-cyber-neon text-xs font-mono font-medium tracking-wider uppercase">
            Güvenlik Durumu
          </span>
          <div className="ml-auto flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-cyber-neon animate-pulse" />
            <span className="text-[10px] text-cyber-muted font-mono uppercase tracking-wider">
              Canlı
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
          {cards.map((card, index) => (
            <div
              key={card.title}
              className={`relative rounded-lg border p-5 md:p-6 bg-cyber-card ${card.borderColor} transition-all duration-500 hover:-translate-y-1`}
              style={{
                boxShadow: `0 0 20px ${card.glowColor}`,
                opacity: isVisible ? 1 : 0,
                transform: isVisible ? 'translateY(0)' : 'translateY(20px)',
                transitionDelay: `${index * 100}ms`,
              }}
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`w-10 h-10 flex items-center justify-center rounded-md ${card.iconColor}`}
                  style={{ backgroundColor: 'rgba(255,255,255,0.03)' }}
                >
                  <i className={`${card.icon} text-lg`} />
                </div>
                {card.title === 'Aktif Tehditler' && (
                  <div className="w-2 h-2 rounded-full bg-cyber-neon animate-pulse-slow" />
                )}
              </div>

              <div className="text-3xl md:text-4xl font-bold text-white mb-1">
                {card.value}
              </div>
              <div className="text-xs text-cyber-muted font-medium">
                {card.label}
              </div>

              <MiniTrend trend={card.trend} color={
                card.iconColor === 'text-cyber-neon' ? '#00ff41' :
                card.iconColor === 'text-cyber-cyan' ? '#00d9ff' :
                card.iconColor === 'text-cyber-warning' ? '#ff9900' : '#ff0055'
              } />

              <div className="text-[10px] text-cyber-muted mt-2 font-mono">
                Son 7 gün trendi
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}