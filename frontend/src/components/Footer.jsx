import React from 'react';
import { Hexagon, Github, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="relative z-10 border-t border-glass-border bg-dark-950/80 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Logo & Description */}
          <div className="flex items-center gap-2.5">
            <Hexagon className="w-5 h-5 text-primary" strokeWidth={1.5} />
            <span className="font-heading text-sm font-semibold text-text-secondary">
              ENS Explorer
            </span>
          </div>

          {/* Links */}
          <div className="flex items-center gap-6 text-sm text-text-muted">
            <Link
              to="/"
              className="hover:text-text-secondary transition-colors duration-200 cursor-pointer"
            >
              Home
            </Link>
            <Link
              to="/graph"
              className="hover:text-text-secondary transition-colors duration-200 cursor-pointer"
            >
              Graph
            </Link>
            <a
              href="https://docs.ens.domains/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 hover:text-text-secondary transition-colors duration-200 cursor-pointer"
            >
              ENS Docs <ExternalLink className="w-3 h-3" />
            </a>
            <a
              href="https://github.com/Limjunyi1/NS_ENS_APP"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 hover:text-text-secondary transition-colors duration-200 cursor-pointer"
            >
              <Github className="w-4 h-4" />
            </a>
          </div>

          {/* Copyright */}
          <p className="text-xs text-text-muted">
            &copy; {new Date().getFullYear()} ENS Explorer
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
