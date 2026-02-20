
import React from 'react';
import { Lead, LeadStatus } from '../types';
import { ExternalLink, CheckCircle2, XCircle, Clock, Send, ShieldCheck } from 'lucide-react';

interface LeadCardProps {
  lead: Lead;
  onApprove?: (id: string) => void;
  onReject?: (id: string) => void;
  onSelect?: (lead: Lead) => void;
}

const LeadCard: React.FC<LeadCardProps> = ({ lead, onApprove, onReject, onSelect }) => {
  const getStatusIcon = (status: LeadStatus) => {
    switch (status) {
      case LeadStatus.QUEUED: return <Clock className="w-4 h-4 text-amber-500" />;
      case LeadStatus.APPROVED: return <CheckCircle2 className="w-4 h-4 text-emerald-500" />;
      case LeadStatus.REJECTED: return <XCircle className="w-4 h-4 text-rose-500" />;
      case LeadStatus.SENT: return <Send className="w-4 h-4 text-blue-500" />;
      default: return <Clock className="w-4 h-4 text-slate-400" />;
    }
  };

  const scoreColor = (score?: number) => {
    if (!score) return 'bg-slate-100 text-slate-400';
    if (score >= 80) return 'bg-emerald-100 text-emerald-700';
    if (score >= 60) return 'bg-amber-100 text-amber-700';
    return 'bg-rose-100 text-rose-700';
  };

  return (
    <div 
      onClick={() => onSelect?.(lead)}
      className="bg-white border border-slate-200 rounded-xl p-5 hover:border-blue-400 transition-all cursor-pointer group shadow-sm hover:shadow-md"
    >
      <div className="flex justify-between items-start mb-3">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 font-bold overflow-hidden">
             <img src={`https://picsum.photos/seed/${lead.id}/100/100`} alt={lead.name} />
          </div>
          <div>
            <h3 className="font-semibold text-slate-900 flex items-center gap-2">
              {lead.name}
              <a href={lead.linkedInUrl} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>
                <ExternalLink className="w-3 h-3 text-slate-400 hover:text-blue-600" />
              </a>
            </h3>
            <p className="text-sm text-slate-500">{lead.title} @ {lead.company}</p>
          </div>
        </div>
        <div className={`px-2.5 py-1 rounded-full text-xs font-bold ${scoreColor(lead.score)}`}>
          {lead.score || '--'}/100
        </div>
      </div>

      <div className="mb-4">
        <p className="text-sm text-slate-600 line-clamp-2 italic">
          "{lead.recentActivity || 'No recent activity detected'}"
        </p>
      </div>

      <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-50">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-500 uppercase tracking-wider">
          {getStatusIcon(lead.status)}
          {lead.status}
        </div>
        
        {lead.status === LeadStatus.QUEUED && (
          <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
            <button 
              onClick={() => onReject?.(lead.id)}
              className="p-1.5 rounded-lg border border-slate-200 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
            >
              <XCircle className="w-5 h-5" />
            </button>
            <button 
              onClick={() => onApprove?.(lead.id)}
              className="p-1.5 rounded-lg border border-slate-200 text-slate-400 hover:bg-emerald-50 hover:text-emerald-600 transition-colors"
            >
              <CheckCircle2 className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default LeadCard;
