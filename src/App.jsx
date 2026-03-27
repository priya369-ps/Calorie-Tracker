import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Goal, Utensils, Zap, RotateCcw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import foodData from './data.json';

const STORAGE_KEY = 'calorie_tracker_data';

export default function App() {
  const [logs, setLogs] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  });

  const [recentFoods, setRecentFoods] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY + '_recent');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [goal, setGoal] = useState(() => {
    const savedGoal = localStorage.getItem(STORAGE_KEY + '_goal');
    return savedGoal ? parseInt(savedGoal) : 2000;
  });

  const [foodName, setFoodName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [suggestions, setSuggestions] = useState([]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(logs));
  }, [logs]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY + '_recent', JSON.stringify(recentFoods));
  }, [recentFoods]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY + '_goal', goal.toString());
  }, [goal]);

  const handleAddFood = (e) => {
    e.preventDefault();
    if (!foodName || !quantity) return;

    const food = foodData.find(f => f.name.toLowerCase() === foodName.toLowerCase());
    let calories = 0;

    if (food) {
      if (food.caloriesPer100g) {
        calories = Math.round((food.caloriesPer100g / 100) * quantity);
      } else if (food.caloriesPerUnit) {
        calories = Math.round(food.caloriesPerUnit * quantity);
      }
    } else {
      // If not in database, assume 100 calories per 100g as fallback or just 0
      calories = 0;
    }

    const newLog = {
      id: Date.now(),
      name: foodName,
      quantity: quantity,
      calories: calories,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setLogs([newLog, ...logs]);
    
    // Update recent foods (keep unique, max 5)
    const updatedRecent = [
      foodName,
      ...recentFoods.filter(f => f.toLowerCase() !== foodName.toLowerCase())
    ].slice(0, 5);
    setRecentFoods(updatedRecent);

    setFoodName('');
    setQuantity('');
    setSuggestions([]);
  };

  const removeLog = (id) => {
    setLogs(logs.filter(log => log.id !== id));
  };

  const resetDay = () => {
    if (confirm('Are you sure you want to reset today\'s logs?')) {
      setLogs([]);
    }
  };

  const totalCalories = logs.reduce((sum, log) => sum + log.calories, 0);
  const remaining = goal - totalCalories;
  const progress = Math.min((totalCalories / goal) * 100, 100);

  const getStatus = () => {
    if (totalCalories === goal) return { text: 'Goal Achieved', color: 'text-blue-400', bg: 'bg-blue-400/20' };
    if (totalCalories > goal) return { text: 'Calorie Surplus', color: 'text-red-400', bg: 'bg-red-400/20' };
    return { text: 'Calorie Deficit', color: 'text-emerald-400', bg: 'bg-emerald-400/20' };
  };

  const status = getStatus();

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 md:py-12">
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
        <div>
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-primary-400 to-primary-600 bg-clip-text text-transparent mb-2">
            Calorie Tracker
          </h1>
          <p className="text-slate-400 text-lg">Fuel your body, track your progress.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="glass-card px-4 py-2 flex items-center gap-3">
            <Goal className="w-5 h-5 text-primary-400" />
            <div className="flex flex-col">
              <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">Daily Goal</span>
              <input 
                type="number" 
                value={goal}
                onChange={(e) => setGoal(parseInt(e.target.value) || 0)}
                className="bg-transparent border-none p-0 focus:ring-0 text-xl font-bold w-20 text-white"
              />
            </div>
          </div>
          <button 
            onClick={resetDay}
            className="p-3 glass-card hover:bg-red-500/20 text-slate-400 hover:text-red-400 group transition-all"
            title="Reset Day"
          >
            <RotateCcw className="w-5 h-5 group-hover:rotate-[-45deg] transition-transform" />
          </button>
        </div>
      </header>

      {/* Stats Dashboard */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card p-6 border-l-4 border-l-primary-500"
        >
          <div className="flex items-center gap-3 mb-4 text-slate-400">
            <Zap className="w-5 h-5" />
            <span className="text-sm font-semibold uppercase tracking-wider">Total Intake</span>
          </div>
          <div className="text-4xl font-bold text-white mb-1">{totalCalories} <span className="text-lg font-normal text-slate-500">kcal</span></div>
          <div className={`inline-flex px-2 py-1 rounded text-xs font-bold uppercase tracking-tighter ${status.bg} ${status.color}`}>
            {status.text}
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-card p-6 border-l-4 border-l-slate-400"
        >
          <div className="flex items-center gap-3 mb-4 text-slate-400">
            <Goal className="w-5 h-5" />
            <span className="text-sm font-semibold uppercase tracking-wider">Daily Goal</span>
          </div>
          <div className="text-4xl font-bold text-white mb-1">{goal} <span className="text-lg font-normal text-slate-500">kcal</span></div>
          <div className="text-slate-500 text-xs">Set via top panel</div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className={`glass-card p-6 border-l-4 ${remaining >= 0 ? 'border-l-emerald-500' : 'border-l-red-500'}`}
        >
          <div className="flex items-center gap-3 mb-4 text-slate-400">
            <Utensils className="w-5 h-5" />
            <span className="text-sm font-semibold uppercase tracking-wider">Remaining</span>
          </div>
          <div className={`text-4xl font-bold mb-1 ${remaining >= 0 ? 'text-white' : 'text-red-400'}`}>
            {Math.abs(remaining)} <span className="text-lg font-normal text-slate-500">kcal</span>
          </div>
          <div className="text-slate-500 text-xs">{remaining >= 0 ? 'Left for today' : 'Over the limit'}</div>
        </motion.div>
      </section>

      {/* Progress Bar Container */}
      <section className="glass-card p-6 mb-12">
        <div className="flex justify-between items-end mb-3">
          <span className="text-sm font-semibold text-slate-400 uppercase tracking-widest">Intake Progress</span>
          <span className="text-2xl font-bold text-white">{Math.round(progress)}%</span>
        </div>
        <div className="progress-bg">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 1, ease: "easeOut" }}
            className={`progress-bar ${remaining >= 0 ? 'bg-primary-500' : 'bg-red-500'}`}
          />
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Input Form */}
        <section>
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary-500/20 flex items-center justify-center border border-primary-500/20">
              <Plus className="w-6 h-6 text-primary-400" />
            </div>
            Add Food Entry
          </h2>
          <form onSubmit={handleAddFood} className="glass-card p-8 space-y-8 relative">
            <div className="relative z-20">
              <label className="block text-sm font-semibold text-slate-400 mb-3 uppercase tracking-wider">Food Name</label>
              <div className="relative group">
                <Utensils className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 group-focus-within:text-primary-400 transition-colors" />
                <input 
                  type="text" 
                  value={foodName}
                  onChange={(e) => {
                    setFoodName(e.target.value);
                    const val = e.target.value.toLowerCase();
                    if (val.length > 0) {
                      setSuggestions(foodData.filter(f => f.name.toLowerCase().includes(val)).slice(0, 8));
                    } else {
                      // If empty, show recent foods
                      const recentSugg = foodData.filter(f => 
                        recentFoods.some(rf => rf.toLowerCase() === f.name.toLowerCase())
                      );
                      setSuggestions(recentSugg);
                    }
                  }}
                  onFocus={() => {
                    const val = foodName.toLowerCase();
                    if (val.length > 0) {
                      setSuggestions(foodData.filter(f => f.name.toLowerCase().includes(val)).slice(0, 8));
                    } else if (recentFoods.length > 0) {
                      const recentSugg = foodData.filter(f => 
                        recentFoods.some(rf => rf.toLowerCase() === f.name.toLowerCase())
                      );
                      setSuggestions(recentSugg);
                    }
                  }}
                  className="input-field w-full pl-12 pr-4 py-3 text-lg"
                  placeholder="What did you eat?"
                  required
                />
              </div>
              
              <AnimatePresence>
                {suggestions.length > 0 && (
                  <motion.div 
                    initial={{ opacity: 0, y: -5, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -5, scale: 0.98 }}
                    className="absolute z-[100] w-full top-full mt-3 bg-slate-900 border border-white/10 rounded-xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] overflow-hidden ring-1 ring-white/5"
                  >
                    <div className="p-2 max-h-[300px] overflow-y-auto custom-scrollbar">
                      <div className="px-3 py-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest border-b border-white/5 mb-1">
                        {foodName.length > 0 ? 'Suggestions' : 'Recently Logged'}
                      </div>
                      {suggestions.map((f, index) => (
                        <button
                          key={f.name}
                          type="button"
                          onClick={() => {
                            setFoodName(f.name);
                            setSuggestions([]);
                          }}
                          className="w-full text-left px-4 py-3 hover:bg-primary-500/20 rounded-lg text-slate-200 text-sm transition-all flex items-center justify-between group/item"
                        >
                          <span className="font-medium group-hover/item:text-white transition-colors">{f.name}</span>
                          <span className="text-xs font-bold px-2 py-1 rounded bg-slate-800 text-slate-400 group-hover/item:bg-primary-500/30 group-hover/item:text-primary-300 transition-all uppercase tracking-tighter">
                            {f.caloriesPer100g || f.caloriesPerUnit} kcal
                          </span>
                        </button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="relative z-10">
              <label className="block text-sm font-semibold text-slate-400 mb-3 uppercase tracking-wider">Quantity (grams / units)</label>
              <div className="relative group">
                <Zap className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 group-focus-within:text-amber-400 transition-colors" />
                <input 
                  type="number" 
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="input-field w-full pl-12 pr-4 py-3 text-lg"
                  placeholder="e.g. 150 or 2"
                  required
                />
              </div>
            </div>

            <button type="submit" className="btn-primary w-full py-4 text-lg flex items-center justify-center gap-3 shadow-primary-500/10 group">
              <Plus className="w-6 h-6 group-hover:rotate-90 transition-transform" />
              Add to Daily Log
            </button>
          </form>
        </section>

        {/* Daily Log */}
        <section>
          <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary-500/20 flex items-center justify-center">
              <Utensils className="w-5 h-5 text-primary-400" />
            </div>
            Today's Log
          </h2>
          <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
            <AnimatePresence initial={false}>
              {logs.length === 0 ? (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center py-12 glass-card"
                >
                  <Utensils className="w-12 h-12 text-slate-700 mx-auto mb-4" />
                  <p className="text-slate-500">No foods logged yet for today.</p>
                </motion.div>
              ) : (
                logs.map((log) => (
                  <motion.div
                    key={log.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="glass-card p-4 flex items-center justify-between group"
                  >
                    <div>
                      <h3 className="font-bold text-white">{log.name}</h3>
                      <p className="text-sm text-slate-500">
                        {log.quantity} {isNaN(log.quantity) ? '' : 'g'} • {log.timestamp}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <div className="text-lg font-bold text-primary-400">{log.calories}</div>
                        <div className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">kcal</div>
                      </div>
                      <button 
                        onClick={() => removeLog(log.id)}
                        className="btn-danger opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </div>
        </section>
      </div>
    </div>
  );
}
