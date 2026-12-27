import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import Expertise from '@/components/Expertise';
import Experience from '@/components/Experience';
import Projects from '@/components/Projects';
import Contact from '@/components/Contact';
import Footer from '@/components/Footer';
import { setRequestLocale } from 'next-intl/server';
import { getProfileSettings, getPublishedProjects } from '@/lib/portfolio-data';

export const revalidate = 300;

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  const [{ projects }, { profile }] = await Promise.all([
    getPublishedProjects(),
    getProfileSettings(),
  ]);

  return (
    <>
      <Navbar />
      <main className="flex flex-col w-full selection:bg-primary selection:text-white">
        <Hero profile={profile} locale={locale} />
        <Expertise />
        <Experience />
        <Projects projects={projects} locale={locale} />
        <Contact profile={profile} />
      </main>
      <Footer profile={profile} />
    </>
  );
}
