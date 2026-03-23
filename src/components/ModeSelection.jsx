import React from 'react';
import { motion } from 'motion/react';
import { Activity, Leaf, MapPin, CloudSun, SlidersHorizontal, Settings, ArrowRight } from 'lucide-react';

export default function ModeSelection({ onSelectLive, onSelectManual }) {
  return (
    <motion.div 
      className="flex flex-col items-center justify-center py-20 px-4 w-full max-w-5xl mx-auto"
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <div className="text-center mb-16">
        <h2 className="text-4xl font-extrabold text-slate-900 mb-4 tracking-tight">Choose Your Mode</h2>
        <p className="text-lg text-slate-600 max-w-2xl mx-auto">Select how you'd like to get your crop recommendation</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full">
        {/* Live Mode Card */}
        <motion.div 
          className="bg-white rounded-3xl p-8 shadow-sm border border-slate-200 cursor-pointer flex flex-col items-center text-center relative overflow-hidden group"
          whileHover={{ scale: 1.03, y: -5 }}
          whileTap={{ scale: 0.98 }}
          onClick={onSelectLive}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          <div className="w-24 h-24 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-6 relative z-10 shadow-inner">
            <Activity size={48} />
          </div>
          <h3 className="text-2xl font-bold text-slate-900 mb-4 relative z-10">Live Mode</h3>
          <p className="text-slate-600 mb-8 relative z-10">Auto-detect location and fetch real-time weather data</p>
          
          <ul className="space-y-4 text-left w-full mb-8 relative z-10 text-slate-700">
            <li className="flex items-center"><MapPin className="text-emerald-500 mr-3" size={20} /> GPS-Based Location Tracking</li>
            <li className="flex items-center"><CloudSun className="text-emerald-500 mr-3" size={20} /> Live Meteorological Data Integration</li>
            <li className="flex items-center"><SlidersHorizontal className="text-emerald-500 mr-3" size={20} /> Customizable Soil Parameters</li>
          </ul>

          <button className="mt-auto w-full py-4 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition-colors flex items-center justify-center relative z-10">
            Get Started <ArrowRight className="ml-2" size={20} />
          </button>
        </motion.div>

        {/* Manual Mode Card */}
        <motion.div 
          className="bg-white rounded-3xl p-8 shadow-sm border border-slate-200 cursor-pointer flex flex-col items-center text-center relative overflow-hidden group"
          whileHover={{ scale: 1.03, y: -5 }}
          whileTap={{ scale: 0.98 }}
          onClick={onSelectManual}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          <div className="w-24 h-24 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-6 relative z-10 shadow-inner">
            <Settings size={48} />
          </div>
          <h3 className="text-2xl font-bold text-slate-900 mb-4 relative z-10">Manual Mode</h3>
          <p className="text-slate-600 mb-8 relative z-10">Enter all data manually for custom analysis</p>
          
          <ul className="space-y-4 text-left w-full mb-8 relative z-10 text-slate-700">
            <li className="flex items-center"><SlidersHorizontal className="text-blue-500 mr-3" size={20} /> Comprehensive Soil Data Input</li>
            <li className="flex items-center"><CloudSun className="text-blue-500 mr-3" size={20} /> User-Defined Weather Conditions</li>
            <li className="flex items-center"><Leaf className="text-blue-500 mr-3" size={20} /> Offline Analysis Support</li>
          </ul>

          <button className="mt-auto w-full py-4 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-colors flex items-center justify-center relative z-10">
            Get Started <ArrowRight className="ml-2" size={20} />
          </button>
        </motion.div>
      </div>
    </motion.div>
  );
}
