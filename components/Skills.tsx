import React from 'react';
import { motion } from 'framer-motion';
import { SKILLS } from '../constants';
import * as LucideIcons from 'lucide-react';

const Skills: React.FC = () => {
  return (
    <section id="skills" className="py-24 bg-background relative border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="flex items-end justify-between mb-12 border-b border-slate-800 pb-4">
            <div>
                <h2 className="text-3xl font-bold text-white mb-2">Technical Registry</h2>
                <p className="font-mono text-accent-DEFAULT text-sm">System capabilities and tools</p>
            </div>
            <div className="hidden md:block font-mono text-xs text-slate-600">
                // v3.0.1-stable
            </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {SKILLS.map((skillGroup, index) => {
            const IconComponent = (LucideIcons as any)[skillGroup.iconName] || LucideIcons.Code2;

            return (
              <motion.div 
                key={skillGroup.category}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.05 }}
                className="bg-surface border border-slate-800 hover:border-accent-DEFAULT/50 transition-colors p-5 rounded-lg group"
              >
                {/* Header */}
                <div className="flex items-center justify-between mb-5">
                   <div className="flex items-center gap-3">
                        <div className="text-slate-400 group-hover:text-accent-DEFAULT transition-colors">
                            <IconComponent size={20} />
                        </div>
                        <h3 className="font-mono font-semibold text-slate-200">{skillGroup.category}</h3>
                   </div>
                   <div className="flex gap-1">
                        <div className="w-1 h-1 rounded-full bg-accent-DEFAULT"></div>
                        <div className="w-1 h-1 rounded-full bg-slate-700"></div>
                   </div>
                </div>

                {/* Skill List */}
                <div className="space-y-3">
                  {skillGroup.skills.map(skill => (
                    <div key={skill} className="flex items-center justify-between text-sm group/item">
                       <span className="text-slate-400 group-hover/item:text-slate-200 transition-colors">{skill}</span>
                       <span className="opacity-0 group-hover/item:opacity-100 text-xs font-mono text-accent-DEFAULT transition-opacity">v.latest</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Skills;