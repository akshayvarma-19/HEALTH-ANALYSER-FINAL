import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from '../components/shared/Sidebar';
import { Navbar } from '../components/shared/Navbar';
import { RoleSwitcher } from '../components/shared/RoleSwitcher';
import { ConsentBanner } from '../components/shared/ConsentBanner';
import { useMindBridge } from '../context/MindBridgeContext';
import { AlertTriangle, PhoneCall, X } from 'lucide-react';

export const StudentLayout: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { crisisModeActive, setCrisisModeActive } = useMindBridge();

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Sidebar - Desktop */}
      <div className="hidden md:block flex-shrink-0 h-full">
        <Sidebar />
      </div>

      {/* Sidebar - Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 md:hidden flex">
          <div 
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs" 
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative flex-1 flex flex-col max-w-xs w-full bg-slate-900 animate-in slide-in-from-left duration-250">
            <div className="absolute top-4 right-4 z-50">
              <button 
                onClick={() => setMobileMenuOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white focus:outline-none"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            <Sidebar onLinkClick={() => setMobileMenuOpen(false)} />
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        <Navbar onMenuToggle={() => setMobileMenuOpen(true)} />
        
        {/* Crisis Mode Banner */}
        {crisisModeActive && (
          <div className="bg-red-600 text-white px-6 py-3 shadow-md flex items-center justify-between gap-4 animate-in slide-in-from-top duration-300">
            <div className="flex items-center gap-3">
              <AlertTriangle className="h-5 w-5 animate-bounce flex-shrink-0" />
              <div className="text-xs font-semibold leading-relaxed">
                <span className="font-bold uppercase tracking-wider">CRISIS MODE ACTIVATED:</span> You are not alone. Please reach out to our emergency support. Call Tele-MANAS at <span className="font-bold underline">14416</span> (toll-free) or call on-duty counselor.
              </div>
            </div>
            <div className="flex items-center gap-3 flex-shrink-0">
              <a 
                href="tel:14416"
                className="bg-white text-red-600 px-3 py-1 rounded text-xs font-bold flex items-center gap-1 hover:bg-red-50 transition-colors"
              >
                <PhoneCall className="h-3.5 w-3.5" />
                <span>Call 14416</span>
              </a>
              <button
                onClick={() => setCrisisModeActive(false)}
                className="text-white hover:text-red-100 p-1 focus:outline-none"
                aria-label="Dismiss crisis banner"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* Dashboard Content Container */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
          <div className="max-w-6xl mx-auto space-y-6">
            <Outlet />
          </div>
        </main>
      </div>

      {/* Shared Utilities for Demo */}
      <RoleSwitcher />
      <ConsentBanner />
    </div>
  );
};
export default StudentLayout;
