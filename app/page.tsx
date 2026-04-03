import { Navigation } from '@/components/Navigation'
import { HeroSection } from '@/components/HeroSection'
import { SkillsSection } from '@/components/SkillsSection'
import { ProjectsSection } from '@/components/ProjectsSection'
import { WorkExperienceSection } from '@/components/WorkExperienceSection'
import { Footer } from '@/components/Footer'

export default function Home() {
  return (
    <main className="relative overflow-hidden">
      <Navigation />
      <HeroSection />
      <SkillsSection />
      <ProjectsSection />
      <WorkExperienceSection />
      <Footer />
    </main>
  )
}
