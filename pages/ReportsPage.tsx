
import React, { useState, useMemo, useEffect } from 'react';
import { Card } from '../components/ui/Card';
import { Download, TrendingUp, Users, Award, X, FileText, Code, Printer, Sparkles, Loader2, List, RefreshCw, ArrowUp, ArrowDown } from 'lucide-react';
import { useAppContext } from '../contexts/AppContext';
import { OrderType, OrderStatus, UserRole, User, Order } from '../types';
import { formatCurrency, formatDate } from '../utils';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { analyzeReport } from '../services/ai';
import { api } from '../services/api';

const TabButton: React.FC<{ active: boolean; onClick: () => void; children: React.ReactNode }> = ({ active, onClick, children }) => (
    <button
        onClick={onClick}
        className={`px-4 py-2 text-sm font-semibold rounded-t-lg border-b-2 transition-colors duration-200 ${active
            ? 'border-orange-500 text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-900/20'
            : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
            }`}
    >
        {children}
    </button>
);

const GeneralReportTab: React.FC<{ data: any }> = ({ data }) => {
    const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);

    if (!data) return null;
    const PIE_COLORS = ['#f97316', '#3b82f6', '#10b981', '#8b5cf6'];

    const handleAiAnalysis = async () => {
        setIsAnalyzing(true);
        const analysis = await analyzeReport(data);
        setAiAnalysis(analysis);
        setIsAnalyzing(false);
    }

    return (
        <div className="space-y-8 animate-fade-in-up">
            {/* AI Analysis Section */}
            <div className="flex justify-end">
                <button
                    onClick={handleAiAnalysis}
                    disabled={isAnalyzing}
                    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-lg hover:from-purple-700 hover:to-indigo-700 disabled:opacity-70 transition-all shadow-md transform hover:scale-105"
                >
                    {isAnalyzing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                    {isAnalyzing ? 'Analizando...' : 'Analizar con IA'}
                </button>
            </div>

            {aiAnalysis && (
                <div className="p-6 bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-lg animate-fade-in-down shadow-sm">
                    <h4 className="font-bold text-lg text-purple-800 dark:text-purple-300 mb-3 flex items-center gap-2">
                        <Sparkles className="h-5 w-5" /> Insights de Gemini
                    </h4>
                    <div className="whitespace-pre-wrap font-sans text-gray-800 dark:text-gray-200 text-sm leading-relaxed">
                        {aiAnalysis}
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card className="flex items-center border-l-4 border-green-500">
                    <div className="p-3 rounded-full mr-4 bg-green-100 dark:bg-green-900/30"><TrendingUp className="h-6 w-6 text-green-600 dark:text-green-400" /></div>
                    <div>
                        <p className="text-sm text-gray-500 dark:text-gray-400 uppercase font-semibold">Ingresos</p>
                        <p className="text-2xl font-bold text-gray-900 dark:text-white">{formatCurrency(data.totalRevenue)}</p>
                    </div>
                </Card>
                <Card className="flex items-center border-l-4 border-blue-500">
                    <div className="p-3 rounded-full mr-4 bg-blue-100 dark:bg-blue-900/30"><Users className="h-6 w-6 text-blue-600 dark:text-blue-400" /></div>
                    <div>
                        <p className="text-sm text-gray-500 dark:text-gray-400 uppercase font-semibold">Pedidos</p>
                        <p className="text-2xl font-bold text-gray-900 dark:text-white">{data.totalOrders}</p>
                    </div>
                </Card>
                <Card className="flex items-center border-l-4 border-orange-500">
                    <div className="p-3 rounded-full mr-4 bg-orange-100 dark:bg-orange-900/30"><Award className="h-6 w-6 text-orange-600 dark:text-orange-400" /></div>
                    <div>
                        <p className="text-sm text-gray-500 dark:text-gray-400 uppercase font-semibold">Ticket Prom.</p>
                        <p className="text-2xl font-bold text-gray-900 dark:text-white">{formatCurrency(data.avgOrderValue)}</p>
                    </div>
                </Card>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div>
                    <h3 className="text-lg font-semibold mb-4 text-gray-800 dark:text-gray-200">Ventas por Categoría</h3>
                    <div style={{ width: '100%', height: 300 }}>
                        <ResponsiveContainer>
                            <BarChart data={data.salesByCategory} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(128, 128, 128, 0.1)" />
                                <XAxis dataKey="name" tick={{ fill: '#9ca3af', fontSize: 11 }} interval={0} />
                                <YAxis tickFormatter={(value) => new Intl.NumberFormat('es-AR', { notation: "compact" }).format(value)} tick={{ fill: '#9ca3af', fontSize: 12 }} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px', color: '#fff' }}
                                    formatter={(value) => formatCurrency(value as number)}
                                />
                                <Bar dataKey="total" fill="#f97316" radius={[4, 4, 0, 0]} name="Ventas" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
                <div>
                    <h3 className="text-lg font-semibold mb-4 text-gray-800 dark:text-gray-200">Pedidos por Canal</h3>
                    <div style={{ width: '100%', height: 300 }}>
                        <ResponsiveContainer>
                            <PieChart>
                                <Pie
                                    data={data.orderTypes}
                                    dataKey="value"
                                    nameKey="name"
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={100}
                                    fill="#8884d8"
                                    paddingAngle={5}
                                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                                >
                                    {data.orderTypes.map((entry: any, index: number) => (
                                        <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip formatter={(value, name) => [`${value} pedidos`, name]} contentStyle={{ backgroundColor: '#1f2937', borderRadius: '8px', border: 'none', color: 'white' }} />
                                <Legend verticalAlign="bottom" height={36} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
};

const ProductsReportTab: React.FC<{ data: any }> = ({ data }) => {
    if (!data) return null;
    return (
        <div className="space-y-8 animate-fade-in-up">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div>
                    <h3 className="text-lg font-semibold mb-4 text-green-700 dark:text-green-400">Top 5 Más Rentables ($)</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={data.topProfitableProducts} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="rgba(128, 128, 128, 0.1)" />
                            <XAxis type="number" tickFormatter={(value) => new Intl.NumberFormat('es-AR', { notation: "compact" }).format(value)} tick={{ fill: '#9ca3af', fontSize: 12 }} />
                            <YAxis type="category" dataKey="name" width={100} tick={{ fill: '#9ca3af', fontSize: 11 }} />
                            <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px', color: '#fff' }} formatter={(value) => formatCurrency(value as number)} />
                            <Bar dataKey="ganancia" fill="#10b981" radius={[0, 4, 4, 0]} name="Ganancia Neta" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
                <div>
                    <h3 className="text-lg font-semibold mb-4 text-blue-700 dark:text-blue-400">Top 5 Más Vendidos (Unidades)</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={data.topSoldProducts} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="rgba(128, 128, 128, 0.1)" />
                            <XAxis type="number" tick={{ fill: '#9ca3af', fontSize: 12 }} />
                            <YAxis type="category" dataKey="name" width={100} tick={{ fill: '#9ca3af', fontSize: 11 }} />
                            <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px', color: '#fff' }} />
                            <Bar dataKey="cantidad" fill="#3b82f6" radius={[0, 4, 4, 0]} name="Unidades" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
            <div>
                <h3 className="text-lg font-semibold mb-4">Análisis Detallado de Productos</h3>
                <div className="overflow-x-auto rounded-lg border dark:border-gray-700 max-h-[500px]">
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                        <thead className="bg-gray-50 dark:bg-gray-700/50 sticky top-0 z-10">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Producto</th>
                                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Cantidad</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Ingresos</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Costo Total</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Ganancia</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Margen</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                            {data.detailedProductAnalysis.map((p: any) => (
                                <tr key={p.name} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">{p.name}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-center">{p.cantidad}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right">{formatCurrency(p.ingresos)}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-red-500">{formatCurrency(p.costo)}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-bold text-green-500">{formatCurrency(p.ganancia)}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-semibold">{p.margen.toFixed(1)}%</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

const HourlySalesTab: React.FC<{ data: any }> = ({ data }) => {
    if (!data) return null;
    return (
        <div className="animate-fade-in-up">
            <h3 className="text-lg font-semibold mb-4">Ventas por Hora del Día</h3>
            <ResponsiveContainer width="100%" height={400}>
                <BarChart data={data.salesByHour} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(128, 128, 128, 0.1)" />
                    <XAxis dataKey="hour" tick={{ fill: '#9ca3af', fontSize: 12 }} />
                    <YAxis yAxisId="left" tickFormatter={(value) => formatCurrency(value as number)} tick={{ fill: '#f97316', fontSize: 12 }} />
                    <YAxis yAxisId="right" orientation="right" tick={{ fill: '#3b82f6', fontSize: 12 }} />
                    <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px', color: '#fff' }} />
                    <Legend />
                    <Bar yAxisId="left" dataKey="ingresos" name="Ingresos" fill="#f97316" radius={[4, 4, 0, 0]} />
                    <Bar yAxisId="right" dataKey="pedidos" name="Nº Pedidos" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
};

const StaffReportTab: React.FC<{ data: any }> = ({ data }) => {
    if (!data) return null;
    return (
        <div className="animate-fade-in-up">
            <h3 className="text-lg font-semibold mb-4">Rendimiento del Personal (Mozos)</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                {data.staffPerformance.slice(0, 3).map((mozo: any, index: number) => (
                    <Card key={mozo.id} className="text-center relative overflow-hidden">
                        <div className={`absolute top-0 left-0 w-full h-1 ${index === 0 ? 'bg-yellow-400' : index === 1 ? 'bg-gray-300' : 'bg-orange-700'}`}></div>
                        <div className="flex justify-center mb-3 mt-2">
                            <img src={mozo.avatar_url} alt={mozo.nombre} className="w-16 h-16 rounded-full border-4" style={{ borderColor: ['#FFD700', '#C0C0C0', '#CD7F32'][index] || '#6b7280' }} />
                        </div>
                        <h4 className="font-bold text-lg text-gray-900 dark:text-white">{mozo.nombre}</h4>
                        <div className="mt-3 space-y-1">
                            <p className="text-sm text-gray-500">Ventas: <span className="font-bold text-gray-800 dark:text-gray-200">{formatCurrency(mozo.totalSales)}</span></p>
                            <p className="text-sm text-gray-500">Propinas: <span className="font-bold text-green-600 dark:text-green-400">{formatCurrency(mozo.totalTips)}</span></p>
                            <p className="text-xs text-gray-400 mt-2">{mozo.ordersCount} pedidos atendidos</p>
                        </div>
                    </Card>
                ))}
            </div>
            <div className="overflow-x-auto rounded-lg border dark:border-gray-700">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                    <thead className="bg-gray-50 dark:bg-gray-700/50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Mozo/a</th>
                            <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Pedidos</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Ventas Totales</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Propinas</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Ticket Promedio</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                        {data.staffPerformance.map((mozo: any) => (
                            <tr key={mozo.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium flex items-center gap-2">
                                    <div className="w-6 h-6 rounded-full bg-gray-200 overflow-hidden">
                                        <img src={mozo.avatar_url} className="w-full h-full object-cover" />
                                    </div>
                                    {mozo.nombre}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-center">{mozo.ordersCount}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-right">{formatCurrency(mozo.totalSales)}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-semibold text-green-500">{formatCurrency(mozo.totalTips)}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-bold">{formatCurrency(mozo.avgTicket)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

const SalesDetailTab: React.FC<{ data: any, usersMap: Map<string, User>, customersMap: Map<string, string> }> = ({ data, usersMap, customersMap }) => {
    if (!data || !data.rawOrders) return null;

    return (
        <div className="animate-fade-in-up">
            <h3 className="text-lg font-semibold mb-4">Detalle de Ventas (Listado Completo)</h3>
            <div className="overflow-x-auto rounded-lg border dark:border-gray-700 max-h-[600px]">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                    <thead className="bg-gray-50 dark:bg-gray-700/50 sticky top-0 z-10">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Fecha/Hora</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Nº Pedido</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Canal</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Responsable</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Cliente</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Total</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                        {data.rawOrders.map((order: any) => {
                            let responsible = "-";
                            if (order.tipo === OrderType.SALA && order.mozo_id) {
                                responsible = usersMap.get(order.mozo_id)?.nombre || 'Desconocido';
                            } else if (order.tipo === OrderType.DELIVERY && order.repartidor_id) {
                                responsible = usersMap.get(order.repartidor_id)?.nombre || 'Desconocido';
                            }
                            const customerName = order.customer_id ? (customersMap.get(order.customer_id) || 'Cliente') : 'Consumidor Final';

                            return (
                                <tr key={order.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                                        {formatDate(order.creado_en)} <span className="text-xs opacity-70 ml-1">{new Date(order.creado_en).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">#{order.id}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${order.tipo === OrderType.SALA ? 'bg-blue-100 text-blue-800' :
                                            order.tipo === OrderType.DELIVERY ? 'bg-purple-100 text-purple-800' :
                                                'bg-gray-100 text-gray-800'
                                            }`}>
                                            {order.tipo}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm">{responsible}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm truncate max-w-[150px]">{customerName}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-bold">{formatCurrency(order.total)}</td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
            <div className="mt-4 text-right text-sm text-gray-500">
                Mostrando {data.rawOrders.length} transacciones
            </div>
        </div>
    );
};

const ExportModal: React.FC<{
    reportData: any;
    onClose: () => void;
}> = ({ reportData, onClose }) => {

    const downloadFile = (content: string, fileName: string, contentType: string) => {
        const blob = new Blob([content], { type: contentType });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", fileName);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleExportJSON = () => {
        if (!reportData) return;
        const jsonContent = JSON.stringify(reportData, null, 2);
        downloadFile(jsonContent, 'reporte_analitica.json', 'application/json');
        onClose();
    };

    const arrayToCsv = (data: any[], headers: { key: string; label: string }[]) => {
        const headerRow = headers.map(h => h.label).join(',');
        const dataRows = data.map(row => {
            return headers.map(header => {
                let cell = row[header.key] === null || row[header.key] === undefined ? '' : row[header.key];
                if (typeof cell === 'number') cell = cell.toFixed(2);
                if (typeof cell === 'string') {
                    cell = cell.replace(/"/g, '""'); // escape double quotes
                }
                return `"${cell}"`;
            }).join(',');
        });
        return [headerRow, ...dataRows].join('\n');
    };

    const handleExportCSV = () => {
        if (!reportData) return;

        const productHeaders = [
            { key: 'name', label: 'Producto' },
            { key: 'cantidad', label: 'Cantidad' },
            { key: 'ingresos', label: 'Ingresos' },
            { key: 'costo', label: 'Costo Total' },
            { key: 'ganancia', label: 'Ganancia' },
            { key: 'margen', label: 'Margen (%)' },
        ];
        const staffHeaders = [
            { key: 'nombre', label: 'Mozo/a' },
            { key: 'ordersCount', label: 'Pedidos Atendidos' },
            { key: 'totalSales', label: 'Ventas Totales' },
            { key: 'totalTips', label: 'Propinas' },
            { key: 'avgTicket', label: 'Ticket Promedio' },
        ];

        const productCsv = arrayToCsv(reportData.detailedProductAnalysis, productHeaders);
        const staffCsv = arrayToCsv(reportData.staffPerformance, staffHeaders);

        const fullCsv = `Analisis de Productos\n${productCsv}\n\nAnalisis de Personal\n${staffCsv}`;
        downloadFile(fullCsv, 'reporte_analitica.csv', 'text/csv;charset=utf-8;');
        onClose();
    };

    const handlePrint = () => {
        onClose();
        setTimeout(() => window.print(), 100);
    };


    return (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-sm" onClick={e => e.stopPropagation()}>
                <div className="p-4 border-b dark:border-gray-700 flex justify-between items-center">
                    <h3 className="font-semibold text-lg">Exportar Reporte</h3>
                    <button type="button" onClick={onClose} className="p-1 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700"><X className="h-4 w-4" /></button>
                </div>
                <div className="p-6 space-y-3">
                    <button onClick={handleExportCSV} className="w-full flex items-center justify-center gap-3 px-4 py-3 text-sm font-semibold border dark:border-gray-600 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700">
                        <FileText className="h-5 w-5 text-green-500" /> Exportar a CSV
                    </button>
                    <button onClick={handleExportJSON} className="w-full flex items-center justify-center gap-3 px-4 py-3 text-sm font-semibold border dark:border-gray-600 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700">
                        <Code className="h-5 w-5 text-blue-500" /> Exportar a JSON
                    </button>
                    <button onClick={handlePrint} className="w-full flex items-center justify-center gap-3 px-4 py-3 text-sm font-semibold border dark:border-gray-600 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700">
                        <Printer className="h-5 w-5 text-gray-600 dark:text-gray-300" /> Imprimir Reporte
                    </button>
                </div>
            </div>
        </div>
    );
};




const MenuAnalysisTab: React.FC<{ restaurantId: string }> = ({ restaurantId }) => {
    const [analysis, setAnalysis] = useState<{ topProfitable: any[], highCost: any[], lowMargin: any[] } | null>(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const loadAnalysis = async () => {
            setLoading(true);
            try {
                const data = await api.getMenuAnalysis(restaurantId);
                setAnalysis(data);
            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        };
        if (restaurantId) loadAnalysis();
    }, [restaurantId]);

    if (loading) return <div className="flex justify-center p-8"><Loader2 className="h-8 w-8 animate-spin text-orange-500" /></div>;
    if (!analysis) return <div className="text-center p-8 text-gray-500">No hay datos disponibles.</div>;

    return (
        <div className="space-y-8 animate-fade-in-up">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card className="border-t-4 border-green-500">
                    <h3 className="font-bold text-lg mb-4 text-green-700 dark:text-green-400 flex items-center gap-2">
                        <TrendingUp className="h-5 w-5" /> Más Rentables (Margen $)
                    </h3>
                    <div className="space-y-3">
                        {analysis.topProfitable.map((item: any, i) => (
                            <div key={item.id} className="flex justify-between items-center border-b dark:border-gray-700 pb-2 last:border-0">
                                <div className="flex items-center gap-3">
                                    <span className="font-bold text-gray-400 w-4">{i + 1}.</span>
                                    <div>
                                        <p className="font-medium text-sm">{item.nombre}</p>
                                        <p className="text-xs text-gray-500">Precio: {formatCurrency(item.precio_base)}</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="font-bold text-green-600">+{formatCurrency(item.profit)}</p>
                                    <p className="text-xs text-gray-500">{item.margin.toFixed(0)}%</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </Card>

                <Card className="border-t-4 border-red-500">
                    <h3 className="font-bold text-lg mb-4 text-red-700 dark:text-red-400 flex items-center gap-2">
                        <ArrowUp className="h-5 w-5" /> Costo Más Alto
                    </h3>
                    <div className="space-y-3">
                        {analysis.highCost.map((item: any, i) => (
                            <div key={item.id} className="flex justify-between items-center border-b dark:border-gray-700 pb-2 last:border-0">
                                <div className="flex items-center gap-3">
                                    <span className="font-bold text-gray-400 w-4">{i + 1}.</span>
                                    <div>
                                        <p className="font-medium text-sm">{item.nombre}</p>
                                        <p className="text-xs text-gray-500">Precio: {formatCurrency(item.precio_base)}</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="font-bold text-red-600">{formatCurrency(item.coste)}</p>
                                    <p className="text-xs text-gray-500">Costo</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </Card>

                <Card className="border-t-4 border-yellow-500">
                    <h3 className="font-bold text-lg mb-4 text-yellow-700 dark:text-yellow-400 flex items-center gap-2">
                        <ArrowDown className="h-5 w-5" /> Menor Margen (%)
                    </h3>
                    <div className="space-y-3">
                        {analysis.lowMargin.map((item: any, i) => (
                            <div key={item.id} className="flex justify-between items-center border-b dark:border-gray-700 pb-2 last:border-0">
                                <div className="flex items-center gap-3">
                                    <span className="font-bold text-gray-400 w-4">{i + 1}.</span>
                                    <div>
                                        <p className="font-medium text-sm">{item.nombre}</p>
                                        <p className="text-xs text-gray-500">Costo: {formatCurrency(item.coste)}</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="font-bold text-yellow-600">{item.margin.toFixed(1)}%</p>
                                    <p className="text-xs text-gray-500">Margen</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </Card>
            </div>
            <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
                <h4 className="font-bold text-blue-800 dark:text-blue-300 mb-2 flex items-center gap-2">
                    <Sparkles className="h-4 w-4" /> Sugerencias de Optimización
                </h4>
                <ul className="list-disc list-inside text-sm text-gray-700 dark:text-gray-300 space-y-1">
                    <li>Revisa los precios de los productos con <strong>Menor Margen</strong>. Un pequeño aumento puede impactar significativamente en la rentabilidad.</li>
                    <li>Para los productos de <strong>Costo Alto</strong>, considera buscar proveedores alternativos o ajustar la receta para reducir desperdicios.</li>
                    <li>Promociona los productos <strong>Más Rentables</strong> en tu menú principal o sugerencias del día.</li>
                </ul>
            </div>
        </div>
    );
};


export const ReportsPage: React.FC = () => {
    const { categories, allItemsForDisplay, users, customers, getOrdersForReport, user } = useAppContext();
    const [activeTab, setActiveTab] = useState('general');
    const [isExportModalOpen, setIsExportModalOpen] = useState(false);
    const [reportOrders, setReportOrders] = useState<Order[]>([]);
    const [isLoading, setIsLoading] = useState(false);

    // Configuración automática de la fecha de hoy
    const today = new Date().toISOString().split('T')[0];

    const [filters, setFilters] = useState({
        dateFrom: today,
        dateTo: today,
        channel: 'ALL',
        category: 'ALL',
        staffId: 'ALL'
    });

    // IMPORTANT: Use 'allItemsForDisplay' (comprehensive list with costs) instead of 'processedMenuItems' to include deleted items
    const menuItemsMap = useMemo(() => new Map(allItemsForDisplay.map(item => [item.id, item])), [allItemsForDisplay]);
    const categoriesMap = useMemo(() => new Map(categories.map(cat => [cat.id, cat.nombre])), [categories]);
    const usersMap = useMemo(() => new Map(users.map(u => [u.id, u])), [users]);
    const customersMap = useMemo(() => new Map(customers.map(c => [c.id, c.nombre])), [customers]);

    const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFilters({ ...filters, [e.target.name]: e.target.value });
    };

    const handleGenerateReport = async () => {
        setIsLoading(true);
        try {
            const fetchedOrders = await getOrdersForReport(filters.dateFrom, filters.dateTo);
            setReportOrders(fetchedOrders);
        } catch (e) {
            console.error(e);
        } finally {
            setIsLoading(false);
        }
    };

    // Initial fetch on mount
    useEffect(() => {
        handleGenerateReport();
    }, []);

    const reportData = useMemo(() => {
        const filteredOrders = reportOrders.filter(order => {
            // Note: Date range is already filtered by API, but we double check and apply other filters

            if (filters.channel !== 'ALL' && order.tipo !== filters.channel) return false;

            if (filters.staffId !== 'ALL') {
                const isMozo = order.mozo_id === filters.staffId;
                const isRepartidor = order.repartidor_id === filters.staffId;
                if (!isMozo && !isRepartidor) return false;
            }

            if (filters.category !== 'ALL') {
                return order.items.some(item => {
                    const menuItem = menuItemsMap.get(item.menu_item_id);
                    return menuItem && menuItem.category_id === filters.category;
                });
            }

            return true;
        });

        if (filteredOrders.length === 0) return null;

        // General KPIs
        const totalRevenue = filteredOrders.reduce((sum, o) => sum + o.total, 0);
        const totalOrders = filteredOrders.length;
        const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

        // Sales by Category
        const categorySales: { [key: string]: number } = {};
        filteredOrders.forEach(order => {
            order.items.forEach(item => {
                const menuItem = menuItemsMap.get(item.menu_item_id);
                if (menuItem) {
                    // If category filter is active, only count relevant items? 
                    // Usually report shows breakdown of total selected.
                    const categoryName = categoriesMap.get(menuItem.category_id) || 'Sin Categoría';
                    categorySales[categoryName] = (categorySales[categoryName] || 0) + item.total_item;
                }
            });
        });
        const salesByCategory = Object.entries(categorySales).map(([name, total]) => ({ name, total }));

        // Order Types
        const typeCounts: { [key: string]: number } = {};
        filteredOrders.forEach(order => { typeCounts[order.tipo] = (typeCounts[order.tipo] || 0) + 1; });
        const orderTypes = Object.entries(typeCounts).map(([name, value]) => ({ name, value }));

        // Product Analysis
        const productAnalysis: { [key: string]: { name: string; cantidad: number; ingresos: number; costo: number; } } = {};
        filteredOrders.forEach(order => {
            order.items.forEach(item => {
                const menuItem = menuItemsMap.get(item.menu_item_id);

                // Try to use snapshot name if available, otherwise menuItem name, otherwise ID
                const itemName = item.nombre_item_snapshot || menuItem?.nombre || 'Item Eliminado';
                const itemCost = menuItem ? menuItem.coste : 0; // Cost might be 0 if deleted/missing, ideally snapshot cost too but not stored currently

                if (!productAnalysis[item.menu_item_id]) {
                    productAnalysis[item.menu_item_id] = { name: itemName, cantidad: 0, ingresos: 0, costo: 0 };
                }
                productAnalysis[item.menu_item_id].cantidad += item.cantidad;
                productAnalysis[item.menu_item_id].ingresos += item.total_item;
                productAnalysis[item.menu_item_id].costo += itemCost * item.cantidad;
            });
        });

        const detailedProductAnalysis = Object.values(productAnalysis).map(p => {
            const ganancia = p.ingresos - p.costo;
            const margen = p.ingresos > 0 ? (ganancia / p.ingresos) * 100 : 0;
            return { ...p, ganancia, margen };
        }).sort((a, b) => b.ganancia - a.ganancia);

        const topProfitableProducts = [...detailedProductAnalysis].slice(0, 5);
        const topSoldProducts = Object.values(productAnalysis).sort((a, b) => b.cantidad - a.cantidad).slice(0, 5);

        // Sales by Hour
        const hourlySales: { [key: number]: { ingresos: number; pedidos: number } } = {};
        for (let i = 0; i < 24; i++) hourlySales[i] = { ingresos: 0, pedidos: 0 };
        filteredOrders.forEach(order => {
            const hour = new Date(order.creado_en).getHours();
            hourlySales[hour].ingresos += order.total;
            hourlySales[hour].pedidos += 1;
        });
        const salesByHour = Object.entries(hourlySales).map(([hour, data]) => ({ hour: `${String(hour).padStart(2, '0')}:00`, ...data }));

        // Staff Performance (Mozos)
        const staffSales: { [key: string]: { nombre: string; avatar_url: string; totalSales: number; totalTips: number; ordersCount: number } } = {};
        filteredOrders.forEach(order => {
            if (order.creado_por_id && order.tipo === OrderType.SALA) {
                const user = usersMap.get(order.mozo_id || order.creado_por_id); // Use mozo_id if set, else creator
                if (user && user.rol === UserRole.MOZO) {
                    if (!staffSales[user.id]) {
                        staffSales[user.id] = { nombre: user.nombre, avatar_url: user.avatar_url, totalSales: 0, totalTips: 0, ordersCount: 0 };
                    }
                    staffSales[user.id].totalSales += (order.total - order.propina);
                    staffSales[user.id].totalTips += order.propina;
                    staffSales[user.id].ordersCount += 1;
                }
            }
        });
        const staffPerformance = Object.entries(staffSales).map(([id, data]) => ({
            id,
            ...data,
            avgTicket: data.ordersCount > 0 ? data.totalSales / data.ordersCount : 0,
        })).sort((a, b) => b.totalSales - a.totalSales);

        return {
            totalRevenue, totalOrders, avgOrderValue, salesByCategory, orderTypes,
            topProfitableProducts, topSoldProducts, detailedProductAnalysis,
            salesByHour,
            staffPerformance,
            rawOrders: filteredOrders
        };
    }, [reportOrders, filters, menuItemsMap, categoriesMap, usersMap]);


    return (
        <div className="space-y-6">
            <div className="flex print:hidden flex-wrap justify-between items-center gap-4">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Analítica Avanzada</h1>
                <button onClick={() => setIsExportModalOpen(true)} disabled={!reportData} className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-500 rounded-lg hover:bg-blue-600 disabled:bg-blue-300 disabled:cursor-not-allowed">
                    <Download className="h-4 w-4" />
                    Exportar Reporte
                </button>
            </div>

            <Card className="print:hidden">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4 mb-4 items-end">
                    <div>
                        <label htmlFor="dateFrom" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Desde</label>
                        <input
                            type="date"
                            id="dateFrom"
                            name="dateFrom"
                            value={filters.dateFrom}
                            onChange={handleFilterChange}
                            max={today}
                            className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md text-sm"
                        />
                    </div>
                    <div>
                        <label htmlFor="dateTo" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Hasta</label>
                        <input
                            type="date"
                            id="dateTo"
                            name="dateTo"
                            value={filters.dateTo}
                            onChange={handleFilterChange}
                            max={today}
                            min={filters.dateFrom}
                            className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md text-sm"
                        />
                    </div>
                    <div>
                        <label htmlFor="channel" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Canal</label>
                        <select id="channel" name="channel" value={filters.channel} onChange={handleFilterChange} className="mt-1 block w-full pl-3 pr-10 py-2 bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded-md text-sm">
                            <option value="ALL">Todos</option>
                            {Object.values(OrderType).map(type => <option key={type} value={type}>{type}</option>)}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="staffId" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Responsable</label>
                        <select id="staffId" name="staffId" value={filters.staffId} onChange={handleFilterChange} className="mt-1 block w-full pl-3 pr-10 py-2 bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded-md text-sm">
                            <option value="ALL">Todo el Personal</option>
                            {users.filter(u => u.rol === UserRole.MOZO || u.rol === UserRole.REPARTO).map(u => (
                                <option key={u.id} value={u.id}>{u.nombre} ({u.rol})</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="category" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Categoría</label>
                        <select id="category" name="category" value={filters.category} onChange={handleFilterChange} className="mt-1 block w-full pl-3 pr-10 py-2 bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded-md text-sm">
                            <option value="ALL">Todas</option>
                            {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.nombre}</option>)}
                        </select>
                    </div>

                    <button
                        onClick={handleGenerateReport}
                        disabled={isLoading}
                        className="flex items-center justify-center gap-2 w-full px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 font-bold shadow-md transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : <RefreshCw className="h-5 w-5" />}
                        Generar
                    </button>
                </div>
            </Card>

            <Card>
                <div className="border-b border-gray-200 dark:border-gray-700 print:hidden">
                    <nav className="-mb-px flex space-x-6 overflow-x-auto" aria-label="Tabs">
                        <TabButton active={activeTab === 'general'} onClick={() => setActiveTab('general')}>General</TabButton>
                        <TabButton active={activeTab === 'ventas'} onClick={() => setActiveTab('ventas')}><span className="flex items-center gap-1"><List className="h-4 w-4" /> Detalle Ventas</span></TabButton>
                        <TabButton active={activeTab === 'productos'} onClick={() => setActiveTab('productos')}>Productos (Ventas)</TabButton>
                        <TabButton active={activeTab === 'menu_analysis'} onClick={() => setActiveTab('menu_analysis')}><span className="flex items-center gap-1"><Award className="h-4 w-4" /> Rentabilidad Menú</span></TabButton>
                        <TabButton active={activeTab === 'horas'} onClick={() => setActiveTab('horas')}>Ventas por Hora</TabButton>
                        <TabButton active={activeTab === 'personal'} onClick={() => setActiveTab('personal')}>Personal</TabButton>
                    </nav>
                </div>
                <div className="pt-6">
                    {isLoading ? (
                        <div className="flex flex-col items-center justify-center py-20 text-orange-500">
                            <Loader2 className="h-12 w-12 animate-spin mb-4" />
                            <p className="text-gray-500 font-medium">Procesando datos del reporte...</p>
                        </div>
                    ) : !reportData ? (
                        <div className="text-center py-16 text-gray-500">
                            <p>No se encontraron datos para el rango de fechas seleccionado.</p>
                            <p className="text-sm">Prueba con un rango diferente y haz clic en "Generar".</p>
                        </div>
                    ) : (
                        <>
                            {activeTab === 'general' && <GeneralReportTab data={reportData} />}
                            {activeTab === 'ventas' && <SalesDetailTab data={reportData} usersMap={usersMap} customersMap={customersMap} />}
                            {activeTab === 'productos' && <ProductsReportTab data={reportData} />}
                            {activeTab === 'menu_analysis' && user?.restaurant_id && <MenuAnalysisTab restaurantId={user.restaurant_id} />}
                            {activeTab === 'horas' && <HourlySalesTab data={reportData} />}
                            {activeTab === 'personal' && <StaffReportTab data={reportData} />}
                        </>
                    )}
                </div>
            </Card>
            {isExportModalOpen && <ExportModal reportData={reportData} onClose={() => setIsExportModalOpen(false)} />}
        </div>
    );
};
