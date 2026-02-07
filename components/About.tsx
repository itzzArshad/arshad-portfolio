import React from 'react';
import { motion } from 'framer-motion';
import { PERSONAL_DETAILS } from '../constants';

const About: React.FC = () => {
  return (
    <section id="about" className="py-24 bg-background border-b border-slate-800">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="font-mono text-accent-DEFAULT text-sm mb-4">class AboutMe implements Developer {'{'}</div>
        
        <div className="pl-6 border-l border-slate-800">
            <h2 className="text-3xl font-bold text-white mb-8">Engineering Philosophy</h2>
            
            <div className="text-slate-300 space-y-6 text-lg leading-relaxed">
                <p>
                    I don't just write code; I design systems. With over 3 years of deep-dive experience in the backend ecosystem, 
                    my focus has been on building resilient, enterprise-grade applications that power critical financial workflows.
                </p>
                <p>
                    My expertise lies in the <span className="text-white font-medium">Spring Ecosystem</span> and <span className="text-white font-medium">Microservices Architecture</span>. 
                    I have successfully led initiatives to refactor legacy monoliths into scalable distributed systems, 
                    improving performance and maintainability for high-compliance domains like AML (Anti-Money Laundering).
                </p>
                <p>
                    Currently looking for challenging backend roles where I can leverage my understanding of distributed systems, 
                    database optimization, and clean architecture.
                </p>
            </div>
        </div>

        <div className="mt-4 font-mono text-accent-DEFAULT text-sm">{'}'}</div>
      </div>
    </section>
  );
};

export default About;