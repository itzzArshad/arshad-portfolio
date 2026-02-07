import React from 'react';
import { motion } from 'framer-motion';
import { EXPERIENCE } from '../constants';
import { GitCommit, Calendar, Server } from 'lucide-react';

const Experience: React.FC = () => {
  return (
    <section id="experience" className="py-24 bg-background relative">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-white mb-2">Execution History</h2>
          <div className="h-1 w-20 bg-accent-DEFAULT"></div>
        </div>

        <div className="relative border-l border-slate-800 ml-3 md:ml-6 space-y-16">
          {EXPERIENCE.map((job, index) => (
            <motion.div 
              key={index}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative pl-10 md:pl-16"
            >
              {/* Node / Commit Dot */}
              <div className="absolute -left-[5px] top-2 w-2.5 h-2.5 rounded-full bg-background border-2 border-accent-DEFAULT z-10"></div>
              {/* Connector line for specific item design */}
              <div className="absolute left-3 top-3 w-6 md:w-10 h-px bg-slate-800"></div>

              <div className="flex flex-col md:flex-row md:items-start md:justify-between mb-4">
                <div>
                    <h3 className="text-2xl font-bold text-white">{job.role}</h3>
                    <div className="flex items-center gap-2 mt-1">
                        <span className="text-lg text-accent-DEFAULT font-mono">@{job.company}</span>
                        <span className="text-slate-600">/</span>
                        <span className="text-sm text-slate-400">{job.location}</span>
                    </div>
                </div>
                <div className="mt-2 md:mt-0 font-mono text-sm text-slate-500 bg-slate-900/50 px-3 py-1 rounded border border-slate-800 inline-block">
                  {job.period}
                </div>
              </div>

              <div className="mt-6 space-y-4">
                {job.responsibilities.map((resp, idx) => (
                  <div key={idx} className="flex gap-4 group">
                    <span className="font-mono text-slate-600 text-sm mt-1 select-none group-hover:text-accent-DEFAULT transition-colors">
                        {`0${idx + 1}`}
                    </span>
                    <p className="text-slate-300 leading-relaxed max-w-2xl">
                        {resp}
                    </p>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
          
          {/* End of Line */}
          <div className="absolute -left-[3px] bottom-0 w-1.5 h-1.5 rounded-full bg-slate-800"></div>
        </div>
      </div>
    </section>
  );
};

export default Experience;