import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Leaf, ShieldAlert, TrendingUp } from 'lucide-react';

export default function Home({ onGetStarted }) {
  return (
    <div className="flex flex-col items-center w-full">
      {/* Hero Section */}
      <section className="w-full bg-emerald-900 text-white py-20 px-4 relative overflow-hidden">
        <div className="absolute inset-0 opacity-20 bg-[url('https://picsum.photos/seed/farm/1920/1080')] bg-cover bg-center" />
        <div className="max-w-7xl mx-auto relative z-10 flex flex-col md:flex-row items-center">
          <motion.div 
            className="md:w-1/2 text-center md:text-left"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-block py-1 px-3 rounded-full bg-emerald-800 text-emerald-200 text-sm font-semibold mb-6">
              AI-Powered Agriculture
            </span>
            <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight mb-6 leading-tight">
              Smart Farming for a <span className="text-emerald-400">Sustainable Future</span>
            </h1>
            <p className="text-lg md:text-xl text-emerald-100 mb-8 max-w-2xl mx-auto md:mx-0">
              Optimize your crop yields with our advanced recommendation system. Analyze soil health, weather patterns, and get real-time insights.
            </p>
            <button 
              onClick={onGetStarted}
              className="inline-flex items-center justify-center px-8 py-4 text-lg font-bold rounded-full bg-emerald-500 text-white hover:bg-emerald-400 transition-colors shadow-lg hover:shadow-xl transform hover:-translate-y-1"
            >
              Get Started <ArrowRight className="ml-2" size={20} />
            </button>
          </motion.div>
          <motion.div 
            className="md:w-1/2 mt-12 md:mt-0 flex justify-center"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <div className="relative">
              <img 
                src="https://picsum.photos/seed/crops/600/400" 
                alt="Vibrant crop field" 
                className="rounded-2xl shadow-2xl border-4 border-emerald-800/50"
                referrerPolicy="no-referrer"
              />
              <div className="absolute -bottom-6 -left-6 bg-white text-slate-900 p-4 rounded-xl shadow-xl flex items-center space-x-4">
                <div className="bg-emerald-100 p-3 rounded-full text-emerald-600">
                  <Leaf size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-lg">98% Accuracy</h4>
                  <p className="text-sm text-slate-500">Crop Prediction</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="w-full py-24 px-4 bg-slate-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Why Choose CropSense?</h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">Advanced technology meets traditional farming expertise</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <motion.div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow" whileHover={{ y: -5 }}>
              <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center mb-6">
                <Leaf size={32} />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Smart Analysis</h3>
              <p className="text-slate-600 mb-6">Get personalized crop recommendations based on your specific soil data using advanced ML algorithms.</p>
              <button className="text-emerald-600 font-semibold flex items-center hover:text-emerald-700">Learn more <ArrowRight size={16} className="ml-1" /></button>
            </motion.div>
            <motion.div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow" whileHover={{ y: -5 }}>
              <div className="w-14 h-14 bg-amber-100 text-amber-600 rounded-xl flex items-center justify-center mb-6">
                <ShieldAlert size={32} />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Disease Prevention</h3>
              <p className="text-slate-600 mb-6">Early warning systems to protect your crops from potential threats and maximize plant health.</p>
              <button className="text-emerald-600 font-semibold flex items-center hover:text-emerald-700">Learn more <ArrowRight size={16} className="ml-1" /></button>
            </motion.div>
            <motion.div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow" whileHover={{ y: -5 }}>
              <div className="w-14 h-14 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center mb-6">
                <TrendingUp size={32} />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Yield Optimization</h3>
              <p className="text-slate-600 mb-6">Maximize your harvest with data-driven farming insights and real-time environmental monitoring.</p>
              <button className="text-emerald-600 font-semibold flex items-center hover:text-emerald-700">Learn more <ArrowRight size={16} className="ml-1" /></button>
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
}
