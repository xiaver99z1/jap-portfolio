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

export const dynamic = 'force-dynamic';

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
