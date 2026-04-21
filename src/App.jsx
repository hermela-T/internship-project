/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Leaf, Menu, X, Home as HomeIcon, Activity, LogIn, LogOut } from 'lucide-react';
import Home from './components/Home';
import ModeSelection from './components/ModeSelection';
import LiveMode from './components/LiveMode';
import ManualMode from './components/ManualMode';
import Chatbot from './components/Chatbot';
import Auth from './components/Auth';

export default function App() {
  const [currentView, setCurrentView] = useState('home');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [intendedDestination, setIntendedDestination] = useState('selector');
  const [authMode, setAuthMode] = useState('signin');

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      setIsLoggedIn(true);
    }
  }, []);

  const toggleMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen);
  const goToHome = () => { setCurrentView('home'); setIsMobileMenuOpen(false); };
  
  const handleProtectedNavigation = (destination, defaultAuthMode = 'signin') => {
    if (isLoggedIn) {
      setCurrentView(destination);
    } else {
      setAuthMode(defaultAuthMode);
      setIntendedDestination(destination);
      setCurrentView('auth');
    }
    setIsMobileMenuOpen(false);
  };

  const goToModeSelection = () => handleProtectedNavigation('selector', 'signup');
  const goToLiveMode = () => handleProtectedNavigation('live', 'signin');
  const goToManualMode = () => handleProtectedNavigation('manual', 'signin');
  
  const goToAuth = () => { 
    setAuthMode('signin'); 
    setIntendedDestination('home');
    setCurrentView('auth'); 
    setIsMobileMenuOpen(false); 
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setIsLoggedIn(false);
    goToHome();
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col">
      <motion.header 
        className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200 shadow-sm"
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.4 }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2 cursor-pointer" onClick={goToHome}>
              <Leaf className="h-8 w-8 text-emerald-600" />
              <h1 className="text-2xl font-bold text-emerald-800 tracking-tight">Crop</h1>
            </div>
            
            <nav className="hidden md:flex space-x-8 items-center">
              <button onClick={goToHome} className="flex items-center space-x-1 text-slate-600 hover:text-emerald-600 transition-colors font-medium">
                <HomeIcon size={18} />
                <span>Home</span>
              </button>
              <button onClick={goToModeSelection} className="flex items-center space-x-1 text-slate-600 hover:text-emerald-600 transition-colors font-medium">
                <Leaf size={18} />
                <span>Smart Analysis</span>
              </button>
              <button onClick={goToLiveMode} className="flex items-center space-x-1 text-slate-600 hover:text-emerald-600 transition-colors font-medium">
                <Activity size={18} />
                <span>Live Analysis</span>
              </button>
              
              <div className="h-6 w-px bg-slate-200 mx-2"></div>
              
              {isLoggedIn ? (
                <button onClick={handleLogout} className="flex items-center space-x-1 px-4 py-2 rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors font-medium">
                  <LogOut size={18} />
                  <span>Sign Out</span>
                </button>
              ) : (
                <button onClick={goToAuth} className="flex items-center space-x-1 px-4 py-2 rounded-full bg-emerald-600 text-white hover:bg-emerald-700 transition-colors font-medium shadow-sm">
                  <LogIn size={18} />
                  <span>Sign In</span>
                </button>
              )}
            </nav>

            <button className="md:hidden text-slate-600" onClick={toggleMenu}>
              {isMobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div 
              className="md:hidden bg-white border-b border-slate-200"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <div className="px-4 pt-2 pb-4 space-y-1">
                <button onClick={goToHome} className="flex items-center space-x-2 w-full p-3 text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 rounded-lg transition-colors">
                  <HomeIcon size={20} />
                  <span>Home</span>
                </button>
                <button onClick={goToModeSelection} className="flex items-center space-x-2 w-full p-3 text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 rounded-lg transition-colors">
                  <Leaf size={20} />
                  <span>Smart Analysis</span>
                </button>
                <button onClick={goToLiveMode} className="flex items-center space-x-2 w-full p-3 text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 rounded-lg transition-colors">
                  <Activity size={20} />
                  <span>Live Analysis</span>
                </button>
                <div className="my-2 border-t border-slate-100"></div>
                {isLoggedIn ? (
                  <button onClick={handleLogout} className="flex items-center space-x-2 w-full p-3 text-slate-700 hover:bg-slate-100 rounded-lg transition-colors">
                    <LogOut size={20} />
                    <span>Sign Out</span>
                  </button>
                ) : (
                  <button onClick={goToAuth} className="flex items-center space-x-2 w-full p-3 text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors font-medium">
                    <LogIn size={20} />
                    <span>Sign In / Sign Up</span>
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>

      <main className="flex-grow flex flex-col">
        <AnimatePresence mode="wait">
          {currentView === 'home' && <Home onGetStarted={goToModeSelection} />}
          {currentView === 'selector' && <ModeSelection onSelectLive={goToLiveMode} onSelectManual={goToManualMode} />}
          {currentView === 'live' && <LiveMode onBack={goToModeSelection} />}
          {currentView === 'manual' && <ManualMode onBack={goToModeSelection} />}
          {currentView === 'auth' && <Auth key={authMode} initialIsLogin={authMode === 'signin'} onAuthSuccess={() => { setIsLoggedIn(true); setCurrentView(intendedDestination); }} />}
        </AnimatePresence>
      </main>

      <motion.footer 
        className="bg-slate-900 text-slate-400 py-12"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.2 }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h4 className="text-white text-lg font-bold mb-4 flex items-center"><Leaf className="mr-2 text-emerald-500" size={20} /> Crops</h4>
              <p className="text-sm leading-relaxed">Empowering farmers with AI-driven insights for a sustainable future.</p>
            </div>
            <div>
              <h4 className="text-white text-lg font-bold mb-4">Quick Links</h4>
              <ul className="space-y-2 text-sm">
                <li><button onClick={goToHome} className="hover:text-emerald-400 transition-colors">Home</button></li>
                <li><button onClick={goToModeSelection} className="hover:text-emerald-400 transition-colors">Smart Analysis</button></li>
                <li><button onClick={goToLiveMode} className="hover:text-emerald-400 transition-colors">Live Analysis</button></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white text-lg font-bold mb-4">Contact</h4>
              <ul className="space-y-2 text-sm">
                <li>internship@cropsense.com</li>
                <li>251934730433</li>
                <li>251952678733</li>
              </ul>
            </div>
          </div>
          <div className="mt-12 pt-8 border-t border-slate-800 text-sm text-center">
            <p>© {new Date().getFullYear()} Croprecommendation. Powered by AI.</p>
          </div>
        </div>
      </motion.footer>

      <Chatbot />
    </div>
  );
}
