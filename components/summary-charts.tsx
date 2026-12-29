'use client'

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, Bar, BarChart, Cell } from 'recharts'

type DailyPoint = { label: string; tickets: number }
type CategoryPoint = { name: string; count: number }

export function VolumeChart({ data }: { data: DailyPoint[] }) {
  return <div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><AreaChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}><defs><linearGradient id="volumeFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--chart-blue)" stopOpacity={0.2} /><stop offset="100%" stopColor="var(--chart-blue)" stopOpacity={0.01} /></linearGradient></defs><CartesianGrid stroke="var(--chart-grid)" vertical={false} strokeDasharray="3 5" /><XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }} minTickGap={28} /><YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }} /><Tooltip contentStyle={{ border: '1px solid var(--border)', borderRadius: 10, background: 'var(--card)', color: 'var(--foreground)', fontSize: 12 }} labelStyle={{ color: 'var(--muted-foreground)' }} /><Area type="monotone" dataKey="tickets" stroke="var(--chart-blue)" strokeWidth={2.3} fill="url(#volumeFill)" activeDot={{ r: 4, strokeWidth: 0 }} /></AreaChart></ResponsiveContainer></div>
}

export function CategoryChart({ data }: { data: CategoryPoint[] }) {
  const chartData = data.slice(0, 6)
  return <div className="category-chart-wrap"><ResponsiveContainer width="100%" height={Math.max(150, chartData.length * 35)}><BarChart data={chartData} layout="vertical" margin={{ top: 2, right: 24, left: 4, bottom: 0 }}><XAxis type="number" hide /><YAxis type="category" dataKey="name" width={130} tickLine={false} axisLine={false} tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }} /><Tooltip cursor={{ fill: 'var(--chart-grid)', opacity: 0.5 }} contentStyle={{ border: '1px solid var(--border)', borderRadius: 10, background: 'var(--card)', color: 'var(--foreground)', fontSize: 12 }} /><Bar dataKey="count" radius={[0, 5, 5, 0]} barSize={12}><Cell fill="var(--chart-blue)" /><Cell fill="var(--chart-slate)" /><Cell fill="var(--chart-soft)" /><Cell fill="var(--chart-slate)" /><Cell fill="var(--chart-soft)" /><Cell fill="var(--chart-blue)" /></Bar></BarChart></ResponsiveContainer></div>
}
