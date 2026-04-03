'use client'

import dynamic from 'next/dynamic'
import { motion } from 'framer-motion'

const FooterNetworkBackground = dynamic(
  () => import('@/components/three/footer-network-background').then((m) => m.FooterNetworkBackground),
  { ssr: false }
)

export function Footer() {
  const currentYear = new Date().getFullYear()

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  }

  const columnVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: 'easeOut' },
    },
  }

  const linkVariants = {
    hidden: { opacity: 0, x: -10 },
    visible: {
      opacity: 1,
      x: 0,
      transition: { duration: 0.5, ease: 'easeOut' },
    },
  }

  return (
    <footer className="bg-surface-container-lowest border-t border-outline-variant/10 py-16 px-8 lg:px-24 relative overflow-hidden">
      <FooterNetworkBackground particleCount={50} />
      <div className="max-w-7xl mx-auto relative z-10">
        <motion.div
          className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: false, amount: 0.2 }}
          variants={containerVariants}
        >
          {/* Brand */}
          <motion.div variants={columnVariants}>
            <h3 className="font-headline text-lg font-bold text-primary-container mb-4">
              TRÀ TRIỆU MẪN
            </h3>
            <p className="text-on-surface-variant text-sm leading-relaxed">
              Backend & System Engineer. Building resilient, scalable infrastructure.
            </p>
          </motion.div>

          {/* Quick Links */}
          <motion.div variants={columnVariants}>
            <h4 className="font-headline text-sm font-bold text-on-surface mb-4 uppercase tracking-widest">
              Navigation
            </h4>
            <motion.ul
              className="space-y-2 text-sm text-on-surface-variant"
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: false, amount: 0.2 }}
            >
              <motion.li variants={linkVariants}>
                <a href="#" className="hover:text-primary-container transition-colors">
                  Home
                </a>
              </motion.li>
              <motion.li variants={linkVariants}>
                <a href="#skills" className="hover:text-primary-container transition-colors">
                  Skills
                </a>
              </motion.li>
              <motion.li variants={linkVariants}>
                <a href="#projects" className="hover:text-primary-container transition-colors">
                  Projects
                </a>
              </motion.li>
              <motion.li variants={linkVariants}>
                <a href="#work" className="hover:text-primary-container transition-colors">
                  Experience
                </a>
              </motion.li>
            </motion.ul>
          </motion.div>

          {/* Social */}
          <motion.div variants={columnVariants}>
            <h4 className="font-headline text-sm font-bold text-on-surface mb-4 uppercase tracking-widest">
              Social
            </h4>
            <motion.ul
              className="space-y-2 text-sm text-on-surface-variant"
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: false, amount: 0.2 }}
            >
              <motion.li variants={linkVariants}>
                <a
                  href="https://github.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-primary-container transition-colors"
                >
                  GitHub
                </a>
              </motion.li>
              <motion.li variants={linkVariants}>
                <a
                  href="https://linkedin.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-primary-container transition-colors"
                >
                  LinkedIn
                </a>
              </motion.li>
              <motion.li variants={linkVariants}>
                <a
                  href="https://twitter.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-primary-container transition-colors"
                >
                  Twitter
                </a>
              </motion.li>
              <motion.li variants={linkVariants}>
                <a
                  href="mailto:hello@example.com"
                  className="hover:text-primary-container transition-colors"
                >
                  Email
                </a>
              </motion.li>
            </motion.ul>
          </motion.div>

          {/* Contact */}
          <motion.div variants={columnVariants}>
            <h4 className="font-headline text-sm font-bold text-on-surface mb-4 uppercase tracking-widest">
              Contact
            </h4>
            <p className="text-on-surface-variant text-sm mb-4">
              Open to new opportunities and collaborations.
            </p>
            <a
              href="mailto:hello@example.com"
              className="btn-primary text-xs"
            >
              Get in Touch
            </a>
          </motion.div>
        </motion.div>

        {/* Divider */}
        <div className="border-t border-outline-variant/10 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center text-sm text-on-surface-variant">
            <p>
              © {currentYear} TRÀ TRIỆU MẪN. All rights reserved.
            </p>
            <p className="font-mono text-xs mt-4 md:mt-0">
              Built with React & Tailwind CSS
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}
