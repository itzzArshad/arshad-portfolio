import React from 'react';
import { CERTIFICATIONS } from '../constants';
import { BadgeCheck } from 'lucide-react';

const Certifications: React.FC = () => {
  return (
    <section className="py-20 bg-background border-t border-slate-800">
       <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
            <h2 className="text-2xl font-bold text-white mb-2">Verified Credentials</h2>
        </div>

        <div className="flex flex-wrap justify-center gap-6">
            {CERTIFICATIONS.map((cert, index) => (
                <div key={index} className="flex items-center gap-4 px-6 py-4 rounded border border-slate-800 bg-surface hover:border-accent-DEFAULT/40 transition-colors">
                    <BadgeCheck className="text-accent-DEFAULT h-8 w-8" />
                    <div className="text-left">
                        <h3 className="font-bold text-white">{cert.name}</h3>
                        <p className="text-xs font-mono text-slate-500 uppercase tracking-wide">{cert.issuer} • {cert.year}</p>
                    </div>
                </div>
            ))}
        </div>
       </div>
    </section>
  );
};

export default Certifications;