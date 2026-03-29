import { Sparkles, ArrowRight } from 'lucide-react';
import GlassCard from '../ui/GlassCard';

const InsightCard = ({ title, text, action }) => {
  return (
    <GlassCard className="border-blue-500/20 bg-gradient-to-br from-blue-600/5 to-transparent h-full">
       <div className="flex items-center gap-2 text-blue-400 mb-3">
          <Sparkles size={16} />
          <span className="text-[10px] font-bold uppercase tracking-[0.2em]">{title}</span>
       </div>
       <p className="text-sm text-slate-300 leading-relaxed">{text}</p>
       {action && (
          <button className="mt-4 flex items-center gap-2 text-xs font-bold text-blue-400 hover:text-white transition-colors group">
            {action} <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
          </button>
       )}
    </GlassCard>
  );
};

export default InsightCard;
