import { Metadata } from 'next';
import { Hero } from '@/components/Hero/Hero';
import { Contato } from '@/components/Contato/Contato';
import { Experience } from '@/components/Experience/Experience';
import  Sabores  from '@/components/Sabores/Sabores';
import { Banner } from '@/components/Banner/Banner';
import { CTA } from '@/components/CTA/CTA';
import { OurTeam } from '@/components/Team/OurTeam';
import styles from './page.module.css';


export const metadata: Metadata = {
  title: 'Aruna - Cozinha Tropical Brasileira',
  description: 'O melhor restaurante tropical',
}

export default function Home() {
  return (
    <div className={styles.page}>
      <Hero />
      <Experience />
      <Sabores />
      <Banner />
      <Contato />
      <CTA />
      <OurTeam />
      
    </div>
  )

}