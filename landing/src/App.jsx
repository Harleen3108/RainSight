import React from 'react';

import Navbar         from './components/Navbar';
import Hero           from './components/Hero';
import Problem        from './components/Problem';
import HowItWorks     from './components/HowItWorks';
import AlertLevels    from './components/AlertLevels';
import FeaturesGrid   from './components/FeaturesGrid';
import ForAuthorities from './components/ForAuthorities';
import Comparison     from './components/Comparison';
import TechStack      from './components/TechStack';
import FAQ            from './components/FAQ';
import CTA            from './components/CTA';
import Footer         from './components/Footer';

export default function App() {
  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans">
      <Navbar />
      <main>
        <Hero />
        <Problem />
        <HowItWorks />
        <AlertLevels />
        <FeaturesGrid />
        <ForAuthorities />
        <Comparison />
        <TechStack />
        <FAQ />
        <CTA />
      </main>
      <Footer />
    </div>
  );
}
