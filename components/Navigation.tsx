'use client'

import { useState } from 'react'

export function Navigation() {
  const [isDarkMode, setIsDarkMode] = useState(true)

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode)
    if (isDarkMode) {
      document.documentElement.classList.remove('dark')
    } else {
      document.documentElement.classList.add('dark')
    }
  }

  return (
    <nav className="fixed top-0 w-full z-50 bg-surface/80 backdrop-blur-xl flex justify-between items-center px-8 py-4">
      <div className="text-xl font-bold tracking-tighter text-primary-container font-headline">
        TRÀ TRIỆU MẪN
      </div>
      
      <div className="hidden md:flex items-center gap-8 font-headline tracking-tight text-sm uppercase">
        <a href="#" className="text-primary-container font-bold border-b-2 border-primary-container pb-1 hover:text-primary transition-colors">
          Home
        </a>
        <a href="#skills" className="text-on-surface/60 hover:text-on-surface transition-colors">
          Skills
        </a>
        <a href="#projects" className="text-on-surface/60 hover:text-on-surface transition-colors">
          Projects
        </a>
        <a href="#work" className="text-on-surface/60 hover:text-on-surface transition-colors">
          Work
        </a>
        <a href="#about" className="text-on-surface/60 hover:text-on-surface transition-colors">
          About
        </a>
        <a href="#contact" className="text-on-surface/60 hover:text-on-surface transition-colors">
          Contact
        </a>
      </div>
      
      <button
        onClick={toggleDarkMode}
        className="flex items-center gap-4 text-on-surface/60 hover:text-primary-container transition-colors"
        aria-label="Toggle dark mode"
      >
        <span className="material-symbols-outlined">
          {isDarkMode ? 'dark_mode' : 'light_mode'}
        </span>
      </button>
    </nav>
  )
}
