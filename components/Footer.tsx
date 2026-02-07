import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-background text-slate-600 py-8 border-t border-slate-900 font-mono text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center">
        <div className="mb-2 md:mb-0">
          <p>
            &copy; {new Date().getFullYear()} Mohammed Arshad Arif. root@arshad.dev
          </p>
        </div>
        <div className="flex gap-4">
          <span>Latency: 24ms</span>
          <span>Region: ap-south-1</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;