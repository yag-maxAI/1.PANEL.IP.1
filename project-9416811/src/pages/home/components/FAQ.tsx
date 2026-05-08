import { useState, useRef, useEffect } from 'react';

interface FAQItem {
  question: string;
  answer: string;
}

const faqs: FAQItem[] = [
  {
    question: '1.PANEL.IP.1 nedir ve nasıl çalışır?',
    answer: '1.PANEL.IP.1, etik siber güvenlik profesyonelleri için geliştirilmiş interaktif bir siber güvenlik kontrol panelidir. IP sorgulama, sistem analizi ve tehdit izleme modülleriyle çalışır. Tüm veriler öncelikle simülasyon modunda gösterilir; gerçek veri entegrasyonu için API bağlantısı kurulabilir.',
  },
  {
    question: 'IP tarama sonuçları ne kadar güvenilir?',
    answer: 'Simülasyon modundaki sonuçlar eğitim ve demo amaçlıdır. Gerçek veri için ipwho.is ve Google DNS API entegrasyonları mevcuttur. Whois, SSL kontrolü ve port tarama gibi gelişmiş özellikler Supabase Edge Functions ile aktif hale getirilebilir.',
  },
  {
    question: 'Root panelindeki bilgiler gerçek mi?',
    answer: 'Root paneli iki katmanlı çalışır: Yerel sistem bilgileri (tarayıcı, ekran, ağ) gerçek veridir ve doğrudan cihazınızdan okunur. Uzak IP tarayıcı ise simülasyon modundadır; girilen IPye göre deterministik mock veri üretir.',
  },
  {
    question: 'Verilerim güvende mi?',
    answer: 'Evet. IP sorgulama ve sistem analizi tamamen client-side çalışır; hiçbir veri sunucuya gönderilmez. Sadece tarayıcı seviyesinde local veri işlenir. Log kayıtları ve analiz sonuçları cihazınızda kalmaz.',
  },
  {
    question: 'Mobil cihazlarda çalışır mı?',
    answer: 'Evet, tamamen responsive tasarlanmıştır. Terminal, log akışı ve tüm paneller mobilde de sorunsuz çalışır. Dokunmatik navigasyon ve mobil menü desteği mevcuttur.',
  },
  {
    question: 'Gerçek API entegrasyonu nasıl yapılır?',
    answer: 'Supabase bağlantısı kurulduktan sonra whois, SSL/TLS sertifika kontrolü, DNS sorgusu, subdomain enumeration ve IP threat intelligence Edge Functions yazılır. Bu fonksiyonlar frontendten güvenli şekilde çağrılır.',
  },
  {
    question: 'Platformun etik kullanımı nasıl sağlanıyor?',
    answer: 'Tüm araçlar yalnızca kendi altyapınızı ve yetkili test ortamlarını taramak için tasarlanmıştır. Rastgele üçüncü taraf IP tarama veya yetkisiz sistem analizi yasaktır. Kullanıcı tüm sorumluluğu kabul eder.',
  },
  {
    question: 'Teknik destek alabilir miyim?',
    answer: 'Mevcut sürümde self-service destek sunulmaktadır. Gelecek güncellemelerde ticket sistemi ve canlı destek modülü eklenecektir. Öneri ve geri bildirimler için iletişim formu kullanılabilir.',
  },
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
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

  return (
    <section
      ref={sectionRef}
      id="sss"
      className="relative w-full bg-cyber-black py-16 md:py-24 px-4 md:px-6 lg:px-12 xl:px-20"
    >
      <div className="max-w-[900px] mx-auto">
        <div
          className="transition-all duration-700"
          style={{
            opacity: isVisible ? 1 : 0,
            transform: isVisible ? 'translateY(0)' : 'translateY(30px)',
          }}
        >
          <div className="text-center mb-10 md:mb-14">
            <div className="flex items-center justify-center gap-2 mb-4">
              <div className="w-8 h-[1px] bg-cyber-warning/40" />
              <span className="text-cyber-warning text-xs font-mono font-medium tracking-wider uppercase">
                SSS
              </span>
              <div className="w-8 h-[1px] bg-cyber-warning/40" />
            </div>
            <h2 className="text-2xl md:text-4xl font-bold text-white mb-3">
              Sıkça Sorulan Sorular
            </h2>
            <p className="text-sm text-cyber-muted max-w-lg mx-auto">
              1.PANEL.IP.1 platformu hakkında merak edilenler
            </p>
          </div>

          {/* FAQ Schema.org wrapper */}
          <div itemScope itemType="https://schema.org/FAQPage" className="space-y-2">
            {faqs.map((faq, index) => (
              <div
                key={index}
                itemScope
                itemProp="mainEntity"
                itemType="https://schema.org/Question"
                className="rounded-lg border border-cyber-border bg-cyber-panel overflow-hidden"
              >
                <button
                  onClick={() => setOpenIndex(openIndex === index ? null : index)}
                  className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-cyber-dark/30 transition-colors cursor-pointer"
                >
                  <span
                    itemProp="name"
                    className="text-sm font-medium text-white pr-4"
                  >
                    {faq.question}
                  </span>
                  <span
                    className={`w-5 h-5 flex items-center justify-center text-cyber-muted shrink-0 transition-transform duration-300 ${
                      openIndex === index ? 'rotate-180' : ''
                    }`}
                  >
                    <i className="ri-arrow-down-s-line" />
                  </span>
                </button>

                {openIndex === index && (
                  <div
                    itemScope
                    itemProp="acceptedAnswer"
                    itemType="https://schema.org/Answer"
                    className="px-5 pb-4"
                  >
                    <div className="pt-2 border-t border-cyber-border/50">
                      <p
                        itemProp="text"
                        className="text-xs text-cyber-muted leading-relaxed pt-3"
                      >
                        {faq.answer}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Bottom CTA */}
          <div className="text-center mt-10">
            <p className="text-xs text-cyber-muted mb-3">
              Cevabını bulamadın mı? Daha fazla bilgi için iletişime geç.
            </p>
            <a
              href="#iletisim"
              className="inline-flex items-center gap-2 text-xs text-cyber-neon hover:text-cyber-neon/80 transition-colors font-mono"
            >
              <span className="w-4 h-4 flex items-center justify-center">
                <i className="ri-mail-line text-xs" />
              </span>
              İletişim Formu
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}