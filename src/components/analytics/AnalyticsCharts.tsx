"use client";

import {
    PieChart,
    Pie,
    Cell,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Legend,
} from "recharts";
import { formatCurrency } from "@/lib/utils";

type CategoryData = { name: string; value: number; color: string };
type OutflowData = { name: string; value: number; color: string };
type MonthlyData = { month: string; subscriptions: number; emis: number; creditCards: number };

const CATEGORY_COLORS: Record<string, string> = {
    Streaming: "#6366f1",
    Software: "#8b5cf6",
    Cloud: "#06b6d4",
    Telecom: "#f59e0b",
    Insurance: "#10b981",
    Fitness: "#ef4444",
    News: "#ec4899",
    Finance: "#14b8a6",
    Gaming: "#f97316",
    Education: "#3b82f6",
    Other: "#94a3b8",
};

const OUTFLOW_COLORS = ["#6366f1", "#f59e0b", "#8b5cf6"];

function CustomTooltip({ active, payload }: { active?: boolean; payload?: Array<{ name: string; value: number; payload?: { color?: string } }> }) {
    if (!active || !payload || !payload.length) return null;
    return (
        <div className="rounded-lg border bg-card p-3 shadow-md text-sm">
            {payload.map((p, i) => (
                <div key={i} className="flex items-center gap-2">
                    <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: p.payload?.color || OUTFLOW_COLORS[i] }}
                    />
                    <span className="text-muted-foreground">{p.name}:</span>
                    <span className="font-semibold">{formatCurrency(p.value)}</span>
                </div>
            ))}
        </div>
    );
}

export function AnalyticsCharts({
    categoryData,
    outflowData,
    monthlyData,
}: {
    categoryData: CategoryData[];
    outflowData: OutflowData[];
    monthlyData: MonthlyData[];
}) {
    return (
        <div className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
                {/* Spending by Category - Pie */}
                <div className="rounded-xl border bg-card p-5 shadow-sm">
                    <h2 className="font-semibold mb-1">Spending by Category</h2>
                    <p className="text-xs text-muted-foreground mb-4">
                        Monthly subscription cost breakdown
                    </p>

                    {categoryData.length === 0 ? (
                        <div className="h-64 flex items-center justify-center text-muted-foreground text-sm">
                            No subscription data
                        </div>
                    ) : (
                        <ResponsiveContainer width="100%" height={280}>
                            <PieChart>
                                <Pie
                                    data={categoryData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={65}
                                    outerRadius={100}
                                    paddingAngle={3}
                                    dataKey="value"
                                    nameKey="name"
                                    stroke="none"
                                >
                                    {categoryData.map((entry, i) => (
                                        <Cell key={`cat-${i}`} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Tooltip content={<CustomTooltip />} />
                                <Legend
                                    formatter={(value) => (
                                        <span className="text-xs text-foreground">{value}</span>
                                    )}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    )}
                </div>

                {/* Outflow Split - Donut */}
                <div className="rounded-xl border bg-card p-5 shadow-sm">
                    <h2 className="font-semibold mb-1">Outflow Breakdown</h2>
                    <p className="text-xs text-muted-foreground mb-4">
                        Subscriptions vs Loans vs Credit Cards
                    </p>

                    {outflowData.every((d) => d.value === 0) ? (
                        <div className="h-64 flex items-center justify-center text-muted-foreground text-sm">
                            No outflow data
                        </div>
                    ) : (
                        <ResponsiveContainer width="100%" height={280}>
                            <PieChart>
                                <Pie
                                    data={outflowData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={70}
                                    outerRadius={100}
                                    paddingAngle={4}
                                    dataKey="value"
                                    nameKey="name"
                                    stroke="none"
                                >
                                    {outflowData.map((entry, i) => (
                                        <Cell key={`out-${i}`} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Tooltip content={<CustomTooltip />} />
                                <Legend
                                    formatter={(value) => (
                                        <span className="text-xs text-foreground">{value}</span>
                                    )}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    )}
                </div>
            </div>

            {/* Monthly Trend - Bar Chart */}
            <div className="rounded-xl border bg-card p-5 shadow-sm">
                <h2 className="font-semibold mb-1">Monthly Outflow Trend</h2>
                <p className="text-xs text-muted-foreground mb-4">
                    Projected monthly outflow over the next 12 months
                </p>

                <ResponsiveContainer width="100%" height={320}>
                    <BarChart data={monthlyData} barCategoryGap="15%">
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                        <XAxis
                            dataKey="month"
                            tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                            tickLine={false}
                            axisLine={false}
                        />
                        <YAxis
                            tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                            tickLine={false}
                            axisLine={false}
                            tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`}
                        />
                        <Tooltip
                            content={({ active, payload, label }) => {
                                if (!active || !payload) return null;
                                return (
                                    <div className="rounded-lg border bg-card p-3 shadow-md text-sm">
                                        <p className="font-medium mb-1">{label}</p>
                                        {payload.map((p, i) => (
                                            <div key={i} className="flex items-center gap-2">
                                                <span
                                                    className="h-2.5 w-2.5 rounded-full"
                                                    style={{ backgroundColor: p.color }}
                                                />
                                                <span className="text-muted-foreground">{p.name}:</span>
                                                <span className="font-semibold">
                                                    {formatCurrency(p.value as number)}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                );
                            }}
                        />
                        <Legend
                            formatter={(value) => (
                                <span className="text-xs text-foreground">{value}</span>
                            )}
                        />
                        <Bar
                            dataKey="subscriptions"
                            name="Subscriptions"
                            fill="#6366f1"
                            radius={[4, 4, 0, 0]}
                            stackId="stack"
                        />
                        <Bar
                            dataKey="emis"
                            name="Loan EMIs"
                            fill="#f59e0b"
                            radius={[0, 0, 0, 0]}
                            stackId="stack"
                        />
                        <Bar
                            dataKey="creditCards"
                            name="Credit Cards"
                            fill="#8b5cf6"
                            radius={[4, 4, 0, 0]}
                            stackId="stack"
                        />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}
