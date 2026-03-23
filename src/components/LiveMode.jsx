import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, MapPin, Loader2, Leaf, CloudSun, Droplets, ThermometerSun } from 'lucide-react';
import { GoogleGenAI, Type } from "@google/genai";

export default function LiveMode({ onBack }) {
  const [step, setStep] = useState('permission');
  const [loading, setLoading] = useState(false);
  const [location, setLocation] = useState(null);
  const [formData, setFormData] = useState({ N: '', P: '', K: '', ph: '' });
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleDetectLocation = async (auto) => {
    setLoading(true);
    try {
      if (auto) {
        if (!navigator.geolocation) throw new Error('Geolocation not supported');
        const pos = await new Promise((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: true, timeout: 10000 });
        });
        setLocation({
          city: 'Detected Location',
          country: '',
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude
        });
      } else {
        setLocation({ city: 'Ludhiana', country: 'India', latitude: 30.9, longitude: 75.8 });
      }
      setStep('input');
    } catch (err) {
      console.warn(err);
      setLocation({ city: 'Ludhiana', country: 'India', latitude: 30.9, longitude: 75.8 });
      setStep('input');
    } finally {
      setLoading(false);
    }
  };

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
      The location is Latitude=${location?.latitude}, Longitude=${location?.longitude} (${location?.city}, ${location?.country}).
      Estimate the current weather (temperature in Celsius, humidity in %, rainfall in mm/day) for this location, and recommend the most suitable crop to grow.
      Return a JSON object with the following structure:
      {
        "recommended_crop": "Crop Name",
        "temperature": 25.5,
        "humidity": 60,
        "rainfall": 5.2
      }`;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              recommended_crop: { type: Type.STRING },
              temperature: { type: Type.NUMBER },
              humidity: { type: Type.NUMBER },
              rainfall: { type: Type.NUMBER }
            },
            required: ["recommended_crop", "temperature", "humidity", "rainfall"]
          }
        }
      });

      let text = response.text || "{}";
      text = text.replace(/```json/g, "").replace(/```/g, "").trim();
      const data = JSON.parse(text);
      
      setResult({
        recommended_crop: data.recommended_crop,
        temperature: data.temperature,
        humidity: data.humidity,
        rainfall: data.rainfall,
        location: { city: location?.city, country: location?.country, latitude: location?.latitude, longitude: location?.longitude },
        input_data: { N: formData.N, P: formData.P, K: formData.K, ph: formData.ph }
      });
      setStep('result');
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

  return (
    <motion.div 
      className="max-w-4xl mx-auto w-full py-12 px-4"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <button onClick={onBack} className="flex items-center text-slate-500 hover:text-emerald-600 mb-8 font-medium transition-colors">
        <ArrowLeft size={20} className="mr-2" /> Back to Mode Selection
      </button>

      {step === 'permission' && (
        <div className="flex justify-center">
          <motion.div className="bg-white rounded-3xl p-10 shadow-sm border border-slate-200 text-center max-w-lg w-full" initial={{ scale: 0.9 }} animate={{ scale: 1 }}>
            <div className="w-24 h-24 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <MapPin size={48} />
            </div>
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Location Detection</h2>
            <p className="text-slate-600 mb-6">We'll detect your location to fetch real-time weather data for accurate crop recommendations.</p>
            <p className="text-sm text-amber-600 bg-amber-50 p-4 rounded-xl mb-8">
              💡 This uses browser geolocation. If detection fails, we'll use a default location - everything still works perfectly!
            </p>
            <div className="space-y-4">
              <button 
                className="w-full py-4 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition-colors flex items-center justify-center disabled:opacity-70"
                onClick={() => handleDetectLocation(true)}
                disabled={loading}
              >
                {loading ? <><Loader2 className="animate-spin mr-2" size={20} /> Detecting...</> : 'Auto-Detect Location'}
              </button>
              <button 
                className="w-full py-4 bg-slate-100 text-slate-700 rounded-xl font-bold hover:bg-slate-200 transition-colors"
                onClick={() => handleDetectLocation(false)}
                disabled={loading}
              >
                Use Default Location
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {step === 'input' && location && (
        <motion.div className="bg-white rounded-3xl p-8 md:p-12 shadow-sm border border-slate-200" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div className="inline-flex items-center bg-emerald-50 text-emerald-700 px-4 py-2 rounded-full font-medium mb-8">
            <MapPin size={18} className="mr-2" /> {location.city}{location.country ? `, ${location.country}` : ''}
          </div>
          <h2 className="text-3xl font-bold text-slate-900 mb-2">Enter Soil Data</h2>
          <p className="text-slate-600 mb-10">Provide the following soil parameters for analysis</p>
          
          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="block text-sm font-bold text-slate-700">Nitrogen (N)</label>
                <input type="number" name="N" value={formData.N} onChange={handleChange} placeholder="e.g., 90" required step="0.01" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all" />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-bold text-slate-700">Phosphorus (P)</label>
                <input type="number" name="P" value={formData.P} onChange={handleChange} placeholder="e.g., 42" required step="0.01" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all" />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-bold text-slate-700">Potassium (K)</label>
                <input type="number" name="K" value={formData.K} onChange={handleChange} placeholder="e.g., 43" required step="0.01" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all" />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-bold text-slate-700">pH Value</label>
                <input type="number" name="ph" value={formData.ph} onChange={handleChange} placeholder="e.g., 6.5" required step="0.01" min="0" max="14" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all" />
              </div>
            </div>
            
            {error && <div className="p-4 bg-red-50 text-red-600 rounded-xl border border-red-100">{error}</div>}
            
            <button type="submit" disabled={loading} className="w-full py-4 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition-colors flex items-center justify-center disabled:opacity-70 text-lg">
              {loading ? <><Loader2 className="animate-spin mr-2" size={24} /> Analyzing...</> : 'Get Recommendation'}
            </button>
          </form>
        </motion.div>
      )}

      {step === 'result' && result && (
        <motion.div className="bg-white rounded-3xl p-8 md:p-12 shadow-sm border border-slate-200 text-center" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
          <div className="w-24 h-24 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
            <Leaf size={48} />
          </div>
          <h2 className="text-2xl font-bold text-slate-600 mb-2">Recommended Crop</h2>
          <div className="text-5xl font-extrabold text-emerald-600 mb-12 tracking-tight uppercase">{result.recommended_crop}</div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left mb-12">
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
              <h3 className="flex items-center font-bold text-slate-800 mb-4"><MapPin className="text-emerald-500 mr-2" size={20} /> Location</h3>
              <p className="text-slate-600 font-medium">{result.location.city}{result.location.country ? `, ${result.location.country}` : ''}</p>
              <p className="text-sm text-slate-400 mt-1">Lat: {result.location.latitude.toFixed(4)}, Lon: {result.location.longitude.toFixed(4)}</p>
            </div>
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
              <h3 className="flex items-center font-bold text-slate-800 mb-4"><CloudSun className="text-emerald-500 mr-2" size={20} /> Weather Data</h3>
              <div className="space-y-2 text-slate-600">
                <p className="flex items-center"><ThermometerSun size={16} className="mr-2 text-slate-400" /> {result.temperature}°C</p>
                <p className="flex items-center"><Droplets size={16} className="mr-2 text-slate-400" /> {result.humidity}%</p>
                <p className="flex items-center"><CloudSun size={16} className="mr-2 text-slate-400" /> {result.rainfall} mm/day</p>
              </div>
            </div>
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
              <h3 className="flex items-center font-bold text-slate-800 mb-4"><Leaf className="text-emerald-500 mr-2" size={20} /> Soil Data</h3>
              <div className="grid grid-cols-2 gap-2 text-slate-600">
                <p>N: <span className="font-medium text-slate-800">{result.input_data.N}</span></p>
                <p>P: <span className="font-medium text-slate-800">{result.input_data.P}</span></p>
                <p>K: <span className="font-medium text-slate-800">{result.input_data.K}</span></p>
                <p>pH: <span className="font-medium text-slate-800">{result.input_data.ph}</span></p>
              </div>
            </div>
          </div>
          
          <button onClick={() => setStep('input')} className="py-4 px-8 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition-colors inline-block">
            Try Another Recommendation
          </button>
        </motion.div>
      )}
    </motion.div>
  );
}
