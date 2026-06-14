import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, Terminal } from 'lucide-react';

const navLinks = [
  { name: '_about', href: '#about' },
  { name: '_skills', href: '#skills' },
  { name: '_log', href: '#experience' },
  { name: '_projects', href: '#projects' },
  { name: '_contact', href: '#contact' },
];

const Navbar: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav 
      className={`fixed w-full z-50 transition-all duration-300 border-b ${
        scrolled 
          ? 'bg-background/95 backdrop-blur-md border-slate-800 py-3' 
          : 'bg-transparent border-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center">
          
          {/* Logo / Identity */}
          <div className="flex items-center space-x-3 group cursor-pointer">
            <div className="bg-slate-800 p-2 rounded border border-slate-700 group-hover:border-accent-DEFAULT transition-colors">
              <Terminal size={20} className="text-accent-DEFAULT" />
            </div>
            <div className="flex flex-col">
              <span className="font-mono font-bold text-lg text-slate-100 tracking-tight leading-none">
                arshad<span className="text-accent-DEFAULT">.java</span>
              </span>
              <span className="text-[10px] text-slate-500 font-mono uppercase tracking-widest mt-1">Backend Engineer</span>
            </div>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center space-x-8">
            <div className="flex space-x-6">
                {navLinks.map((link) => (
                <a
                    key={link.name}
                    href={link.href}
                    className="font-mono text-sm text-slate-400 hover:text-accent-DEFAULT transition-colors relative group"
                >
                    <span className="text-accent-DEFAULT opacity-0 group-hover:opacity-100 transition-opacity absolute -left-3">&gt;</span>
                    {link.name}
                </a>
                ))}
                <Link
                  to="/prep"
                  className="font-mono text-sm text-emerald-400 hover:text-emerald-300 transition-colors relative group"
                >
                  <span className="text-emerald-300 opacity-0 group-hover:opacity-100 transition-opacity absolute -left-3">&gt;</span>
                  _prep ☕
                </Link>
                <Link
                  to="/"
                  className="font-mono text-sm text-cyan-400 hover:text-cyan-300 transition-colors relative group"
                >
                  <span className="text-cyan-300 opacity-0 group-hover:opacity-100 transition-opacity absolute -left-3">&gt;</span>
                  _hub 🏠
                </Link>
                <Link
                  to="/game"
                  className="font-mono text-sm text-pink-400 hover:text-pink-300 transition-colors relative group"
                >
                  <span className="text-pink-300 opacity-0 group-hover:opacity-100 transition-opacity absolute -left-3">&gt;</span>
                  _game 🎮
                </Link>
            </div>
            
            <div className="h-6 w-px bg-slate-800 mx-4"></div>

            <div className="flex items-center space-x-2 px-3 py-1.5 bg-slate-900/50 rounded border border-slate-800">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                <span className="text-xs font-mono text-slate-400">System: Online</span>
            </div>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-slate-300 hover:text-white focus:outline-none p-2"
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav */}
      {isOpen && (
        <div className="md:hidden bg-background border-b border-slate-800 absolute w-full">
          <div className="px-4 pt-2 pb-6 space-y-1">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className="block px-3 py-4 font-mono text-base text-slate-300 hover:text-accent-DEFAULT hover:bg-slate-800/50 rounded-sm border-l-2 border-transparent hover:border-accent-DEFAULT transition-all"
              >
                {link.name}
              </a>
            ))}
            <Link
              to="/prep"
              onClick={() => setIsOpen(false)}
              className="block px-3 py-4 font-mono text-base text-emerald-400 hover:text-emerald-300 hover:bg-emerald-900/20 rounded-sm border-l-2 border-emerald-500/40 hover:border-emerald-400 transition-all"
            >
              _prep ☕
            </Link>
            <Link
              to="/"
              onClick={() => setIsOpen(false)}
              className="block px-3 py-4 font-mono text-base text-cyan-400 hover:text-cyan-300 hover:bg-cyan-900/20 rounded-sm border-l-2 border-cyan-500/40 hover:border-cyan-400 transition-all"
            >
              _hub 🏠
            </Link>
            <Link
              to="/game"
              onClick={() => setIsOpen(false)}
              className="block px-3 py-4 font-mono text-base text-pink-400 hover:text-pink-300 hover:bg-pink-900/20 rounded-sm border-l-2 border-pink-500/40 hover:border-pink-400 transition-all"
            >
              _game 🎮
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;