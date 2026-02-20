
import React, { useState, useEffect, useCallback } from 'react';
import { Lead, LeadStatus, OutreachCampaign, DashboardStats } from './types';
import { geminiService } from './services/geminiService';
import Dashboard from './components/Dashboard';
import LeadCard from './components/LeadCard';
import { LayoutDashboard, Users, Inbox, Settings, Plus, Loader2, Sparkles, Filter, CheckCircle, XCircle, MessageSquare } from 'lucide-react';

const INITIAL_CAMPAIGN: OutreachCampaign = {
  id: 'c1',
  name: 'Founder Led Growth 2024',
  targetIndustry: 'SaaS / AI',
  targetRoles: ['Founder', 'CEO', 'CTO', 'Product Manager'],
  tone: 'curious',
  valueProp: 'Helping B2B founders automate their lead research without losing the human touch.'
};

// Mock data generator for initial state
const generateMockLeads = (): Lead[] => [
  {
    id: 'l1',
    name: 'Sarah Chen',
    title: 'CTO',
    company: 'NexusAI',
    industry: 'Software Development',
    linkedInUrl: 'https://linkedin.com/in/sarahchen',
    location: 'San Francisco, CA',
    recentActivity: 'Just launched our new enterprise vector database! The scale we are seeing is incredible.',
    profileSummary: 'Building the future of AI infrastructure. Previously Google Cloud.',
    status: LeadStatus.QUEUED,
    score: 92,
    reasoning: 'Perfect industry fit and high intent shown through recent launch activity.',
    generatedMessage: "Hi Sarah, saw your post about the new enterprise vector database launch - massive congrats! The scaling challenges at that stage are intense. I work with B2B founders on lead research automation that maintains that human nuance you clearly value. Would love to hear your thoughts on AI infra trends sometime.",
    createdAt: new Date().toISOString()
  },
  {
    id: 'l2',
    name: 'Marcus Thorne',
    title: 'Head of Growth',
    company: 'LeadScale',
    industry: 'Marketing Tech',
    linkedInUrl: 'https://linkedin.com/in/marcusthorne',
    location: 'Austin, TX',
    recentActivity: 'Looking for better ways to qualify LinkedIn leads at scale. Rule-based automation is dead.',
    profileSummary: '10 years in B2B growth. Ex-Salesforce.',
    status: LeadStatus.QUEUED,
    score: 88,
    reasoning: 'Directly expressed pain point in recent activity matching our value prop.',
    generatedMessage: "Hey Marcus, your point about rule-based automation being dead really resonated. It's becoming so much harder to stand out. I'm building Nexus to solve exactly that - decision-based AI research for growth teams. Curious to see if our approach aligns with what you're looking for?",
    createdAt: new Date().toISOString()
  },
  {
    id: 'l3',
    name: 'James Wilson',
    title: 'VP Engineering',
    company: 'CloudFlow',
    industry: 'Cloud Computing',
    linkedInUrl: 'https://linkedin.com/in/jwilson',
    location: 'Seattle, WA',
    status: LeadStatus.QUALIFYING,
    createdAt: new Date().toISOString()
  }
];

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'inbox' | 'approval' | 'settings'>('dashboard');
  const [leads, setLeads] = useState<Lead[]>(generateMockLeads());
  const [campaign, setCampaign] = useState<OutreachCampaign>(INITIAL_CAMPAIGN);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const stats: DashboardStats = {
    totalLeads: leads.length,
    avgScore: Math.round(leads.filter(l => l.score).reduce((acc, l) => acc + (l.score || 0), 0) / (leads.filter(l => l.score).length || 1)),
    approvalRate: Math.round((leads.filter(l => l.status === LeadStatus.APPROVED || l.status === LeadStatus.SENT).length / (leads.length || 1)) * 100),
    messagesSent: leads.filter(l => l.status === LeadStatus.SENT).length
  };

  const handleQualifyLead = async (leadId: string) => {
    setIsProcessing(true);
    const lead = leads.find(l => l.id === leadId);
    if (!lead) return;

    try {
      const scoringResult = await geminiService.scoreLead(lead, campaign);
      const message = await geminiService.generateOutreach(lead, campaign);

      setLeads(prev => prev.map(l => 
        l.id === leadId ? {
          ...l,
          score: scoringResult.score,
          reasoning: scoringResult.reasoning,
          generatedMessage: message,
          status: LeadStatus.QUEUED
        } : l
      ));
    } finally {
      setIsProcessing(false);
    }
  };

  const handleApprove = (id: string) => {
    setLeads(prev => prev.map(l => l.id === id ? { ...l, status: LeadStatus.APPROVED } : l));
  };

  const handleReject = (id: string) => {
    setLeads(prev => prev.map(l => l.id === id ? { ...l, status: LeadStatus.REJECTED } : l));
  };

  const handleSend = (id: string) => {
    setLeads(prev => prev.map(l => l.id === id ? { ...l, status: LeadStatus.SENT } : l));
    if (selectedLead?.id === id) {
      setSelectedLead(prev => prev ? { ...prev, status: LeadStatus.SENT } : null);
    }
  };

  const handleImportCSV = () => {
    // Simulating file ingestion
    const newLead: Lead = {
      id: `l${Date.now()}`,
      name: 'Elena Rodriguez',
      title: 'Founder',
      company: 'Quantize',
      industry: 'FinTech',
      linkedInUrl: 'https://linkedin.com/in/erodriguez',
      location: 'New York, NY',
      status: LeadStatus.QUALIFYING,
      createdAt: new Date().toISOString()
    };
    setLeads(prev => [newLead, ...prev]);
    setActiveTab('inbox');
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col">
        <div className="p-6 border-b border-slate-100 flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-xl">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Nexus</h1>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
            { id: 'inbox', label: 'Lead Inbox', icon: Users },
            { id: 'approval', label: 'Approval Queue', icon: Inbox },
            { id: 'settings', label: 'Campaign Settings', icon: Settings },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as any)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                activeTab === item.id 
                  ? 'bg-blue-50 text-blue-700 font-semibold' 
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <item.icon className="w-5 h-5" />
              {item.label}
              {item.id === 'approval' && leads.filter(l => l.status === LeadStatus.QUEUED).length > 0 && (
                <span className="ml-auto bg-blue-600 text-white text-[10px] px-1.5 py-0.5 rounded-full">
                  {leads.filter(l => l.status === LeadStatus.QUEUED).length}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-100">
          <button 
            onClick={handleImportCSV}
            className="w-full bg-slate-900 text-white py-3 rounded-xl font-medium flex items-center justify-center gap-2 hover:bg-slate-800 transition-colors shadow-lg shadow-slate-200"
          >
            <Plus className="w-4 h-4" />
            Import Leads
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto flex flex-col">
        <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between sticky top-0 z-10">
          <h2 className="text-lg font-semibold text-slate-800 capitalize">{activeTab.replace('-', ' ')}</h2>
          <div className="flex items-center gap-4">
            <div className="px-3 py-1 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-full border border-emerald-100">
              Agent Active: {campaign.name}
            </div>
          </div>
        </header>

        <div className="p-8 max-w-7xl mx-auto w-full">
          {activeTab === 'dashboard' && <Dashboard stats={stats} leads={leads} />}

          {activeTab === 'inbox' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-slate-900">Recent Prospects</h3>
                <div className="flex gap-2">
                  <button className="flex items-center gap-2 px-3 py-1.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-600">
                    <Filter className="w-4 h-4" /> Filter
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {leads.filter(l => l.status === LeadStatus.QUALIFYING).map(lead => (
                  <div key={lead.id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-12 h-12 rounded-full bg-slate-100 overflow-hidden">
                        <img src={`https://picsum.photos/seed/${lead.id}/100/100`} alt={lead.name} />
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900">{lead.name}</h4>
                        <p className="text-sm text-slate-500">{lead.title}</p>
                      </div>
                    </div>
                    <p className="text-sm text-slate-600 mb-6 flex-1">
                      {lead.company} • {lead.location}
                    </p>
                    <button 
                      disabled={isProcessing}
                      onClick={() => handleQualifyLead(lead.id)}
                      className="w-full bg-blue-50 text-blue-700 py-2 rounded-lg font-semibold hover:bg-blue-100 transition-colors flex items-center justify-center gap-2"
                    >
                      {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                      AI Qualify
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'approval' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-1 space-y-4">
                <h3 className="text-lg font-bold text-slate-900 mb-4">Pending Review</h3>
                {leads.filter(l => l.status === LeadStatus.QUEUED).length === 0 ? (
                  <div className="bg-white p-8 rounded-2xl border border-dashed border-slate-300 text-center">
                    <p className="text-slate-500">Inbox is empty. AI Agent is idling.</p>
                  </div>
                ) : (
                  leads.filter(l => l.status === LeadStatus.QUEUED).map(lead => (
                    <LeadCard 
                      key={lead.id} 
                      lead={lead} 
                      onSelect={(l) => setSelectedLead(l)}
                      onApprove={handleApprove}
                      onReject={handleReject}
                    />
                  ))
                )}
              </div>

              <div className="lg:col-span-2">
                {selectedLead && selectedLead.status === LeadStatus.QUEUED ? (
                  <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-[700px]">
                    <div className="p-6 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                      <h3 className="font-bold text-slate-900 uppercase tracking-tight text-sm">Human-in-the-Loop Approval</h3>
                      <div className="flex gap-3">
                         <button 
                          onClick={() => handleReject(selectedLead.id)}
                          className="px-4 py-2 rounded-xl border border-rose-200 text-rose-600 text-sm font-semibold hover:bg-rose-50"
                        >
                          Reject
                        </button>
                        <button 
                          onClick={() => handleSend(selectedLead.id)}
                          className="px-6 py-2 rounded-xl bg-blue-600 text-white text-sm font-bold shadow-lg shadow-blue-100 hover:bg-blue-700"
                        >
                          Approve & Send
                        </button>
                      </div>
                    </div>
                    
                    <div className="flex-1 overflow-y-auto p-8 space-y-8">
                      {/* AI Decision Header */}
                      <section>
                        <div className="flex items-center gap-2 text-blue-600 font-bold text-xs uppercase mb-4">
                          <Sparkles className="w-3 h-3" />
                          AI Decision Engine Reasoning
                        </div>
                        <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100">
                          <div className="flex items-center gap-2 mb-2">
                             <div className="text-3xl font-black text-blue-700">{selectedLead.score}</div>
                             <div className="text-xs font-semibold text-blue-500">MATCH SCORE</div>
                          </div>
                          <p className="text-slate-700 leading-relaxed italic">
                            "{selectedLead.reasoning}"
                          </p>
                        </div>
                      </section>

                      {/* Message Editor */}
                      <section>
                        <div className="flex items-center gap-2 text-slate-500 font-bold text-xs uppercase mb-4">
                          <MessageSquare className="w-3 h-3" />
                          Generated Outreach Message
                        </div>
                        <div className="p-1 bg-slate-100 rounded-2xl">
                          <textarea 
                            className="w-full h-48 bg-white rounded-xl border-none p-6 text-slate-800 leading-relaxed focus:ring-2 focus:ring-blue-500"
                            value={selectedLead.generatedMessage}
                            onChange={(e) => {
                              const val = e.target.value;
                              setLeads(prev => prev.map(l => l.id === selectedLead.id ? {...l, generatedMessage: val} : l));
                              setSelectedLead(prev => prev ? {...prev, generatedMessage: val} : null);
                            }}
                          />
                        </div>
                        <p className="mt-3 text-xs text-slate-400">
                          Edit the message above before sending. AI handles the research, you handle the final touch.
                        </p>
                      </section>
                    </div>
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center p-12 bg-slate-100/50 rounded-2xl border-2 border-dashed border-slate-200">
                    <div className="bg-white p-4 rounded-full shadow-sm mb-4">
                      <Inbox className="w-12 h-12 text-slate-300" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-800">Select a lead for review</h3>
                    <p className="text-slate-500 max-w-xs mt-2">
                      Nexus will show the AI analysis and generated draft here for your approval.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="max-w-3xl mx-auto space-y-8">
              <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
                <h3 className="text-xl font-bold text-slate-900 mb-6">Targeting & Strategy</h3>
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Campaign Name</label>
                    <input 
                      type="text" 
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:outline-none" 
                      value={campaign.name}
                      onChange={(e) => setCampaign({...campaign, name: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Target Industries</label>
                    <input 
                      type="text" 
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:outline-none" 
                      value={campaign.targetIndustry}
                      onChange={(e) => setCampaign({...campaign, targetIndustry: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Outreach Tone</label>
                    <div className="grid grid-cols-4 gap-2">
                      {['professional', 'casual', 'curious', 'helpful'].map((t) => (
                        <button 
                          key={t}
                          onClick={() => setCampaign({...campaign, tone: t as any})}
                          className={`py-2 rounded-lg text-sm font-medium capitalize border transition-all ${
                            campaign.tone === t 
                            ? 'bg-blue-600 text-white border-blue-600' 
                            : 'bg-white text-slate-600 border-slate-200 hover:border-blue-400'
                          }`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Core Value Proposition</label>
                    <textarea 
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 focus:outline-none h-32" 
                      value={campaign.valueProp}
                      onChange={(e) => setCampaign({...campaign, valueProp: e.target.value})}
                    />
                  </div>
                </div>
              </div>

              <div className="bg-slate-900 p-8 rounded-2xl text-white">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-blue-500 rounded-lg">
                    <Sparkles className="w-5 h-5 text-white" />
                  </div>
                  <h4 className="text-lg font-bold">Automation Logic</h4>
                </div>
                <p className="text-slate-400 text-sm mb-6 leading-relaxed">
                  Nexus uses Gemini-3-Pro-Preview to analyze intent signals from LinkedIn posts. Unlike simple keywords, it understands context (e.g., distinguishing between "launching a product" and "hiring for product").
                </p>
                <div className="flex gap-4">
                  <div className="flex-1 p-4 bg-slate-800 rounded-xl border border-slate-700">
                    <div className="text-xs font-bold text-slate-500 uppercase mb-2">Qualification</div>
                    <div className="text-emerald-400 font-semibold">Decision-Based</div>
                  </div>
                  <div className="flex-1 p-4 bg-slate-800 rounded-xl border border-slate-700">
                    <div className="text-xs font-bold text-slate-500 uppercase mb-2">Safety</div>
                    <div className="text-blue-400 font-semibold">Human-in-Loop</div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Footer / Mobile Nav - sticky controls */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 p-2 flex justify-around">
         <button onClick={() => setActiveTab('dashboard')} className="p-3"><LayoutDashboard className="w-6 h-6" /></button>
         <button onClick={() => setActiveTab('inbox')} className="p-3"><Users className="w-6 h-6" /></button>
         <button onClick={() => setActiveTab('approval')} className="p-3 relative">
            <Inbox className="w-6 h-6" />
            {leads.filter(l => l.status === LeadStatus.QUEUED).length > 0 && (
              <span className="absolute top-2 right-2 bg-rose-500 w-2 h-2 rounded-full border-2 border-white"></span>
            )}
         </button>
      </div>
    </div>
  );
};

export default App;
