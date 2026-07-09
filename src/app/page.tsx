import { Container } from '@mui/material';
import Hero from '@/components/Hero';
import Experience from '@/components/Experience';
import Skills from '@/components/Skills';
import Education from '@/components/Education';
import Contact from '@/components/Contact';

export default function Home() {
  return (
    <Container maxWidth="md">
      <Hero />
      <Experience />
      <Skills />
      <Education />
      <Contact />
    </Container>
  );
}
