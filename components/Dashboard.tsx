
import React, { useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { Transaction, TransactionType, OwnerType } from '../types';
import SummaryCard from './SummaryCard';

interface DashboardProps {
  transactions: Transaction[];
  partnerAName: string;
  partnerBName: string;
  selectedMonth: string; // YYYY-MM
}

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4'];

const Dashboard: React.FC<DashboardProps> = ({ transactions, partnerAName, partnerBName, selectedMonth }) => {
  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => t.date.startsWith(selectedMonth));
  }, [transactions, selectedMonth]);

  const stats = useMemo(() => {
    const incomes = filteredTransactions.filter(t => t.type === TransactionType.INCOME);
    const expenses = filteredTransactions.filter(t => t.type === TransactionType.EXPENSE);

    const totalIncome = incomes.reduce((acc, t) => acc + t.amount, 0);
    const totalExpense = expenses.reduce((acc, t) => acc + t.amount, 0);
    
    const categoryData = expenses.reduce((acc: any, t) => {
      const existing = acc.find((item: any) => item.name === t.category);
      if (existing) {
        existing.value += t.amount;
      } else {
        acc.push({ name: t.category, value: t.amount });
      }
      return acc;
    }, []);

    return { totalIncome, totalExpense, balance: totalIncome - totalExpense, categoryData };
  }, [filteredTransactions]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3">
        <SummaryCard 
          title="Receitas" 
          amount={stats.totalIncome} 
          colorClass="bg-emerald-50 text-emerald-600"
          icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>}
        />
        <SummaryCard 
          title="Despesas" 
          amount={stats.totalExpense} 
          colorClass="bg-rose-50 text-rose-600"
          icon={<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>}
        />
        <div className={`p-4 rounded-2xl border flex justify-between items-center ${stats.balance >= 0 ? 'bg-indigo-600 text-white border-indigo-700' : 'bg-rose-600 text-white border-rose-700'}`}>
           <div>
             <p className="text-xs opacity-80 font-medium">Saldo do Mês</p>
             <p className="text-xl font-bold">R$ {stats.balance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</p>
           </div>
           <svg className="w-8 h-8 opacity-40" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"></path></svg>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <h3 className="text-sm font-bold mb-4 text-slate-800 uppercase tracking-tight">Gastos por Categoria</h3>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={stats.categoryData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {stats.categoryData.map((entry: any, index: number) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip 
                formatter={(value: number) => `R$ ${value.toFixed(2)}`}
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2">
          {stats.categoryData.map((item: any, index: number) => (
            <div key={item.name} className="flex items-center space-x-2 text-xs">
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
              <span className="text-slate-500 truncate">{item.name}</span>
              <span className="font-bold text-slate-700">R${item.value.toFixed(0)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
