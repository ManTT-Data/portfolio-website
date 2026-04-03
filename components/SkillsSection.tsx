'use client'

import dynamic from 'next/dynamic'
import { motion } from 'framer-motion'

const SkillCube = dynamic(
  () => import('@/components/three/skill-cube').then((m) => m.SkillCube),
  { ssr: false }
)

interface SkillCard {
  title: string
  subtitle: string
  icon: string
  color: string
  hexColor: string
  logo: string
  logoScale?: number
}

const skills: SkillCard[] = [
  {
    title: 'Python',
    subtitle: 'AsyncIO / FastAPI',
    icon: 'code',
    color: 'primary-container',
    hexColor: '#00D4FF',
    logo: '/logos/python.svg',
  },
  {
    title: 'Go',
    subtitle: 'Concurrency / gRPC',
    icon: 'terminal',
    color: 'secondary',
    hexColor: '#06B6D4',
    logo: '/logos/go.svg',
  },
  {
    title: 'NestJS',
    subtitle: 'Modular / TypeScript',
    icon: 'layers',
    color: 'tertiary',
    hexColor: '#8B5CF6',
    logo: '/logos/nestjs.svg',
    logoScale: 3.0,
  },
  {
    title: 'Docker',
    subtitle: 'K8s / Orchestration',
    icon: 'box',
    color: 'primary-container',
    hexColor: '#00D4FF',
    logo: '/logos/docker.svg',
  },
  {
    title: 'PostgreSQL',
    subtitle: 'Scaling / Query Opt.',
    icon: 'database',
    color: 'secondary',
    hexColor: '#F97316',
    logo: '/logos/postgresql.svg',
  },
]

export function SkillsSection() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
      },
    },
  }

  const headerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.8, ease: 'easeOut' },
    },
  }

  const cardVariants = {
    hidden: { opacity: 0, y: 30, scale: 0.95 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { duration: 0.6, ease: 'easeOut' },
    },
  }

  return (
    <section className="py-24 px-8 lg:px-24 bg-surface-container-low relative" id="skills">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          className="flex flex-col md:flex-row justify-between items-end mb-16"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: false, amount: 0.2 }}
          variants={headerVariants}
        >
          <div>
            <h3 className="font-headline text-sm text-primary-container tracking-[0.3em] uppercase mb-4">
              Tech Stack
            </h3>
            <h2 className="font-headline text-4xl md:text-5xl font-bold tracking-tight">
              CORE COMPETENCIES
            </h2>
          </div>
          <div className="hidden md:block text-right">
            <p className="text-on-surface-variant font-mono text-sm max-w-xs uppercase">
              Precision engineering across the entire infrastructure lifecycle.
            </p>
          </div>
        </motion.div>

        {/* Skills Grid */}
        <motion.div
          className="grid grid-cols-2 md:grid-cols-5 gap-6"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: false, amount: 0.2 }}
          variants={containerVariants}
        >
          {skills.map((skill) => (
            <motion.div
              key={skill.title}
              className="group relative overflow-hidden bg-surface border border-outline-variant/10 hover:border-outline-variant/30 transition-all duration-500 flex flex-col items-center p-6"
              variants={cardVariants}
              whileHover={{ y: -4, transition: { duration: 0.3 } }}
            >
              {/* Background glow on hover */}
              <div
                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"
                style={{
                  background: `radial-gradient(circle at center, ${skill.hexColor}08 0%, transparent 70%)`,
                }}
              />

              {/* 3D Rotating Cube */}
              <div className="relative z-10 mb-4">
                <SkillCube color={skill.hexColor} logo={skill.logo} logoScale={skill.logoScale} size={140} />
              </div>

              {/* Title */}
              <h4 className="font-headline font-bold text-xl mb-2 relative z-10 text-center">
                {skill.title}
              </h4>

              {/* Subtitle */}
              <p className="text-on-surface-variant text-xs font-mono uppercase tracking-widest relative z-10 text-center">
                {skill.subtitle}
              </p>

              {/* Bottom accent line */}
              <div
                className="absolute bottom-0 left-0 right-0 h-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                style={{
                  background: `linear-gradient(90deg, transparent, ${skill.hexColor}, transparent)`,
                }}
              />
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}
