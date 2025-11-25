import React, { useEffect, useState } from 'react';
import { LayoutDashboard, Receipt, PieChart, Settings, Bot, Wallet } from 'lucide-react';
import TransactionForm from './components/TransactionForm';
import Dashboard from './components/Dashboard';
import CardsView from './components/CardsView';
import SettingsView from './components/SettingsView';
import { getTransactions, createTransaction, CreateTransactionDTO } from './services/transactionService';
import { analyzeFinances } from './services/geminiService';
import { Transaction } from './types';

const App = () => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'transactions' | 'ai' | 'cards' | 'settings'>('dashboard');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  
  // AI State
  const [aiAnalysis, setAiAnalysis] = useState<string>('');
  const [analyzing, setAnalyzing] = useState(false);

  // Initial Data Fetch
  useEffect(() => {
    getTransactions().then((data) => {
      setTransactions(data);
      setLoading(false);
    });
  }, []);

  const handleCreateTransaction = async (data: CreateTransactionDTO) => {
    setSubmitting(true);
    try {
      // The service returns the new transactions (including installments)
      const newTransactions = await createTransaction(data);
      // Update local state to reflect changes immediately
      setTransactions(prev => [...newTransactions, ...prev]);
      
      // Switch to transaction list to see result
      setActiveTab('transactions');
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleAiAnalysis = async () => {
    setAnalyzing(true);
    const result = await analyzeFinances(transactions);
    setAiAnalysis(result);
    setAnalyzing(false);
  };

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Sidebar */}
      <aside className="w-64 border-r border-border hidden md:flex flex-col bg-card">
        <div className="p-6 border-b border-border">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-primary-foreground font-bold">
              CC
            </div>
            <span className="font-bold text-lg tracking-tight">Expense Pro</span>
          </div>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-md text-sm font-medium transition-colors ${activeTab === 'dashboard' ? 'bg-secondary text-secondary-foreground' : 'text-muted-foreground hover:bg-secondary/50'}`}
          >
            <LayoutDashboard className="w-5 h-5" />
            Dashboard
          </button>
          
          <button 
            onClick={() => setActiveTab('transactions')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-md text-sm font-medium transition-colors ${activeTab === 'transactions' ? 'bg-secondary text-secondary-foreground' : 'text-muted-foreground hover:bg-secondary/50'}`}
          >
            <Receipt className="w-5 h-5" />
            Transactions
          </button>

          <button 
            onClick={() => setActiveTab('ai')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-md text-sm font-medium transition-colors ${activeTab === 'ai' ? 'bg-secondary text-secondary-foreground' : 'text-muted-foreground hover:bg-secondary/50'}`}
          >
            <Bot className="w-5 h-5" />
            AI Advisor
          </button>

           <div className="pt-4 mt-4 border-t border-border">
            <p className="px-4 text-xs font-semibold text-muted-foreground mb-2">SETTINGS</p>
            <button 
              onClick={() => setActiveTab('cards')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-md text-sm font-medium transition-colors ${activeTab === 'cards' ? 'bg-secondary text-secondary-foreground' : 'text-muted-foreground hover:bg-secondary/50'}`}
            >
              <Wallet className="w-5 h-5" />
              Cards & Limits
            </button>
             <button 
              onClick={() => setActiveTab('settings')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-md text-sm font-medium transition-colors ${activeTab === 'settings' ? 'bg-secondary text-secondary-foreground' : 'text-muted-foreground hover:bg-secondary/50'}`}
             >
              <Settings className="w-5 h-5" />
              System Config
            </button>
          </div>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <header className="h-16 border-b border-border flex items-center justify-between px-6 bg-card sticky top-0 z-10">
          <h1 className="text-xl font-semibold capitalize">{activeTab.replace(/([A-Z])/g, ' $1').trim()}</h1>
          <div className="flex items-center gap-4">
            <div className="hidden md:flex flex-col items-end">
              <span className="text-sm font-medium">Senior Engineer</span>
              <span className="text-xs text-muted-foreground">Admin Access</span>
            </div>
            <div className="w-10 h-10 bg-gradient-to-br from-primary to-blue-600 rounded-full"></div>
          </div>
        </header>

        <div className="p-6 max-w-6xl mx-auto">
          {activeTab === 'dashboard' && (
            <>
              <Dashboard transactions={transactions} isLoading={loading} />
              <div className="mt-8">
                <TransactionForm onSubmit={handleCreateTransaction} isSubmitting={submitting} />
              </div>
            </>
          )}

          {activeTab === 'transactions' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-lg font-semibold">Recent Transactions</h2>
                <span className="text-sm text-muted-foreground">{transactions.length} records found</span>
              </div>
              
              <div className="bg-card rounded-lg border border-border shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-muted text-muted-foreground uppercase text-xs">
                      <tr>
                        <th className="px-6 py-3">Date</th>
                        <th className="px-6 py-3">Description</th>
                        <th className="px-6 py-3">Category</th>
                        <th className="px-6 py-3">Inst.</th>
                        <th className="px-6 py-3 text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {loading ? (
                        Array.from({ length: 5 }).map((_, i) => (
                          <tr key={i}>
                            <td className="px-6 py-4"><div className="h-4 w-24 bg-muted animate-pulse rounded"></div></td>
                            <td className="px-6 py-4"><div className="h-4 w-48 bg-muted animate-pulse rounded"></div></td>
                            <td className="px-6 py-4"><div className="h-4 w-20 bg-muted animate-pulse rounded"></div></td>
                            <td className="px-6 py-4"><div className="h-4 w-10 bg-muted animate-pulse rounded"></div></td>
                            <td className="px-6 py-4"><div className="h-4 w-24 bg-muted animate-pulse rounded ml-auto"></div></td>
                          </tr>
                        ))
                      ) : (
                        transactions.map((t) => (
                          <tr key={t.id} className="hover:bg-muted/50 transition-colors">
                            <td className="px-6 py-4 font-medium text-foreground">
                              {new Date(t.date).toLocaleDateString()}
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex flex-col">
                                <span>{t.description}</span>
                                {t.installmentGroupId && (
                                  <span className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">
                                    UUID: {t.installmentGroupId.slice(0, 8)}...
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300">
                                {t.category}
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              {t.isInstallment ? (
                                <span className="text-xs font-mono bg-secondary px-2 py-1 rounded">
                                  {t.installmentNumber}/{t.totalInstallments}
                                </span>
                              ) : (
                                <span className="text-xs text-muted-foreground">-</span>
                              )}
                            </td>
                            <td className="px-6 py-4 text-right font-medium text-red-500">
                              - R$ {t.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'ai' && (
            <div className="max-w-3xl mx-auto space-y-6">
              <div className="bg-gradient-to-r from-purple-900 to-indigo-900 rounded-lg p-8 text-white shadow-xl">
                <Bot className="w-12 h-12 mb-4" />
                <h2 className="text-2xl font-bold mb-2">Gemini Financial Advisor</h2>
                <p className="text-indigo-200 mb-6">
                  Use Google's Gemini 2.5 Flash to analyze your credit card patterns, detect anomalies, and suggest budget cuts.
                </p>
                <button 
                  onClick={handleAiAnalysis}
                  disabled={analyzing}
                  className="px-6 py-3 bg-white text-indigo-900 rounded-md font-bold hover:bg-indigo-50 transition-colors disabled:opacity-50"
                >
                  {analyzing ? 'Analyzing Data...' : 'Run Financial Analysis'}
                </button>
              </div>

              {aiAnalysis && (
                <div className="bg-card p-6 rounded-lg border border-border shadow-sm animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <h3 className="text-lg font-semibold mb-4 border-b border-border pb-2">Analysis Report</h3>
                  <div className="prose dark:prose-invert max-w-none text-sm leading-relaxed whitespace-pre-line">
                    {aiAnalysis}
                  </div>
                </div>
              )}
              
              {!process.env.API_KEY && (
                 <div className="p-4 bg-yellow-500/10 border border-yellow-500/50 rounded text-yellow-500 text-sm">
                   Note: To use the AI features, you must provide an API Key in the environment variables.
                 </div>
              )}
            </div>
          )}

          {activeTab === 'cards' && <CardsView />}
          
          {activeTab === 'settings' && <SettingsView />}
        </div>
      </main>
    </div>
  );
};

export default App;
