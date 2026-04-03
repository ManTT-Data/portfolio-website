'use client'

import dynamic from 'next/dynamic'
import Image from 'next/image'
import { motion } from 'framer-motion'

const HeroNetworkBackground = dynamic(
  () => import('@/components/three/hero-network-background').then((m) => m.HeroNetworkBackground),
  { ssr: false }
)

export function HeroSection() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.8, ease: 'easeOut' },
    },
  }

  return (
    <section className="min-h-screen flex flex-col md:flex-row items-center px-8 lg:px-24 py-12 relative pt-24">
      <HeroNetworkBackground particleCount={300} connectionDistance={150} />
      <motion.div
        className="w-full md:w-1/2 z-10"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: false, amount: 0.2 }}
        variants={containerVariants}
      >
        {/* Status Badge */}
        <motion.div
          className="inline-block px-3 py-1 mb-6 rounded-sm bg-surface-container-high border-l-2 border-primary-container"
          variants={itemVariants}
        >
          <span className="text-primary-container font-mono text-xs tracking-widest uppercase">
            Operational Status: Optimized
          </span>
        </motion.div>

        {/* Main Headline */}
        <motion.h1
          className="font-headline text-5xl md:text-7xl font-bold tracking-tight mb-4 text-on-surface leading-none"
          variants={itemVariants}
        >
          TRÀ TRIỆU MẪN
        </motion.h1>

        {/* Subheading */}
        <motion.h2
          className="font-headline text-lg md:text-xl text-primary-container font-medium tracking-widest mb-8 flex items-center gap-3"
          variants={itemVariants}
        >
          BACKEND & SYSTEM ENGINEER{' '}
          <span className="text-outline-variant opacity-30">|</span> PYTHON • GO • NESTJS
        </motion.h2>

        {/* Description */}
        <motion.p
          className="text-on-surface-variant max-w-lg mb-10 text-lg leading-relaxed"
          variants={itemVariants}
        >
          Architecting resilient, high-throughput backend ecosystems. Focused on distributed systems, API orchestration, and high-fidelity data modeling for modern infrastructure.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div className="flex gap-4" variants={itemVariants}>
          <button className="btn-primary">
            EXPLORE PROJECTS
          </button>
          <button className="btn-secondary">
            GET IN TOUCH
          </button>
        </motion.div>
      </motion.div>

      {/* Right Side - 3D Visual + Terminal */}
      <motion.div
        className="w-full md:w-1/2 h-[500px] md:h-[700px] relative mt-12 md:mt-0"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, amount: 0.2 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
      >
        <div className="absolute inset-0 flex items-center justify-center">
          {/* Gradient Glow Background */}
          <div className="absolute w-full h-full max-w-md bg-gradient-to-tr from-primary-container/10 via-secondary/10 to-tertiary/10 rounded-full blur-[100px] opacity-30"></div>

          {/* 3D Node Network Image */}
          <Image
            src="/images/main_pic.png"
            alt="3D abstract node network"
            width={600}
            height={600}
            priority
            className="relative z-10 w-full h-auto object-contain drop-shadow-2xl"
          />

          {/* Terminal Panel */}
          <motion.div
            className="absolute top-10 right-0 glass-panel p-4 rounded-lg border border-white/5 shadow-2xl z-20 hidden md:block"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.2 }}
            transition={{ duration: 0.8, delay: 0.3, ease: 'easeOut' }}
          >
            <div className="flex gap-1.5 mb-3">
              <div className="w-2 h-2 rounded-full bg-error"></div>
              <div className="w-2 h-2 rounded-full bg-tertiary"></div>
              <div className="w-2 h-2 rounded-full bg-primary-container"></div>
            </div>
            <div className="font-mono text-[10px] text-primary-container space-y-1">
              <p>&gt; DEPLOYING MICROSERVICE_ALPHA...</p>
              <p className="text-on-surface/40">&gt; STATUS: HEALTHY [2ms latency]</p>
              <p>&gt; SHARDING DATABASE_CLUSTER_01</p>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </section>
  )
}
