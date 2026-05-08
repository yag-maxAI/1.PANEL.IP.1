import { useEffect, useRef, useState } from 'react';
import { features } from '@/mocks/securityData';

export default function Features() {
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

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="ozellikler"
      className="relative w-full bg-cyber-black py-16 md:py-24 px-4 md:px-6 lg:px-12 xl:px-20"
    >
      <div className="max-w-[1400px] mx-auto">
        <div className="text-center mb-10 md:mb-14">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="w-8 h-[1px] bg-cyber-neon/40" />
            <span className="text-cyber-neon text-xs font-mono font-medium tracking-wider uppercase">
              Özellikler
            </span>
            <div className="w-8 h-[1px] bg-cyber-neon/40" />
          </div>
          <h2 className="text-2xl md:text-4xl font-bold text-white mb-3">
            Geleceğin Güvenlik Altyapısı
          </h2>
          <p className="text-sm text-cyber-muted max-w-lg mx-auto">
            Etik siber güvenlik için geliştirilen kapsamlı araç seti ile kurumunuzu en üst seviyede koruyun
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 md:gap-5">
          {features.map((feature, index) => (
            <div
              key={feature.title}
              className="group relative rounded-lg border border-cyber-border bg-cyber-card p-5 md:p-6 hover:border-cyber-neon/30 transition-all duration-500"
              style={{
                opacity: isVisible ? 1 : 0,
                transform: isVisible ? 'translateY(0)' : 'translateY(25px)',
                transitionDelay: `${index * 80}ms`,
              }}
            >
              <div
                className={`w-12 h-12 flex items-center justify-center rounded-lg mb-4 ${feature.color}`}
                style={{ backgroundColor: 'rgba(255,255,255,0.03)' }}
              >
                <span className="w-6 h-6 flex items-center justify-center">
                  <i className={`${feature.icon} text-xl`} />
                </span>
              </div>

              <h3 className="text-sm font-bold text-white mb-2 leading-snug">
                {feature.title}
              </h3>

              <p className="text-xs text-cyber-muted leading-relaxed mb-4">
                {feature.description}
              </p>

              <span className="text-xs font-medium text-cyber-neon flex items-center gap-1 group-hover:gap-2 transition-all">
                Daha Fazla
                <span className="w-3 h-3 flex items-center justify-center">
                  <i className="ri-arrow-right-line text-xs" />
                </span>
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}