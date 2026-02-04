
import React, { useState } from 'react';
import { TransactionType, OwnerType, Transaction } from '../types';
import { CATEGORIES } from '../constants';

interface TransactionFormProps {
  onAdd: (transaction: Transaction) => void;
  partnerAName: string;
  partnerBName: string;
}

const TransactionForm: React.FC<TransactionFormProps> = ({ onAdd, partnerAName, partnerBName }) => {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [type, setType] = useState<TransactionType>(TransactionType.EXPENSE);
  const [owner, setOwner] = useState<OwnerType>(OwnerType.SHARED);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description || !amount) return;

    onAdd({
      id: Math.random().toString(36).substr(2, 9),
      description,
      amount: parseFloat(amount),
      category,
      type,
      owner,
      date
    });

    setDescription('');
    setAmount('');
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-5 rounded-3xl shadow-lg border border-slate-100 space-y-5">
      <h3 className="text-xl font-bold text-slate-900">Adicionar Gasto</h3>
      
      <div className="flex bg-slate-100 rounded-2xl p-1 mb-2">
        <button
          type="button"
          onClick={() => setType(TransactionType.EXPENSE)}
          className={`flex-1 py-3 text-sm font-bold rounded-xl transition-all ${type === TransactionType.EXPENSE ? 'bg-rose-500 text-white shadow-md' : 'text-slate-500'}`}
        >
          Despesa
        </button>
        <button
          type="button"
          onClick={() => setType(TransactionType.INCOME)}
          className={`flex-1 py-3 text-sm font-bold rounded-xl transition-all ${type === TransactionType.INCOME ? 'bg-emerald-500 text-white shadow-md' : 'text-slate-500'}`}
        >
          Receita
        </button>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-slate-400 uppercase mb-1 ml-1">Descrição</label>
          <input
            type="text"
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-4 py-3 rounded-2xl bg-slate-50 border-transparent focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all text-slate-900 font-medium"
            placeholder="Ex: Mercado"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-400 uppercase mb-1 ml-1">Valor</label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">R$</span>
            <input
              type="number"
              step="0.01"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full pl-11 pr-4 py-3 rounded-2xl bg-slate-50 border-transparent focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all text-slate-900 font-bold text-lg"
              placeholder="0,00"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase mb-1 ml-1">Categoria</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl bg-slate-50 border-transparent outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-medium"
            >
              {CATEGORIES.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase mb-1 ml-1">Responsável</label>
            <select
              value={owner}
              onChange={(e) => setOwner(e.target.value as OwnerType)}
              className="w-full px-4 py-3 rounded-2xl bg-slate-50 border-transparent outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-medium"
            >
              <option value={OwnerType.SHARED}>Nós dois</option>
              <option value={OwnerType.PARTNER_A}>{partnerAName}</option>
              <option value={OwnerType.PARTNER_B}>{partnerBName}</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-400 uppercase mb-1 ml-1">Data</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full px-4 py-3 rounded-2xl bg-slate-50 border-transparent outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-medium"
          />
        </div>
      </div>

      <button
        type="submit"
        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-4 rounded-2xl font-bold text-lg transition-all shadow-lg active:scale-[0.98]"
      >
        Salvar Registro
      </button>
    </form>
  );
};

export default TransactionForm;
