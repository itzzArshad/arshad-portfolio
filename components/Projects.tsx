import React from 'react';
import { motion } from 'framer-motion';
import { PROJECTS } from '../constants';
import { Github, ExternalLink, Terminal, Box } from 'lucide-react';

const Projects: React.FC = () => {
  return (
    <section id="projects" className="py-24 bg-surfaceHighlight/30 border-y border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-white mb-4">System Architecture</h2>
          <p className="text-slate-400 max-w-2xl">
            Selected deployments demonstrating scalability, AI integration, and distributed system patterns.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {PROJECTS.map((project, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.2 }}
              className="group bg-background rounded border border-slate-800 hover:border-accent-DEFAULT/30 transition-all flex flex-col"
            >
              {/* Card Header */}
              <div className="p-6 border-b border-slate-800/50 bg-slate-900/20">
                <div className="flex justify-between items-start mb-4">
                  <div className="p-2 bg-slate-800 rounded border border-slate-700 text-accent-DEFAULT">
                    <Box size={24} />
                  </div>
                  <div className="flex gap-3">
                    <a href={project.githubUrl} className="text-slate-500 hover:text-white transition-colors">
                      <Github size={20} />
                    </a>
                  </div>
                </div>
                
                <h3 className="text-xl font-bold text-white mb-2 group-hover:text-accent-DEFAULT transition-colors">
                    {project.title}
                </h3>
                <p className="text-slate-400 text-sm leading-relaxed mb-4">
                    {project.description}
                </p>
                
                <div className="flex flex-wrap gap-2">
                  {project.techStack.map(tech => (
                    <span key={tech} className="px-2 py-1 text-[10px] font-mono uppercase tracking-wider text-slate-300 bg-slate-800 rounded border border-slate-700">
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              {/* Card Body / Stats */}
              <div className="p-6 flex-grow bg-background">
                <div className="space-y-3">
                    {project.impact.map((point, i) => (
                    <div key={i} className="flex items-start gap-3 text-sm text-slate-400">
                        <span className="mt-1.5 w-1 h-1 bg-accent-DEFAULT rounded-full flex-shrink-0 opacity-50"></span>
                        <span>{point}</span>
                    </div>
                    ))}
                </div>
              </div>

              {/* Card Footer */}
              <div className="px-6 py-3 border-t border-slate-800 bg-slate-900/50 flex justify-between items-center text-xs font-mono text-slate-500">
                 <span>Status: Deployed</span>
                 <span className="flex items-center gap-1">
                    <Terminal size={12} />
                    Build Passing
                 </span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Projects;