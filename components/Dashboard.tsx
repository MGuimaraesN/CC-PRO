import React, { useMemo } from 'react';
import { Transaction } from '../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';

interface Props {
  transactions: Transaction[];
  isLoading: boolean;
}

const Dashboard: React.FC<Props> = ({ transactions, isLoading }) => {
  const stats = useMemo(() => {
    if (!transactions.length) return { total: 0, openInvoice: 0 };
    
    // Simulate "Open Invoice" logic (Assuming closing day is 25th)
    const today = new Date();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();
    const closingDay = 25;

    let openInvoice = 0;
    let total = 0;

    transactions.forEach(t => {
      const tDate = new Date(t.date);
      total += t.amount;
      
      // If transaction is in current billing cycle
      if (
        (tDate.getMonth() === currentMonth && tDate.getDate() <= closingDay) ||
        (tDate.getMonth() === currentMonth - 1 && tDate.getDate() > closingDay)
      ) {
        if (tDate.getFullYear() === currentYear) {
           openInvoice += t.amount;
        }
      }
    });

    return { total, openInvoice };
  }, [transactions]);

  // Prepare chart data (Last 6 months)
  const chartData = useMemo(() => {
    const data: Record<string, number> = {};
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    transactions.forEach(t => {
      const d = new Date(t.date);
      const key = months[d.getMonth()];
      data[key] = (data[key] || 0) + t.amount;
    });

    return Object.keys(data).map(key => ({
      name: key,
      amount: data[key]
    })).slice(0, 6); // Mock slicing for demo
  }, [transactions]);

  if (isLoading) {
    return (
       <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          <div className="h-32 bg-muted/50 animate-pulse rounded-lg"></div>
          <div className="h-32 bg-muted/50 animate-pulse rounded-lg"></div>
       </div>
    );
  }

  return (
    <div className="space-y-6 mb-8">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-card p-6 rounded-lg border border-border shadow-sm">
          <p className="text-sm text-muted-foreground font-medium">Open Invoice (Current)</p>
          <h2 className="text-2xl font-bold text-foreground mt-2">
            R$ {stats.openInvoice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </h2>
          <div className="text-xs text-orange-500 mt-1 font-medium">Due in 5 days</div>
        </div>
        
        <div className="bg-card p-6 rounded-lg border border-border shadow-sm">
          <p className="text-sm text-muted-foreground font-medium">Total Spending (YTD)</p>
          <h2 className="text-2xl font-bold text-foreground mt-2">
            R$ {stats.total.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </h2>
          <div className="text-xs text-emerald-500 mt-1 font-medium">+12% vs last year</div>
        </div>

        <div className="bg-card p-6 rounded-lg border border-border shadow-sm">
           <p className="text-sm text-muted-foreground font-medium">Available Limit</p>
           <h2 className="text-2xl font-bold text-foreground mt-2">R$ 14,200.00</h2>
           <div className="w-full bg-secondary h-2 rounded-full mt-3 overflow-hidden">
             <div className="bg-primary h-full w-[65%]"></div>
           </div>
        </div>
      </div>

      {/* Chart */}
      <div className="bg-card p-6 rounded-lg border border-border shadow-sm">
        <h3 className="text-lg font-semibold mb-6">Spending Trends (Last 6 Months)</h3>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.1} vertical={false} />
              <XAxis 
                dataKey="name" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#888', fontSize: 12 }} 
                dy={10}
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#888', fontSize: 12 }}
                tickFormatter={(value) => `R$${value}`}
              />
              <Tooltip 
                cursor={{ fill: 'transparent' }}
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
              />
              <Bar dataKey="amount" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} maxBarSize={50} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;