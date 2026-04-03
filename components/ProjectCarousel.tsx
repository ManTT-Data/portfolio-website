'use client'

import dynamic from 'next/dynamic'
import { useState, useCallback } from 'react'
import Image from 'next/image'
import { motion, AnimatePresence } from 'framer-motion'

const ProjectsNetworkBackground = dynamic(
  () => import('@/components/three/projects-network-background').then((m) => m.ProjectsNetworkBackground),
  { ssr: false }
)

interface ProjectData {
  id: string
  name: string
  description: string
  techStack: string[]
  image: string
}

const projectsData: ProjectData[] = [
  {
    id: 'pulse-engine',
    name: 'PULSE-ENGINE V2',
    description:
      'Distributed real-time data ingestion system processing 500k+ events/sec. Built with Go for low-latency throughput and gRPC for internal service communication.',
    techStack: ['Go', 'gRPC', 'Distributed Systems'],
    image: '/images/pulse-engine.jpg',
  },
  {
    id: 'quantum-archive',
    name: 'QUANTUM ARCHIVE',
    description:
      'Automated data lake orchestration layer using Python and Apache Airflow. Handles PB-scale ETL processes with automated quality gating.',
    techStack: ['Python', 'FastAPI', 'Apache Airflow'],
    image: '/images/quantum-archive.jpg',
  },
  {
    id: 'streaming-platform',
    name: 'STREAMING PLATFORM BACKEND',
    description:
      'PB-scale video content ingestion and real-time processing for global users. Multi-region deployment with adaptive bitrate optimization.',
    techStack: ['Python', 'Kafka', 'Spark'],
    image: '/images/streaming-platform.jpg',
  },
  {
    id: 'ecommerce-microservices',
    name: 'E-COMMERCE MICROSERVICES ARCHITECTURE',
    description:
      'Orchestrating 20+ microservices for a high-traffic e-commerce platform. Handles 100k+ concurrent users with sub-100ms latency.',
    techStack: ['Go', 'Docker', 'Kubernetes'],
    image: '/images/ecommerce-microservices.jpg',
  },
  {
    id: 'Pixity Chatbot',
    name: 'PIXITY CHATBOT',
    description:
      'A smart AI assistant (real-time chatbox) that uses deep local knowledge to authentically connect brands with digital-native audiences.',
    techStack: ['Python', 'ReactJS', 'OpenAI API', 'LangChain'],
    image: '/images/pixity.png',
  },
]

export function ProjectCarousel() {
  const [activeIndex, setActiveIndex] = useState(0)
  const [slideDirection, setSlideDirection] = useState<'left' | 'right'>('right')

  const getPreviousIndex = () => (activeIndex - 1 + projectsData.length) % projectsData.length
  const getNextIndex = () => (activeIndex + 1) % projectsData.length

  const activeProject = projectsData[activeIndex]
  const nextProject = projectsData[getNextIndex()]

  const handlePrevious = useCallback(() => {
    setSlideDirection('left')
    setActiveIndex(getPreviousIndex())
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIndex])

  const handleNext = useCallback(() => {
    setSlideDirection('right')
    setActiveIndex(getNextIndex())
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIndex])

  const headerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.8, ease: 'easeOut' },
    },
  }

  const carouselVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.8, ease: 'easeOut', delay: 0.2 },
    },
  }

  // Slide animation variants for the entire project content
  const slideVariants = {
    enter: (direction: 'left' | 'right') => ({
      x: direction === 'right' ? 400 : -400,
      opacity: 0,
      scale: 0.92,
    }),
    center: {
      x: 0,
      opacity: 1,
      scale: 1,
      transition: {
        x: { type: 'spring', stiffness: 200, damping: 28, mass: 0.8 },
        opacity: { duration: 0.4, ease: 'easeOut' },
        scale: { duration: 0.5, ease: [0.25, 0.1, 0.25, 1] },
      },
    },
    exit: (direction: 'left' | 'right') => ({
      x: direction === 'right' ? -400 : 400,
      opacity: 0,
      scale: 0.92,
      transition: {
        x: { type: 'spring', stiffness: 200, damping: 28, mass: 0.8 },
        opacity: { duration: 0.3 },
        scale: { duration: 0.3 },
      },
    }),
  }

  // Slide variants for the details panel
  const detailsSlideVariants = {
    enter: (direction: 'left' | 'right') => ({
      x: direction === 'right' ? 200 : -200,
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
      transition: {
        x: { type: 'spring', stiffness: 180, damping: 25, mass: 0.7 },
        opacity: { duration: 0.5, delay: 0.1 },
      },
    },
    exit: (direction: 'left' | 'right') => ({
      x: direction === 'right' ? -200 : 200,
      opacity: 0,
      transition: {
        x: { type: 'spring', stiffness: 200, damping: 28 },
        opacity: { duration: 0.25 },
      },
    }),
  }

  return (
    <section className="py-16 px-8 lg:px-24 relative overflow-hidden" id="projects">
      <ProjectsNetworkBackground activeProjectIndex={activeIndex} />
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          className="mb-10"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: false, amount: 0.2 }}
          variants={headerVariants}
        >
          <h3 className="font-headline text-sm text-secondary tracking-[0.3em] uppercase mb-4">
            Engineering Portfolio
          </h3>
          <h2 className="font-headline text-4xl md:text-5xl font-bold tracking-tight">
            ARCHITECTURAL BUILDS
          </h2>
        </motion.div>

        {/* Carousel Container */}
        <motion.div
          className="mb-8"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: false, amount: 0.2 }}
          variants={carouselVariants}
        >
          <div className="relative h-72 flex items-center justify-center mb-6 perspective">
            <div className="absolute inset-0 flex items-center justify-between px-8 pointer-events-none md:pointer-events-auto">
              {/* Previous Button */}
              <motion.div
                className="flex flex-col items-center gap-3 pointer-events-auto cursor-pointer select-none"
                whileHover={{ scale: 1.05, x: -4 }}
                whileTap={{ scale: 0.9 }}
                onClick={handlePrevious}
              >
                <motion.div
                  className="w-10 h-10 rounded-full border-2 border-on-surface-variant/40 hover:border-primary-container flex items-center justify-center transition-colors"
                  whileHover={{ borderColor: 'var(--primary-container)' }}
                >
                  <span className="material-symbols-outlined text-lg text-on-surface-variant group-hover:text-primary-container">
                    chevron_left
                  </span>
                </motion.div>
                <span className="font-headline text-xs text-on-surface-variant hover:text-primary-container uppercase tracking-widest transition-colors">
                  PREV
                </span>
              </motion.div>

              {/* Planets Container */}
              <div className="flex items-center justify-center gap-8 flex-1 h-full overflow-hidden">
                <AnimatePresence mode="popLayout" custom={slideDirection}>
                  {/* Previous Planet (decorative) */}
                  <motion.div
                    key={`prev-${getPreviousIndex()}`}
                    className="flex flex-col items-center"
                    initial={{ opacity: 0, scale: 0.4, x: slideDirection === 'right' ? -80 : 80 }}
                    animate={{ opacity: 0.4, scale: 0.6, x: -120 }}
                    exit={{ opacity: 0, scale: 0.3, x: slideDirection === 'right' ? -200 : 200 }}
                    transition={{ type: 'spring', stiffness: 250, damping: 28 }}
                  >
                    <div className="relative">
                      <div className="absolute inset-0 bg-gradient-to-br from-secondary/20 to-primary-container/10 rounded-full blur-2xl w-16 h-16"></div>
                      <div className="relative w-16 h-16 rounded-full bg-gradient-to-br from-secondary/40 to-secondary/20 border border-secondary/30 shadow-lg">
                        <div className="absolute inset-2 bg-gradient-to-tr from-secondary/60 to-secondary/20 rounded-full"></div>
                        <div className="absolute top-4 left-3 w-2 h-2 bg-primary-container/40 rounded-full blur"></div>
                      </div>
                    </div>
                  </motion.div>

                  {/* Active Planet */}
                  <motion.div
                    className="flex flex-col items-center"
                    key={`active-${activeProject.id}`}
                    custom={slideDirection}
                    variants={slideVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                  >
                    <div className="relative">
                      <motion.div
                        className="absolute inset-0 rounded-full border-2 border-primary-container/20"
                        animate={{ rotate: 360 }}
                        transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
                        style={{ width: 'calc(100% + 24px)', height: 'calc(100% + 24px)', left: '-12px', top: '-12px' }}
                      ></motion.div>

                      <div className="absolute inset-0 bg-gradient-to-br from-primary-container/40 to-tertiary/20 rounded-full blur-3xl w-40 h-40"></div>

                      <div className="relative w-40 h-40 rounded-full overflow-hidden shadow-2xl border-2 border-primary-container/50">
                        {/* Project Image Background */}
                        <Image
                          src={activeProject.image}
                          alt={activeProject.name}
                          fill
                          className="object-cover opacity-80 transition-opacity duration-700"
                          priority
                        />

                        {/* Gradient Overlay */}
                        <div className="absolute inset-0 bg-gradient-to-br from-primary-container/60 via-transparent to-primary/40"></div>
                        <div className="absolute inset-0 bg-gradient-to-tr from-primary/40 to-primary-container/20 rounded-full blur-lg opacity-40"></div>

                        {/* Data Symbols */}
                        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 160 160">
                          <g opacity="0.3" fill="none" stroke="currentColor" className="text-primary-container">
                            <path d="M80 20 L100 50 L85 60 Z" strokeWidth="0.5" />
                            <path d="M120 60 L140 80 L125 90 Z" strokeWidth="0.5" />
                            <path d="M50 100 L70 130 L55 135 Z" strokeWidth="0.5" />
                            <path d="M130 110 L145 140 L135 145 Z" strokeWidth="0.5" />
                            <path d="M30 70 L45 90 L35 100 Z" strokeWidth="0.5" />
                          </g>
                        </svg>

                        <div className="absolute top-8 left-8 text-primary-container/50 font-mono text-xs opacity-60">
                          {'{ }'}
                        </div>
                        <div className="absolute bottom-8 right-8 text-primary-container/50 font-mono text-xs opacity-60">
                          {'[ ]'}
                        </div>
                        <div className="absolute top-1/2 right-6 text-primary-container/50 font-mono text-xs opacity-60">
                          ◊
                        </div>

                        <div className="absolute top-6 left-8 w-16 h-16 bg-white/20 rounded-full blur-xl"></div>
                      </div>

                      <motion.h3
                        className="absolute -bottom-10 left-1/2 -translate-x-1/2 font-headline text-base md:text-lg font-bold text-center whitespace-nowrap z-20"
                        key={`title-${activeProject.id}`}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2, duration: 0.4 }}
                      >
                        {activeProject.name}
                      </motion.h3>
                    </div>
                  </motion.div>

                  {/* Next Planet */}
                  <motion.div
                    key={`next-${getNextIndex()}`}
                    className="flex flex-col items-center"
                    initial={{ opacity: 0, scale: 0.5, x: slideDirection === 'right' ? 80 : -80 }}
                    animate={{ opacity: 0.6, scale: 0.8, x: 120 }}
                    exit={{ opacity: 0, scale: 0.4, x: slideDirection === 'right' ? 200 : -200 }}
                    transition={{ type: 'spring', stiffness: 250, damping: 28 }}
                  >
                    <div className="relative">
                      <div className="absolute inset-0 bg-gradient-to-br from-tertiary/20 to-primary-container/10 rounded-full blur-2xl w-24 h-24"></div>
                      <div className="relative w-24 h-24 rounded-full overflow-hidden border border-tertiary/40 shadow-lg">
                        <Image
                          src={nextProject.image}
                          alt={nextProject.name}
                          fill
                          className="object-cover opacity-70"
                        />
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-tertiary/30 to-transparent opacity-70"></div>
                        <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-tertiary/50 to-primary-container/30"></div>
                        <div className="absolute top-2 left-2 w-1.5 h-1.5 bg-tertiary/60 rounded-full blur"></div>
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Next Button */}
              <motion.div
                className="flex flex-col items-center gap-3 pointer-events-auto cursor-pointer select-none"
                whileHover={{ scale: 1.05, x: 4 }}
                whileTap={{ scale: 0.9 }}
                onClick={handleNext}
              >
                <motion.div
                  className="w-10 h-10 rounded-full border-2 border-on-surface-variant/40 hover:border-primary-container flex items-center justify-center transition-colors"
                >
                  <span className="material-symbols-outlined text-lg text-on-surface-variant">
                    chevron_right
                  </span>
                </motion.div>
                <span className="font-headline text-xs text-on-surface-variant hover:text-primary-container uppercase tracking-widest transition-colors">
                  NEXT
                </span>
              </motion.div>
            </div>
          </div>

          {/* Project Details Section with slide effect */}
          <AnimatePresence mode="wait" custom={slideDirection}>
            <motion.div
              key={activeProject.id}
              custom={slideDirection}
              variants={detailsSlideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="bg-surface-container-low p-6 md:p-8 rounded-lg border border-outline-variant/20"
            >
              <p className="text-on-surface-variant text-base md:text-lg leading-relaxed mb-6">
                {activeProject.description}
              </p>

              <div className="mb-6">
                <h4 className="font-headline text-xs md:text-sm text-primary-container uppercase tracking-widest mb-3">
                  TECHNOLOGY STACK
                </h4>
                <div className="flex flex-wrap gap-3">
                  {activeProject.techStack.map((tech, techIdx) => (
                    <motion.span
                      key={tech}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.4, delay: 0.15 + techIdx * 0.08 }}
                      className="px-4 py-2 bg-surface-container-highest border border-primary-container/20 text-primary-container font-mono text-xs uppercase tracking-widest rounded"
                    >
                      {tech}
                    </motion.span>
                  ))}
                </div>
              </div>

              <motion.a
                href="#"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, delay: 0.3 }}
                className="inline-flex items-center gap-2 text-primary-container text-sm font-headline font-bold tracking-widest uppercase hover:gap-4 transition-all"
              >
                VIEW FULL PROJECT{' '}
                <span className="material-symbols-outlined text-sm">
                  arrow_forward
                </span>
              </motion.a>
            </motion.div>
          </AnimatePresence>

          {/* Slide Indicators */}
          <div className="flex justify-center mt-6 gap-2">
            {projectsData.map((project, idx) => (
              <motion.button
                key={project.id}
                onClick={() => {
                  setSlideDirection(idx > activeIndex ? 'right' : 'left')
                  setActiveIndex(idx)
                }}
                className="relative w-2 h-2 rounded-full cursor-pointer"
                animate={{
                  scale: idx === activeIndex ? 1.5 : 1,
                  backgroundColor: idx === activeIndex ? 'var(--primary-container)' : 'var(--outline-variant)',
                }}
                whileHover={{ scale: 1.3 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              />
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  )
}
