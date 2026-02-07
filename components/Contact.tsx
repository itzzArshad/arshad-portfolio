import React from 'react';
import { Mail, Linkedin, Github, Phone, MapPin, Copy } from 'lucide-react';
import { PERSONAL_DETAILS } from '../constants';

const Contact: React.FC = () => {
  const jsonContact = {
    name: PERSONAL_DETAILS.name,
    email: PERSONAL_DETAILS.email,
    location: PERSONAL_DETAILS.location,
    availableForHire: true,
    preferredStack: ["Java", "Spring Boot", "AWS"]
  };

  return (
    <section id="contact" className="py-24 bg-[#0F111A] border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
          
          <div>
            <h2 className="text-4xl font-bold text-white mb-6">Initiate Handshake</h2>
            <p className="text-slate-400 text-lg mb-10 leading-relaxed">
              I am currently open to backend engineering roles in India or Dubai. 
              Let's discuss how I can contribute to your system architecture.
            </p>

            <div className="space-y-6">
              <a href={`mailto:${PERSONAL_DETAILS.email}`} className="flex items-center gap-4 p-4 rounded bg-slate-900 border border-slate-800 hover:border-accent-DEFAULT transition-colors group">
                <div className="text-accent-DEFAULT">
                  <Mail size={24} />
                </div>
                <div>
                  <p className="text-xs font-mono text-slate-500 uppercase">Email</p>
                  <p className="text-lg text-slate-200 group-hover:text-white">{PERSONAL_DETAILS.email}</p>
                </div>
              </a>

               <div className="flex items-center gap-4 p-4 rounded bg-slate-900 border border-slate-800">
                <div className="text-accent-DEFAULT">
                  <MapPin size={24} />
                </div>
                <div>
                  <p className="text-xs font-mono text-slate-500 uppercase">Base Location</p>
                  <p className="text-lg text-slate-200">{PERSONAL_DETAILS.location}</p>
                </div>
              </div>
            </div>
            
            <div className="mt-10 flex gap-4">
               {/* Socials */}
               <a href={PERSONAL_DETAILS.linkedin} target="_blank" rel="noreferrer" className="flex items-center gap-2 px-4 py-2 bg-slate-800 rounded text-slate-300 hover:text-white hover:bg-slate-700 transition-colors">
                  <Linkedin size={18} />
                  <span>LinkedIn</span>
               </a>
               <a href={PERSONAL_DETAILS.github} target="_blank" rel="noreferrer" className="flex items-center gap-2 px-4 py-2 bg-slate-800 rounded text-slate-300 hover:text-white hover:bg-slate-700 transition-colors">
                  <Github size={18} />
                  <span>GitHub</span>
               </a>
            </div>
          </div>

          {/* Right: JSON Visual */}
          <div className="bg-[#0b0d14] rounded-lg border border-slate-800 p-6 font-mono text-sm overflow-hidden shadow-2xl relative">
             <div className="absolute top-0 left-0 right-0 h-8 bg-slate-900 border-b border-slate-800 flex items-center px-4">
                <span className="text-slate-500 text-xs">GET /api/v1/contact-info</span>
             </div>
             <div className="mt-6">
                <span className="text-purple-400">HTTP/1.1</span> <span className="text-green-400">200 OK</span><br />
                <span className="text-slate-500">Content-Type:</span> application/json<br />
                <br />
                <span className="text-slate-300">{`{`}</span>
                <div className="pl-4">
                    <span className="text-blue-400">"name"</span>: <span className="text-green-400">"{jsonContact.name}"</span>,<br/>
                    <span className="text-blue-400">"email"</span>: <span className="text-green-400">"{jsonContact.email}"</span>,<br/>
                    <span className="text-blue-400">"location"</span>: <span className="text-green-400">"{jsonContact.location}"</span>,<br/>
                    <span className="text-blue-400">"status"</span>: <span className="text-green-400">"Open to work"</span>,<br/>
                    <span className="text-blue-400">"stack"</span>: [
                        <div className="pl-4">
                            <span className="text-green-400">"Java"</span>,<br/>
                            <span className="text-green-400">"Spring Boot"</span>,<br/>
                            <span className="text-green-400">"Microservices"</span>
                        </div>
                    ]
                </div>
                <span className="text-slate-300">{`}`}</span>
             </div>
          </div>

        </div>
      </div>
    </section>
  );
};

export default Contact;