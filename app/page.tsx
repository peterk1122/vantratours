import { Metadata } from 'next';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import HeroSection from '@/components/sections/HeroSection';
import CategoriesSection from '@/components/sections/CategoriesSection';
import WhyBookSection from '@/components/sections/WhyBookSection';
import HomeSections from '@/components/sections/HomeSections';

export const metadata: Metadata = {
  title: "Vantra Travel & Tourism | Find Experiences You'll Love",
  description: 'Discover and book tours, attractions and activities with Vantra Travel & Tourism.',
};

export default function Home() {
  return (
    <main className="max-w-[1920px]">
      <Header />
      <HeroSection />
      <CategoriesSection />
      <HomeSections />
      <WhyBookSection />
      <Footer />
    </main>
  );
}
