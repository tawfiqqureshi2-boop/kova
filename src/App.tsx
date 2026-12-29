import { useCallback, useEffect, useRef, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { ProjectItem } from './data/projects';
import { useSmoothScroll } from './hooks/useSmoothScroll';
import { CustomCursor } from './components/CustomCursor';
import { Preloader } from './components/Preloader';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { WorkSection } from './components/WorkSection';
import { ProjectModal } from './components/ProjectModal';
import { ResultsSection } from './components/ResultsSection';
import { ServicesSection } from './components/ServicesSection';
import { ProcessSection } from './components/ProcessSection';
import { FaqSection } from './components/FaqSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';

export function App() {
  const { scrollTo, setLocked } = useSmoothScroll();
  const [isLoading, setIsLoading] = useState(true);
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedScopeId, setSelectedScopeId] = useState<string | null>(null);

  const preloadTimersRef = useRef<number[]>([]);
  const preloadRafRef = useRef<number>(0);

  useEffect(() => {
    setLocked(isLoading || Boolean(activeProject) || menuOpen);
  }, [isLoading, activeProject, menuOpen, setLocked]);

  useEffect(() => {
    return () => {
      window.cancelAnimationFrame(preloadRafRef.current);
      preloadTimersRef.current.forEach((id) => window.clearTimeout(id));
      preloadTimersRef.current = [];
    };
  }, []);

  const handlePreloadComplete = useCallback(() => {
    setIsLoading(false);

    const refresh = () => {
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    };

    window.cancelAnimationFrame(preloadRafRef.current);
    preloadTimersRef.current.forEach((id) => window.clearTimeout(id));
    preloadTimersRef.current = [];

    preloadRafRef.current = window.requestAnimationFrame(() => {
      preloadRafRef.current = window.requestAnimationFrame(refresh);
    });
    preloadTimersRef.current.push(
      window.setTimeout(refresh, 140),
      window.setTimeout(refresh, 520),
    );
  }, []);

  const handleStartProject = useCallback(() => {
    scrollTo('#contact');
  }, [scrollTo]);

  const handleViewWork = useCallback(() => {
    scrollTo('#work');
  }, [scrollTo]);

  const handleSelectScope = useCallback(
    (scopeId: string) => {
      setSelectedScopeId(scopeId);
      setActiveProject(null);
      scrollTo('#contact');
    },
    [scrollTo],
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-[100svh] bg-[#141414] text-[#FFFFFF]">
        <Preloader onComplete={handlePreloadComplete} />
        <CustomCursor />
        <Header
          onNavigate={scrollTo}
          onStartProject={handleStartProject}
          onMenuOpenChange={setMenuOpen}
        />

        <main>
          <Hero onStartProject={handleStartProject} onViewWork={handleViewWork} />
          <WorkSection onSelectProject={setActiveProject} />
          <ResultsSection />
          <ServicesSection
            onSelectScope={handleSelectScope}
            onStartProject={handleStartProject}
          />
          <ProcessSection />
          <FaqSection />
          <ContactSection selectedScopeId={selectedScopeId} />
        </main>

        <Footer
          onNavigate={scrollTo}
          onBackToTop={() => scrollTo('#top')}
        />

        <ProjectModal
          project={activeProject}
          onClose={() => setActiveProject(null)}
          onStartSimilar={handleSelectScope}
        />
      </div>
    </MotionConfig>
  );
}

export default App;
