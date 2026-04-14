/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { RegistrationForm } from './components/RegistrationForm';
import { AdminDashboard } from './components/AdminDashboard';
import { Toaster } from '@/components/ui/sonner';
import { Button } from '@/components/ui/button';
import { Shield, UserCircle, GraduationCap } from 'lucide-react';

export default function App() {
  const [view, setView] = useState<'register' | 'admin'>('register');

  return (
    <div className="min-h-screen bg-[#0a0a0a] font-sans text-slate-200 selection:bg-blue-500/30 flex flex-col">
      {/* Navigation */}
      <nav className="bg-[#0a0a0a]/80 backdrop-blur-md border-b border-white/5 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div 
            className="flex items-center gap-3 cursor-pointer group" 
            onClick={() => setView('register')}
          >
            <div className="w-8 h-8 md:w-10 md:h-10 bg-gradient-to-br from-blue-600 to-cyan-500 rounded-xl flex items-center justify-center shadow-lg shadow-blue-900/20 group-hover:scale-105 transition-transform">
              <GraduationCap className="w-5 h-5 md:w-6 md:h-6 text-white" />
            </div>
            <div className="flex flex-col -space-y-1">
              <span className="font-display font-black text-sm md:text-lg tracking-tighter text-white uppercase">
                Lycée Qualifiant
              </span>
              <span className="text-[10px] md:text-xs font-bold text-blue-500 tracking-widest uppercase">
                Tamansourte
              </span>
            </div>
          </div>
          
          <div className="flex items-center gap-1.5 bg-white/5 p-1 rounded-xl border border-white/5">
            <Button 
              variant="ghost"
              size="sm"
              onClick={() => setView('register')}
              className={`gap-2 rounded-lg px-3 md:px-4 h-8 md:h-9 font-bold transition-all text-xs md:text-sm ${
                view === 'register' 
                ? 'bg-blue-600 text-white hover:bg-blue-600 hover:text-white shadow-lg shadow-blue-900/20' 
                : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <UserCircle className="w-4 h-4" />
              <span className="hidden sm:inline">Register</span>
            </Button>
            <Button 
              variant="ghost"
              size="sm"
              onClick={() => setView('admin')}
              className={`gap-2 rounded-lg px-3 md:px-4 h-8 md:h-9 font-bold transition-all text-xs md:text-sm ${
                view === 'admin' 
                ? 'bg-blue-600 text-white hover:bg-blue-600 hover:text-white shadow-lg shadow-blue-900/20' 
                : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Shield className="w-4 h-4" />
              <span className="hidden sm:inline">Admin</span>
            </Button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="relative flex-grow">
        {view === 'register' ? <RegistrationForm /> : <AdminDashboard />}
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 bg-[#0a0a0a] py-8 mt-auto relative z-10">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 opacity-50 hover:opacity-100 transition-opacity">
            <GraduationCap className="w-5 h-5 text-white" />
            <span className="font-display font-bold text-sm text-white tracking-wider">LYCÉE QUALIFIANT TAMANSOURTE</span>
          </div>
          <p className="text-xs text-slate-500 font-medium">
            © {new Date().getFullYear()} All rights reserved. Event Registration Platform.
          </p>
        </div>
      </footer>

      <Toaster 
        position="top-center" 
        toastOptions={{
          style: {
            background: '#1e293b',
            color: '#fff',
            border: '1px solid #334155',
          },
        }}
      />
    </div>
  );
}


