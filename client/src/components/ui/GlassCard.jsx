const GlassCard = ({ children, className = "" }) => {
  return (
    <div className={`bg-slate-900/50 backdrop-blur-xl border border-slate-800 rounded-3xl p-6 transition-all hover:border-blue-500/30 ${className}`}>
      {children}
    </div>
  );
};

export default GlassCard;
