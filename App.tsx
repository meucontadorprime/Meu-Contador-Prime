
import React, { useState, useEffect } from 'react';
import { Transaction, CoupleSettings, OwnerType } from './types';
import { DEFAULT_SETTINGS } from './constants';
import Dashboard from './components/Dashboard';
import TransactionForm from './components/TransactionForm';
import { syncTransaction, requestNotificationPermission, notifyPartnerUpdate } from './services/syncService';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'add' | 'history' | 'settings'>('dashboard');
  const [selectedMonth, setSelectedMonth] = useState<string>(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  });

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('transactions_v3');
    return saved ? JSON.parse(saved) : [];
  });

  const [settings, setSettings] = useState<CoupleSettings>(() => {
    const saved = localStorage.getItem('couple_settings_v3');
    return saved ? JSON.parse(saved) : { ...DEFAULT_SETTINGS, sheetsUrl: '', syncEnabled: true };
  });

  useEffect(() => {
    localStorage.setItem('transactions_v3', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('couple_settings_v3', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    requestNotificationPermission();
  }, []);

  const addTransaction = async (newTransaction: Transaction) => {
    setTransactions(prev => [newTransaction, ...prev]);
    setActiveTab('dashboard');
    
    // Sincroniza e notifica o parceiro
    if (settings.syncEnabled && settings.sheetsUrl) {
      await syncTransaction(newTransaction, settings.sheetsUrl);
      // Em uma implementação real, o backend enviaria um push. 
      // Aqui simulamos a notificação para quem está cadastrando.
      notifyPartnerUpdate(newTransaction.description, newTransaction.amount);
    }
  };

  const deleteTransaction = (id: string) => {
    if(window.confirm("Deseja excluir esta transação?")) {
      setTransactions(prev => prev.filter(t => t.id !== id));
    }
  };

  const getOwnerName = (owner: OwnerType) => {
    switch(owner) {
      case OwnerType.PARTNER_A: return settings.partnerAName;
      case OwnerType.PARTNER_B: return settings.partnerBName;
      default: return 'Nós dois';
    }
  };

  const filteredTransactions = transactions.filter(t => t.date.startsWith(selectedMonth));

  return (
    <div className="min-h-screen bg-slate-50 max-w-md mx-auto relative flex flex-col h-screen overflow-hidden">
      {/* Header Mobile - Otimizado para APK */}
      <header className="bg-white px-6 pt-12 pb-4 border-b border-slate-100 flex-none shadow-sm">
        <div className="flex justify-between items-center mb-4">
          <div>
            <p className="text-[10px] font-extrabold text-indigo-400 uppercase tracking-widest">Finanças de</p>
            <h1 className="text-xl font-black text-slate-900 leading-tight">
              {settings.partnerAName} & {settings.partnerBName}
            </h1>
          </div>
          <button 
            onClick={() => setActiveTab('settings')}
            className={`p-2.5 rounded-2xl transition-all ${activeTab === 'settings' ? 'bg-indigo-600 text-white shadow-lg' : 'bg-slate-50 text-slate-400'}`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
          </button>
        </div>

        {/* Seletor de Mês Estilizado */}
        <div className="flex overflow-x-auto no-scrollbar space-x-2 pb-1">
          {[-2, -1, 0, 1].map(offset => {
            const date = new Date();
            date.setMonth(date.getMonth() + offset);
            const m = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
            const label = date.toLocaleString('pt-BR', { month: 'short', year: 'numeric' });
            return (
              <button
                key={m}
                onClick={() => setSelectedMonth(m)}
                className={`px-5 py-2 rounded-full text-[11px] font-extrabold whitespace-nowrap border transition-all ${selectedMonth === m ? 'bg-slate-900 text-white border-slate-900 shadow-md' : 'bg-white text-slate-400 border-slate-200'}`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </header>

      {/* Área de Conteúdo Scrollável */}
      <main className="flex-1 overflow-y-auto no-scrollbar px-5 py-6">
        <div className="animate-fade-in">
          {activeTab === 'dashboard' && (
            <Dashboard 
              transactions={transactions} 
              partnerAName={settings.partnerAName} 
              partnerBName={settings.partnerBName} 
              selectedMonth={selectedMonth}
            />
          )}

          {activeTab === 'add' && (
            <TransactionForm 
              onAdd={addTransaction} 
              partnerAName={settings.partnerAName} 
              partnerBName={settings.partnerBName} 
            />
          )}

          {activeTab === 'history' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between px-1">
                <h3 className="text-lg font-black text-slate-800">Registros</h3>
                <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-lg uppercase">
                  {new Date(selectedMonth + '-02').toLocaleString('pt-BR', { month: 'long' })}
                </span>
              </div>
              
              {filteredTransactions.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-[2.5rem] border border-dashed border-slate-200">
                  <p className="text-slate-300 font-bold text-sm italic">Nenhum registro encontrado.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredTransactions.map(t => (
                    <div key={t.id} className="bg-white p-4 rounded-[1.5rem] shadow-sm border border-slate-50 flex justify-between items-center active:bg-slate-50 transition-colors">
                      <div className="flex items-center space-x-4">
                        <div className={`w-10 h-10 rounded-2xl flex items-center justify-center font-black text-xs ${t.type === 'INCOME' ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}>
                          {t.category.charAt(0)}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 text-sm leading-tight">{t.description}</p>
                          <p className="text-[9px] text-slate-400 font-bold uppercase tracking-tighter">
                            {getOwnerName(t.owner)} • {t.date.split('-').reverse().join('/')}
                          </p>
                        </div>
                      </div>
                      <div className="text-right flex items-center space-x-3">
                        <p className={`font-black text-sm ${t.type === 'INCOME' ? 'text-emerald-600' : 'text-slate-900'}`}>
                          {t.type === 'INCOME' ? '+' : ''}R$ {t.amount.toFixed(2)}
                        </p>
                        <button onClick={() => deleteTransaction(t.id)} className="p-2 text-slate-200 hover:text-rose-500">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="space-y-6">
              <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-50 space-y-5">
                <h3 className="font-black text-slate-800 text-sm uppercase tracking-widest">Configuração</h3>
                <div className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase ml-2">Nomes do Casal</label>
                    <div className="grid grid-cols-2 gap-2">
                      <input 
                        className="w-full px-4 py-3 bg-slate-50 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 font-bold text-sm"
                        placeholder="Parceiro 1"
                        value={settings.partnerAName}
                        onChange={e => setSettings({...settings, partnerAName: e.target.value})}
                      />
                      <input 
                        className="w-full px-4 py-3 bg-slate-50 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 font-bold text-sm"
                        placeholder="Parceiro 2"
                        value={settings.partnerBName}
                        onChange={e => setSettings({...settings, partnerBName: e.target.value})}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-50 space-y-5">
                <h3 className="font-black text-slate-800 text-sm uppercase tracking-widest">Banco de Dados (Sheets)</h3>
                <input 
                  className="w-full px-4 py-3 bg-slate-50 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 text-[10px] font-mono"
                  placeholder="URL do Google Apps Script"
                  value={settings.sheetsUrl}
                  onChange={e => setSettings({...settings, sheetsUrl: e.target.value})}
                />
                <div className="flex items-center justify-between p-3 bg-slate-50 rounded-2xl">
                  <span className="text-xs font-bold text-slate-600 uppercase">Auto Sincronizar</span>
                  <button 
                    onClick={() => setSettings({...settings, syncEnabled: !settings.syncEnabled})}
                    className={`w-12 h-6 rounded-full transition-all relative ${settings.syncEnabled ? 'bg-emerald-500' : 'bg-slate-300'}`}
                  >
                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm transition-all ${settings.syncEnabled ? 'left-7' : 'left-1'}`}></div>
                  </button>
                </div>
              </div>

              <button 
                onClick={() => setActiveTab('dashboard')}
                className="w-full bg-slate-900 text-white py-5 rounded-[2rem] font-black text-sm uppercase tracking-widest shadow-xl active:scale-95 transition-transform"
              >
                Salvar e Voltar
              </button>
            </div>
          )}
        </div>
      </main>

      {/* Tab Bar Nativa Estilizada */}
      <nav className="flex-none bg-white border-t border-slate-100 px-8 pt-4 pb-8 z-30 flex justify-between items-center rounded-t-[3rem] shadow-[0_-10px_40px_rgba(0,0,0,0.03)]">
        <button 
          onClick={() => setActiveTab('dashboard')}
          className={`flex flex-col items-center space-y-1.5 transition-all ${activeTab === 'dashboard' ? 'text-indigo-600' : 'text-slate-300'}`}
        >
          <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>
          <span className="text-[9px] font-black uppercase tracking-tighter">Resumo</span>
        </button>
        
        <button 
          onClick={() => setActiveTab('add')}
          className={`-translate-y-8 w-16 h-16 bg-slate-900 rounded-[2rem] flex items-center justify-center text-white shadow-2xl active:scale-90 transition-all ${activeTab === 'add' ? 'ring-8 ring-indigo-50' : ''}`}
        >
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3.5" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path></svg>
        </button>

        <button 
          onClick={() => setActiveTab('history')}
          className={`flex flex-col items-center space-y-1.5 transition-all ${activeTab === 'history' ? 'text-indigo-600' : 'text-slate-300'}`}
        >
          <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M13 3H6c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V9l-7-6zm0 7V4.5l5.5 5.5H13z"/></svg>
          <span className="text-[9px] font-black uppercase tracking-tighter">Extrato</span>
        </button>
      </nav>
    </div>
  );
};

export default App;
