import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Loader2, Leaf, CloudSun, Droplets, ThermometerSun, SlidersHorizontal } from 'lucide-react';
import { GoogleGenAI, Type } from "@google/genai";

export default function ManualMode({ onBack }) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ N: '', P: '', K: '', ph: '', temperature: '', humidity: '', rainfall: '' });
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      
      const prompt = `Given the soil parameters: Nitrogen=${formData.N}, Phosphorus=${formData.P}, Potassium=${formData.K}, pH=${formData.ph}.
      And the weather parameters: Temperature=${formData.temperature}°C, Humidity=${formData.humidity}%, Rainfall=${formData.rainfall}mm.
      Recommend the most suitable crop to grow.
      Return a JSON object with the following structure:
      {
        "recommended_crop": "Crop Name"
      }`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              recommended_crop: { type: Type.STRING }
            },
            required: ["recommended_crop"]
          }
        }
      });

      let text = response.text || "{}";
      text = text.replace(/```json/g, "").replace(/```/g, "").trim();
      const data = JSON.parse(text);
      
      setResult({
        recommended_crop: data.recommended_crop,
        temperature: formData.temperature,
        humidity: formData.humidity,
        rainfall: formData.rainfall,
        input_data: { N: formData.N, P: formData.P, K: formData.K, ph: formData.ph },
        mode: "Manual",
        soil_data_source: "User Input"
      });
    } catch (err) {
      console.error(err);
      let errorMessage = err.message || 'Failed to get recommendation';
      if (errorMessage.includes("API key not valid") || errorMessage.includes("API_KEY_INVALID")) {
        errorMessage = "Your Gemini API Key is invalid. Please check your settings.";
      }
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setFormData({ N: '', P: '', K: '', ph: '', temperature: '', humidity: '', rainfall: '' });
  };

  return (
    <motion.div 
      className="max-w-5xl mx-auto w-full py-12 px-4"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <button onClick={onBack} className="flex items-center text-slate-500 hover:text-blue-600 mb-8 font-medium transition-colors">
        <ArrowLeft size={20} className="mr-2" /> Back to Mode Selection
      </button>

      {!result ? (
        <motion.div className="bg-white rounded-3xl p-8 md:p-12 shadow-sm border border-slate-200" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <h2 className="text-3xl font-bold text-slate-900 mb-2">Manual Data Entry</h2>
          <p className="text-slate-600 mb-10">Enter all soil and weather parameters manually</p>
          
          <form onSubmit={handleSubmit} className="space-y-10">
            {/* Soil Parameters */}
            <div className="bg-slate-50 p-8 rounded-2xl border border-slate-100">
              <h3 className="flex items-center text-xl font-bold text-slate-800 mb-6"><Leaf className="text-blue-500 mr-3" size={24} /> Soil Parameters</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="block text-sm font-bold text-slate-700">Nitrogen (N)</label>
                  <input type="number" name="N" value={formData.N} onChange={handleChange} placeholder="e.g., 90" required step="0.01" className="w-full p-4 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" />
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-bold text-slate-700">Phosphorus (P)</label>
                  <input type="number" name="P" value={formData.P} onChange={handleChange} placeholder="e.g., 42" required step="0.01" className="w-full p-4 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" />
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-bold text-slate-700">Potassium (K)</label>
                  <input type="number" name="K" value={formData.K} onChange={handleChange} placeholder="e.g., 43" required step="0.01" className="w-full p-4 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" />
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-bold text-slate-700">pH Value</label>
                  <input type="number" name="ph" value={formData.ph} onChange={handleChange} placeholder="e.g., 6.5" required step="0.01" min="0" max="14" className="w-full p-4 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" />
                </div>
              </div>
            </div>

            {/* Weather Parameters */}
            <div className="bg-slate-50 p-8 rounded-2xl border border-slate-100">
              <h3 className="flex items-center text-xl font-bold text-slate-800 mb-6"><CloudSun className="text-blue-500 mr-3" size={24} /> Weather Parameters</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <label className="block text-sm font-bold text-slate-700">Temperature (°C)</label>
                  <input type="number" name="temperature" value={formData.temperature} onChange={handleChange} placeholder="e.g., 20.8" required step="0.01" className="w-full p-4 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" />
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-bold text-slate-700">Humidity (%)</label>
                  <input type="number" name="humidity" value={formData.humidity} onChange={handleChange} placeholder="e.g., 82" required step="0.01" min="0" max="100" className="w-full p-4 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" />
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-bold text-slate-700">Rainfall (mm)</label>
                  <input type="number" name="rainfall" value={formData.rainfall} onChange={handleChange} placeholder="e.g., 202.9" required step="0.01" min="0" className="w-full p-4 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all" />
                </div>
              </div>
            </div>
            
            {error && <div className="p-4 bg-red-50 text-red-600 rounded-xl border border-red-100">{error}</div>}
            
            <button type="submit" disabled={loading} className="w-full py-4 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-colors flex items-center justify-center disabled:opacity-70 text-lg">
              {loading ? <><Loader2 className="animate-spin mr-2" size={24} /> Analyzing...</> : 'Get Recommendation'}
            </button>
          </form>
        </motion.div>
      ) : (
        <motion.div className="bg-white rounded-3xl p-8 md:p-12 shadow-sm border border-slate-200 text-center" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
          <div className="w-24 h-24 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
            <Leaf size={48} />
          </div>
          <h2 className="text-2xl font-bold text-slate-600 mb-2">Recommended Crop</h2>
          <div className="text-5xl font-extrabold text-blue-600 mb-12 tracking-tight uppercase">{result.recommended_crop}</div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left mb-12">
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
              <h3 className="flex items-center font-bold text-slate-800 mb-4"><CloudSun className="text-blue-500 mr-2" size={20} /> Weather Data (Manual Input)</h3>
              <div className="space-y-2 text-slate-600">
                <p className="flex items-center"><ThermometerSun size={16} className="mr-2 text-slate-400" /> {result.temperature}°C</p>
                <p className="flex items-center"><Droplets size={16} className="mr-2 text-slate-400" /> {result.humidity}%</p>
                <p className="flex items-center"><CloudSun size={16} className="mr-2 text-slate-400" /> {result.rainfall} mm</p>
              </div>
            </div>
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
              <h3 className="flex items-center font-bold text-slate-800 mb-4"><SlidersHorizontal className="text-blue-500 mr-2" size={20} /> Soil Data (Manual Input)</h3>
              <div className="grid grid-cols-2 gap-2 text-slate-600">
                <p>N: <span className="font-medium text-slate-800">{result.input_data.N}</span></p>
                <p>P: <span className="font-medium text-slate-800">{result.input_data.P}</span></p>
                <p>K: <span className="font-medium text-slate-800">{result.input_data.K}</span></p>
                <p>pH: <span className="font-medium text-slate-800">{result.input_data.ph}</span></p>
              </div>
            </div>
          </div>
          
          <div className="inline-flex items-center bg-slate-100 text-slate-600 px-4 py-2 rounded-full font-medium mb-8 text-sm">
            Mode: {result.mode} | Data Source: {result.soil_data_source}
          </div>

          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <button onClick={handleReset} className="py-4 px-8 bg-slate-100 text-slate-700 rounded-xl font-bold hover:bg-slate-200 transition-colors">
              Try Again
            </button>
            <button onClick={onBack} className="py-4 px-8 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-colors">
              Back to Modes
            </button>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
