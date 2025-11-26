import React from 'react';
import { CreditCard as CardIcon, Calendar, TrendingUp, AlertCircle, Plus, MoreHorizontal } from 'lucide-react';
import { CreditCard } from '../types';

const mockCards: CreditCard[] = [
  {
    id: 'card-1',
    name: 'Nubank Platinum',
    last4Digits: '8829',
    closingDay: 25,
    dueDay: 5,
    limit: 15000,
    color: 'bg-purple-600',
  },
  {
    id: 'card-2',
    name: 'XP Visa Infinite',
    last4Digits: '1094',
    closingDay: 10,
    dueDay: 18,
    limit: 45000,
    color: 'bg-black',
  },
];

const CardsView: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Wallet & Limits</h2>
          <p className="text-muted-foreground">Manage your credit cards and spending limits.</p>
        </div>
        <button className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-md text-sm font-medium hover:bg-primary/90 transition-colors">
          <Plus className="w-4 h-4" />
          Add New Card
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {mockCards.map((card) => {
          // Mock usage data
          const used = Math.floor(Math.random() * (card.limit * 0.6));
          const available = card.limit - used;
          const percentage = (used / card.limit) * 100;

          return (
            <div key={card.id} className="bg-card border border-border rounded-xl shadow-sm overflow-hidden flex flex-col">
              {/* Card Visual */}
              <div className={`${card.color} p-6 text-white relative overflow-hidden`}>
                <div className="absolute top-0 right-0 p-4 opacity-20">
                  <CardIcon className="w-24 h-24 transform rotate-12 translate-x-4 -translate-y-4" />
                </div>
                <div className="relative z-10 flex justify-between items-start mb-8">
                  <div className="w-10 h-6 bg-yellow-400/80 rounded-sm"></div>
                  <span className="font-mono text-lg tracking-widest">**** {card.last4Digits}</span>
                </div>
                <div className="relative z-10">
                  <p className="text-xs opacity-75 uppercase tracking-wider mb-1">Card Holder</p>
                  <p className="font-medium tracking-wide">{card.name}</p>
                </div>
              </div>

              {/* Card Details */}
              <div className="p-6 space-y-6 flex-1">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-muted-foreground">Used Limit</span>
                    <span className="font-medium text-foreground">{percentage.toFixed(0)}%</span>
                  </div>
                  <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                    <div 
                      className={`h-full ${percentage > 80 ? 'bg-red-500' : 'bg-primary'}`} 
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between text-xs mt-2 font-medium">
                    <span className="text-foreground">R$ {used.toLocaleString('pt-BR')}</span>
                    <span className="text-muted-foreground">Limit: R$ {card.limit.toLocaleString('pt-BR')}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-secondary rounded-full text-secondary-foreground">
                      <Calendar className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Closing Day</p>
                      <p className="text-sm font-semibold">{card.closingDay}th</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-secondary rounded-full text-secondary-foreground">
                      <AlertCircle className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Due Day</p>
                      <p className="text-sm font-semibold">{card.dueDay}th</p>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="px-6 py-4 bg-muted/30 border-t border-border flex justify-between items-center">
                <button className="text-sm text-primary font-medium hover:underline">View Invoice</button>
                <button className="text-muted-foreground hover:text-foreground">
                  <MoreHorizontal className="w-5 h-5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CardsView;
