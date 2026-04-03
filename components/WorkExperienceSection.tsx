'use client'

import dynamic from 'next/dynamic'
import { motion } from 'framer-motion'

const WorkExperienceNetworkBackground = dynamic(
  () => import('@/components/three/work-experience-network-background').then((m) => m.WorkExperienceNetworkBackground),
  { ssr: false }
)

interface WorkEntry {
  id: string
  period: string
  position: string
  company: string
  description: string
  achievements: string[]
}

const workExperience: WorkEntry[] = [
  {
    id: 'pixerse',
    period: 'Jun 2025 - Present',
    position: 'DevOps & Backend Engineer',
    company: 'PIXERSE',
    description:
      'Driving the architecture and scaling of high-throughput infrastructure to support global-scale deployments.',
    achievements: [
      'K8s orchestration and automated cluster lifecycle management.',
      'Deep PostgreSQL optimization for multi-tenant data structures.',
      'GitLab CI/CD pipeline automation and deployment strategies.',
    ],
  },
  {
    id: 'megazone',
    period: 'Mar 2024 - Jun 2025',
    position: 'Senior Backend Engineer',
    company: 'MEGAZONE',
    description:
      'Led the design and implementation of distributed microservices architecture supporting 10M+ daily active users.',
    achievements: [
      'Implemented service mesh (Istio) for advanced traffic management.',
      'Built real-time analytics pipeline processing 2TB+ daily data.',
      'Mentored junior engineers on system design principles.',
    ],
  },
  {
    id: 'hyper',
    period: 'Jan 2022 - Mar 2024',
    position: 'Backend Engineer',
    company: 'HYPER LABS',
    description:
      'Developed core API infrastructure and data synchronization systems for blockchain applications.',
    achievements: [
      'Optimized database queries reducing API latency by 65%.',
      'Designed event-driven architecture using Apache Kafka.',
      'Implemented automated testing frameworks (PyTest, Go testing).',
    ],
  },
]

export function WorkExperienceSection() {
  const headerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.8, ease: 'easeOut' },
    },
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
      },
    },
  }

  const entryVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: 'easeOut' },
    },
  }

  const achievementVariants = {
    hidden: { opacity: 0, x: -10 },
    visible: {
      opacity: 1,
      x: 0,
      transition: { duration: 0.5, ease: 'easeOut' },
    },
  }

  return (
    <section
      className="py-32 px-8 lg:px-24 bg-[#0a0a0a] relative overflow-hidden"
      id="work"
    >
      <WorkExperienceNetworkBackground particleCount={120} connectionDistance={120} />
      <div className="max-w-7xl mx-auto relative">
        {/* Header */}
        <motion.div
          className="mb-24"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: false, amount: 0.2 }}
          variants={headerVariants}
        >
          <h3 className="font-headline text-sm text-primary-container tracking-[0.3em] uppercase mb-4">
            CAREER PATH
          </h3>
          <h2 className="font-headline text-5xl md:text-6xl font-bold tracking-tight">
            WORK EXPERIENCE
          </h2>
        </motion.div>

        {/* Timeline */}
        <motion.div
          className="relative"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: false, amount: 0.2 }}
          variants={containerVariants}
        >
          {/* Central Timeline Rail */}
          <div className="timeline-rail-center hidden md:block"></div>

          {/* Work Entries */}
          {workExperience.map((entry, index) => (
            <motion.div
              key={entry.id}
              className="flex flex-col md:flex-row gap-8 md:gap-0 mb-32 relative group"
              variants={entryVariants}
            >
              {/* Timeline Dot */}
              <div className="timeline-dot hidden md:block"></div>

              {/* Period (Left Side) */}
              <div className="w-full md:w-[30%] md:pr-16 md:text-right sticky top-32 h-fit">
                <span className="text-gradient-cyan-purple font-headline text-2xl md:text-3xl font-bold">
                  {entry.period}
                </span>
              </div>

              {/* Details (Right Side) */}
              <div className="w-full md:w-[70%] md:pl-16">
                <div className="tilt-card glass-panel p-8 rounded-xl border border-white/5 hover:border-primary-container/30 transition-all">
                  {/* Position & Company */}
                  <h4 className="font-headline text-3xl font-bold text-on-surface mb-4">
                    {entry.position} @ {entry.company}
                  </h4>

                  {/* Description */}
                  <p className="text-on-surface-variant text-lg mb-6 leading-relaxed">
                    {entry.description}
                  </p>

                  {/* Achievements */}
                  <motion.ul
                    className="space-y-3 mb-8 text-on-surface-variant"
                    variants={containerVariants}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: false, amount: 0.2 }}
                  >
                    {entry.achievements.map((achievement, idx) => (
                      <motion.li key={idx} className="flex items-start gap-3" variants={achievementVariants}>
                        <span className="text-primary-container mt-1 text-xl">▹</span>
                        <span>{achievement}</span>
                      </motion.li>
                    ))}
                  </motion.ul>

                  {/* Learn More Link */}
                  <a
                    href="#"
                    className="inline-flex items-center gap-2 text-primary-container text-sm font-headline font-bold tracking-widest uppercase hover:gap-4 transition-all"
                  >
                    READ CASE STUDY{' '}
                    <span className="material-symbols-outlined text-sm">
                      arrow_forward
                    </span>
                  </a>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}
