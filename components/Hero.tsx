import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Download, Linkedin, Github, Mail, Database, Server } from 'lucide-react';
import { PERSONAL_DETAILS } from '../constants';

const Hero: React.FC = () => {
  return (
    <section id="home" className="relative min-h-screen flex items-center justify-center pt-20 overflow-hidden bg-background bg-[size:40px_40px] bg-grid-pattern">
      {/* Vignette effect */}
      <div className="absolute inset-0 bg-background/80 bg-radial-gradient"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

          {/* Left Column: Text Info */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded bg-accent-dim border border-accent-DEFAULT/20 text-accent-DEFAULT font-mono text-xs mb-6">
              <span className="w-2 h-2 rounded-full bg-accent-DEFAULT"></span>
              Open to Work: India / UAE/ Saudi Arabia
            </div>

            <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-white mb-6 leading-tight">
              Backend <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-slate-200 to-slate-500">
                Developer
              </span>
            </h1>

            <div className="flex items-center gap-3 mb-6 font-mono text-slate-400 text-sm md:text-base border-l-2 border-accent-DEFAULT pl-4">
              <span>Java</span>
              <span className="text-slate-600">/</span>
              <span>Spring Boot</span>
              <span className="text-slate-600">/</span>
              <span>Microservices</span>
            </div>

            <p className="text-lg text-slate-400 mb-10 leading-relaxed max-w-lg">
              {PERSONAL_DETAILS.tagline}. specialized in designing high-throughput enterprise systems, refactoring legacy monoliths, and ensuring rigorous data compliance in the financial sector.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 mb-12">
              <a
                href="#projects"
                className="group inline-flex justify-center items-center px-8 py-3.5 bg-accent-DEFAULT text-background font-bold rounded hover:bg-white transition-all transform hover:-translate-y-0.5"
              >
                View Architecture
                <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </a>
              <a
                href="/Mohammed_Arshad_Arif_Resume.pdf"
                className="inline-flex justify-center items-center px-8 py-3.5 border border-slate-700 text-slate-300 font-medium rounded hover:border-accent-DEFAULT hover:text-accent-DEFAULT hover:bg-accent-dim transition-all"
              >
                <Download className="mr-2 h-5 w-5" />
                System Logs (CV)
              </a>
            </div>

            <div className="flex items-center gap-6 text-slate-500">
              <a href={PERSONAL_DETAILS.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">
                <Linkedin size={24} />
              </a>
              <a href={PERSONAL_DETAILS.github} target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">
                <Github size={24} />
              </a>
              <a href={`mailto:${PERSONAL_DETAILS.email}`} className="hover:text-white transition-colors">
                <Mail size={24} />
              </a>
            </div>
          </motion.div>

          {/* Right Column: Code Window / IDE Metaphor */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="hidden lg:block"
          >
            <div className="rounded-lg overflow-hidden border border-slate-800 bg-[#0F111A] shadow-2xl shadow-black/50">
              {/* Window Controls */}
              <div className="flex items-center justify-between px-4 py-3 bg-slate-900 border-b border-slate-800">
                <div className="flex gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500/20 border border-red-500/50"></div>
                  <div className="w-3 h-3 rounded-full bg-yellow-500/20 border border-yellow-500/50"></div>
                  <div className="w-3 h-3 rounded-full bg-green-500/20 border border-green-500/50"></div>
                </div>
                <div className="font-mono text-xs text-slate-500">TransactionService.java</div>
                <div className="w-10"></div>
              </div>

              {/* Code Content */}
              <div className="p-6 font-mono text-sm leading-relaxed overflow-x-auto">
                <div className="flex">
                  <div className="text-slate-700 select-none text-right pr-4 border-r border-slate-800 mr-4">
                    {Array.from({ length: 12 }).map((_, i) => <div key={i}>{i + 1}</div>)}
                  </div>
                  <div className="w-full">
                    <div className="text-slate-500">// Enterprise AML Compliance Service</div>
                    <div><span className="text-purple-400">@Service</span></div>
                    <div><span className="text-purple-400">@RequiredArgsConstructor</span></div>
                    <div className="mb-2"><span className="text-blue-400">public class</span> <span className="text-yellow-400">TransactionService</span> <span className="text-slate-300">{`{`}</span></div>

                    <div className="pl-4 mb-2">
                      <span className="text-blue-400">private final</span> <span className="text-teal-300">ComplianceValidator</span> validator;
                    </div>
                    <div className="pl-4 mb-2">
                      <span className="text-blue-400">private final</span> <span className="text-teal-300">KafkaProducer</span> eventStream;
                    </div>

                    <div className="pl-4 mt-4">
                      <span className="text-blue-400">public</span> <span className="text-teal-300">TxResult</span> process(<span className="text-teal-300">Payload</span> data) <span className="text-slate-300">{`{`}</span>
                    </div>
                    <div className="pl-8 text-slate-400">// Validate against international sanctions</div>
                    <div className="pl-8">
                      <span className="text-blue-400">var</span> riskScore = validator.assess(data);
                    </div>

                    <div className="pl-8 mt-2">
                      <span className="text-purple-400">if</span> (riskScore {'>'} <span className="text-orange-400">CRITICAL_THRESHOLD</span>) <span className="text-slate-300">{`{`}</span>
                    </div>
                    <div className="pl-12">
                      eventStream.publish(<span className="text-green-400">"fraud-alerts"</span>, data);
                    </div>
                    <div className="pl-12">
                      <span className="text-purple-400">throw new</span> <span className="text-red-400">SecurityException</span>(<span className="text-green-400">"Blocked"</span>);
                    </div>
                    <div className="pl-8"><span className="text-slate-300">{`}`}</span></div>
                    <div className="pl-4"><span className="text-slate-300">{`}`}</span></div>
                    <div><span className="text-slate-300">{`}`}</span></div>
                  </div>
                </div>
              </div>

              {/* Status Bar */}
              <div className="px-4 py-1.5 bg-slate-900 border-t border-slate-800 flex justify-between items-center text-[10px] font-mono text-slate-500">
                <div className="flex gap-4">
                  <span>LF</span>
                  <span>UTF-8</span>
                  <span>Java 17</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-accent-DEFAULT animate-pulse"></div>
                  <span className="text-accent-DEFAULT">Compiling...</span>
                </div>
              </div>
            </div>

            {/* Background Glow */}
            <div className="absolute -inset-4 bg-accent-DEFAULT/5 rounded-xl blur-xl -z-10"></div>
          </motion.div>

        </div>
      </div>
    </section>
  );
};

export default Hero;