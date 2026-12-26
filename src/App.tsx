import { useCallback, useEffect, useState } from 'react';
import type { CategoryId } from './data/books';
import { initSmoothScroll, scrollToTarget, ScrollTrigger } from './lib/scroll';
import IntroLoader from './components/IntroLoader';
import WelcomeQuote from './components/WelcomeQuote';
import Header from './components/Header';
import Hero from './components/Hero';
import SearchSection from './components/SearchSection';
import PageReader from './components/PageReader';
import { initBackButton } from './lib/back';
import Timeline from './components/Timeline';
import Style from './components/Style';
import Bookshelf from './components/Bookshelf';
import Library from './components/Library';
import StartPaths from './components/StartPaths';
import DailyQuote from './components/DailyQuote';
import KnowledgeTree from './components/KnowledgeTree';
import Fields from './components/Fields';
import Publishers from './components/Publishers';
import { Footer, Sources } from './components/SourcesFooter';
import Divider from './components/Divider';

export default function App() {
  const [filter, setFilter] = useState<CategoryId | 'all'>('all');

  useEffect(() => {
    const stop = initSmoothScroll();
    // refresh pin positions once fonts have swapped in
    const refresh = () => document.fonts?.ready.then(() => ScrollTrigger.refresh());
    refresh();
    // the font stylesheet loads without blocking: measure again once it has arrived
    const link = document.getElementById('gfonts');
    link?.addEventListener('load', refresh, { once: true });
    return stop;
  }, []);

  useEffect(() => initBackButton(), []);

  const pick = useCallback((id: CategoryId) => {
    setFilter(id);
    requestAnimationFrame(() => scrollToTarget('#library'));
  }, []);

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[90] focus:rounded focus:bg-gold focus:px-4 focus:py-2 focus:text-ink">
        تخطَّ إلى المحتوى
      </a>
      <IntroLoader />
      <WelcomeQuote />
      <Header />
      <main id="main">
        <Hero />
        <SearchSection />
        <DailyQuote />
        <Divider />
        <Style />
        <Divider />
        <Timeline />
        <Divider />
        <Bookshelf />
        <StartPaths />
        <Library filter={filter} setFilter={setFilter} />
        <Divider />
        <KnowledgeTree />
        <Divider />
        <Fields onPick={pick} />
        <Divider />
        <Publishers />
        <Divider />
        <Sources />
      </main>
      <Footer />
      <PageReader />
    </>
  );
}
