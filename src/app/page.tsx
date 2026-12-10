import type { Metadata } from 'next';
import { Container } from '@mui/material';
import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import Services from '@/components/Services';
import Experience from '@/components/Experience';
import Skills from '@/components/Skills';
import Education from '@/components/Education';
import Contact from '@/components/Contact';
import PageViewTracker from '@/components/PageViewTracker';
import { getPortfolioData } from '@/lib/portfolio';

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const { profile } = await getPortfolioData();
  const title = `${profile.name} — ${profile.title}`;
  const ogImage = profile.avatarUrl?.trim() || '/profile.jpg';

  return {
    title,
    description: profile.summary,
    openGraph: {
      title,
      description: profile.summary,
      images: [{ url: ogImage, alt: profile.name }],
    },
  };
}

export default async function Home() {
  const data = await getPortfolioData();

  return (
    <>
      <PageViewTracker />
      <Navbar />
      <Container maxWidth="md">
        <Hero profile={data.profile} />
        <Services services={data.services} />
        <Experience experience={data.experience} />
        <Skills skillsTable={data.skillsTable} />
        <Education education={data.education} />
        <Contact profile={data.profile} contact={data.contact} />
      </Container>
    </>
  );
}
