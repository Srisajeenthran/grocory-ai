import { Search, Sparkles } from 'lucide-react';

const AISearchBar = ({ onSearch }) => {
  return (
    <div className="relative group flex-1">
      <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
        <Sparkles size={18} className="text-blue-500 animate-pulse-slow" />
      </div>
      <input 
        type="text" 
        onChange={(e) => onSearch(e.target.value)}
        placeholder="Try 'snacks under 100' or 'dairy items'..." 
        className="w-full bg-slate-900/50 backdrop-blur-md border border-slate-800 focus:border-blue-500/50 rounded-2xl py-4 pl-12 pr-4 outline-none transition-all placeholder:text-slate-600 text-lg"
      />
    </div>
  );
};

export default AISearchBar;
