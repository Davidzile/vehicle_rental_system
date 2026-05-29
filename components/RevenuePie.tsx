"use client";
import { PieChart, Pie, ResponsiveContainer, Tooltip } from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

const data = [
  { name: "Logistics", value: 45, fill: "#8d4f00" }, // Rename 'color' to 'fill'
  { name: "Agriculture", value: 30, fill: "#5b5f63" },
  { name: "Construction", value: 25, fill: "#ea580c" },
];

export function RevenueMixChart() {
  return (
    <Card className="border-none shadow-sm bg-white dark:bg-slate-900">
      <CardHeader>
        <CardTitle className="text-lg font-bold">Revenue Mix</CardTitle>
        <CardDescription className="text-[10px] font-bold uppercase">
          Category contribution to MTD
        </CardDescription>
      </CardHeader>
      <CardContent className="h-75 relative">
        <ResponsiveContainer width="100%" aspect={0}>
          <PieChart>
            <Pie
              data={data}
              innerRadius={70}
              outerRadius={90}
              paddingAngle={5}
              dataKey="value"
              stroke="none" 
            />
            <Tooltip 
              contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
            />
          </PieChart>
        </ResponsiveContainer>
        
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-2xl font-black text-slate-900 dark:text-white">$428k</span>
          <span className="text-[10px] uppercase font-bold opacity-40">Total</span>
        </div>
      </CardContent>
      
      <div className="px-6 pb-6 space-y-2">
        {data.map((item) => (
          <div key={item.name} className="flex justify-between items-center text-[11px] font-bold">
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full" style={{ backgroundColor: item.fill }} />
              <span className="text-slate-500 uppercase">{item.name}</span>
            </div>
            <span>{item.value}%</span>
          </div>
        ))}
      </div>
    </Card>
  );
}