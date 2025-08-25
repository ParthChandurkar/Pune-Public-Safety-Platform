

import React from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, BarChart, Bar } from 'recharts';
import { CrimeData, CrimeCategory, ShapFeature } from '../types';
import { Card } from './Common';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#AF19FF'];
const RADIAN = Math.PI / 180;

const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    return (
        <text x={x} y={y} fill="white" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central">
            {`${(percent * 100).toFixed(0)}%`}
        </text>
    );
};

interface CrimeCategoryChartProps {
    data: CrimeData[];
    title?: string;
}

export const CrimeCategoryChart: React.FC<CrimeCategoryChartProps> = ({ data, title }) => {
    const categoryTotals = data.reduce((acc, monthData) => {
        for (const category in monthData.category_counts) {
            acc[category as CrimeCategory] = (acc[category as CrimeCategory] || 0) + monthData.category_counts[category as CrimeCategory];
        }
        return acc;
    }, {} as Record<CrimeCategory, number>);

    const chartData = Object.entries(categoryTotals).map(([name, value]) => ({ name, value }));

    return (
        <Card>
            <h3 className="text-lg font-semibold text-neutral-100 mb-4">{title || 'Crime by Category (Last 12 Months)'}</h3>
            <div style={{ width: '100%', height: 300 }}>
                <ResponsiveContainer>
                    <PieChart>
                        <Pie
                            data={chartData}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            label={renderCustomizedLabel}
                            outerRadius={120}
                            fill="#8884d8"
                            dataKey="value"
                        >
                            {chartData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155' }} />
                        <Legend formatter={(value) => <span className="text-neutral-300">{value}</span>} />
                    </PieChart>
                </ResponsiveContainer>
            </div>
        </Card>
    );
};

interface MonthlyTrendChartProps {
    data: CrimeData[];
    title?: string;
}

export const MonthlyTrendChart: React.FC<MonthlyTrendChartProps> = ({ data, title }) => {
    const chartData = data.map(d => ({
        month: new Date(d.month).toLocaleString('default', { month: 'short', year: '2-digit' }),
        total: Object.values(d.category_counts).reduce((sum, count) => sum + count, 0)
    }));
    
    return (
         <Card>
            <h3 className="text-lg font-semibold text-neutral-100 mb-4">{title || 'Monthly Crime Trend'}</h3>
            <div style={{ width: '100%', height: 300 }}>
                <ResponsiveContainer>
                    <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                        <XAxis dataKey="month" tick={{ fill: '#94a3b8' }} />
                        <YAxis tick={{ fill: '#94a3b8' }} />
                        <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155' }} />
                        <Legend formatter={(value) => <span className="text-neutral-300">{value}</span>} />
                        <Line type="monotone" dataKey="total" name="Total Crimes" stroke="#8884d8" activeDot={{ r: 8 }} />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </Card>
    );
};


interface YoYComparisonChartProps {
  data: CrimeData[];
}

export const YoYComparisonChart: React.FC<YoYComparisonChartProps> = ({ data }) => {
  const thisYearData = data.slice(-12);
  const thisYearTotal = thisYearData.reduce((sum, month) => sum + Object.values(month.category_counts).reduce((a, b) => a + b, 0), 0);
  
  // Fake last year data for comparison
  const lastYearTotal = Math.floor(thisYearTotal * 0.85);

  const chartData = [
    { name: 'Last Year (To Date)', crimes: lastYearTotal },
    { name: 'This Year (To Date)', crimes: thisYearTotal },
  ];

  return (
    <Card>
        <h3 className="text-lg font-semibold text-neutral-100 mb-4">Year-over-Year Comparison</h3>
        <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
                <BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis type="number" tick={{ fill: '#94a3b8' }} />
                    <YAxis type="category" dataKey="name" width={120} tick={{ fill: '#94a3b8' }}/>
                    <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155' }} />
                    <Bar dataKey="crimes" fill="#82ca9d" />
                </BarChart>
            </ResponsiveContainer>
        </div>
    </Card>
  );
};

interface ShapExplanationChartProps {
    data: ShapFeature[];
}

export const ShapExplanationChart: React.FC<ShapExplanationChartProps> = ({ data }) => {
    return (
        <Card>
            <h3 className="text-lg font-semibold text-neutral-100 mb-2">Prediction Feature Importance</h3>
            <p className="text-sm text-neutral-400 mb-4">SHAP values showing the impact of each factor. Red increases predicted crime, Green decreases it.</p>
            <div style={{ width: '100%', height: 300 }}>
                <ResponsiveContainer>
                    <BarChart data={data} layout="vertical" margin={{ top: 5, right: 20, left: 120, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                        <XAxis type="number" tick={{ fill: '#94a3b8' }} />
                        <YAxis type="category" dataKey="feature" width={150} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                        <Tooltip formatter={(value: number) => value.toFixed(2)} contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155' }} />
                        <Bar dataKey="contribution" name="Contribution to Prediction">
                            {data.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.contribution > 0 ? 'rgba(239, 68, 68, 0.7)' : 'rgba(34, 197, 94, 0.7)'} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </Card>
    );
};