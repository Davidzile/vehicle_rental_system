"use client";
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, Legend } from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

const data = [
  { name: "Week 1", Truck: 400, Agri: 240, Const: 200 },
  { name: "Week 2", Truck: 300, Agri: 139, Const: 221 },
  { name: "Week 3", Truck: 200, Agri: 580, Const: 229 },
  { name: "Week 4", Truck: 278, Agri: 390, Const: 200 },
];

export function RentalsChart() {
  return (
    <Card className="lg:col-span-2 w-full border-none shadow-sm bg-white dark:bg-slate-900 border-b-2 border-orange-600">
      <CardHeader>
        <CardTitle className="text-lg font-bold">Rentals by Category</CardTitle>
        <CardDescription className="text-[10px] font-bold uppercase tracking-wider">
          Inventory turnover over the last 30 days
        </CardDescription>
      </CardHeader>
      <CardContent className="h-75 w-full pt-4">
        <ResponsiveContainer width="100%" aspect={0}>
          <BarChart data={data}>
            <XAxis 
              dataKey="name" 
              fontSize={10} 
              fontWeight="bold" 
              axisLine={false} 
              tickLine={false} 
            />
            <Tooltip 
              cursor={{ fill: '#f8fafc' }}
              contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
            />
            <Bar dataKey="Truck" fill="#ea580c" radius={[4, 4, 0, 0]} barSize={20} />
            <Bar dataKey="Agri" fill="#94a3b8" radius={[4, 4, 0, 0]} barSize={20} />
            <Bar dataKey="Const" fill="#1e293b" radius={[4, 4, 0, 0]} barSize={20} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}