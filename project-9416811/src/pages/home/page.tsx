import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import SecurityCards from './components/SecurityCards';
import LiveThreatFeed from './components/LiveThreatFeed';

export default function Home() {
  return (
    <div className="min-h-screen bg-cyber-black font-sans">
      <Navbar />
      <HeroSection />
      <SecurityCards />
      <LiveThreatFeed />
    </div>
  );
}