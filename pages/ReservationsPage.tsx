
import React, { useState, useEffect, useMemo } from 'react';
import { Card } from '../components/ui/Card';
import { useAppContext } from '../contexts/AppContext';
import { Reservation, ReservationStatus, Table, Customer, UserRole } from '../types';
import { formatCurrency, formatDate } from '../utils';
import { PlusCircle, Calendar, Clock, User as UserIcon, Search, Trash2, CheckCircle, X, XCircle, Clock4, Utensils, AlertCircle, Loader2 } from 'lucide-react';

const CreateReservationModal: React.FC<{
    onClose: () => void;
    onSave: (data: any) => Promise<void>;
    selectedDate: string;
}> = ({ onClose, onSave, selectedDate }) => {
    const { customers, tables, createCustomer } = useAppContext();
    const [step, setStep] = useState(1);
    const [isCreatingCustomer, setIsCreatingCustomer] = useState(false);
    
    // Form Data
    const [formData, setFormData] = useState({
        customer_id: '',
        table_id: '',
        fecha: selectedDate,
        hora: '20:00',
        pax: 2,
        notas: '',
        tolerancia_minutos: 15
    });

    // New Customer Form
    const [newCustomer, setNewCustomer] = useState({ nombre: '', telefono: '', email: '' });

    const handleCustomerSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
        if (e.target.value === 'NEW') {
            setIsCreatingCustomer(true);
            setFormData(p => ({...p, customer_id: ''}));
        } else {
            setIsCreatingCustomer(false);
            setFormData(p => ({...p, customer_id: e.target.value}));
        }
    };

    const handleCreateCustomer = async () => {
        if (!newCustomer.nombre || !newCustomer.telefono) return;
        const customer = await createCustomer({ ...newCustomer, direccion: { calle: '', ciudad: '', codigo_postal: '', lat: 0, lng: 0 }, email: newCustomer.email || `${newCustomer.telefono}@system.com` });
        if (customer) {
            setFormData(p => ({...p, customer_id: customer.id}));
            setIsCreatingCustomer(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        await onSave(formData);
    };

    return (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-md" onClick={e => e.stopPropagation()}>
                <div className="p-4 border-b dark:border-gray-700 flex justify-between items-center">
                    <h3 className="font-bold text-lg text-gray-900 dark:text-white">Nueva Reserva</h3>
                    <button onClick={onClose}><X className="h-5 w-5" /></button>
                </div>
                
                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    {/* Date & Time */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Fecha</label>
                            <input type="date" value={formData.fecha} onChange={e => setFormData({...formData, fecha: e.target.value})} className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600" required />
                        </div>
                        <div>
                            <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Hora</label>
                            <input type="time" value={formData.hora} onChange={e => setFormData({...formData, hora: e.target.value})} className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600" required />
                        </div>
                    </div>

                    {/* Customer Selection */}
                    <div>
                        <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Cliente</label>
                        {!isCreatingCustomer ? (
                            <select 
                                value={formData.customer_id} 
                                onChange={handleCustomerSelect} 
                                className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600"
                                required
                            >
                                <option value="" disabled>Seleccionar Cliente...</option>
                                <option value="NEW">+ Nuevo Cliente</option>
                                {customers.map(c => <option key={c.id} value={c.id}>{c.nombre} ({c.telefono})</option>)}
                            </select>
                        ) : (
                            <div className="p-3 border rounded bg-gray-50 dark:bg-gray-700/50 space-y-2">
                                <input placeholder="Nombre" value={newCustomer.nombre} onChange={e => setNewCustomer({...newCustomer, nombre: e.target.value})} className="w-full p-1.5 text-sm border rounded" />
                                <input placeholder="Teléfono" value={newCustomer.telefono} onChange={e => setNewCustomer({...newCustomer, telefono: e.target.value})} className="w-full p-1.5 text-sm border rounded" />
                                <div className="flex gap-2 mt-2">
                                    <button type="button" onClick={handleCreateCustomer} className="bg-green-600 text-white px-3 py-1 rounded text-xs">Guardar Cliente</button>
                                    <button type="button" onClick={() => setIsCreatingCustomer(false)} className="text-gray-500 text-xs">Cancelar</button>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Pax & Table */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Personas (Pax)</label>
                            <input type="number" min="1" value={formData.pax} onChange={e => setFormData({...formData, pax: parseInt(e.target.value)})} className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600" required />
                        </div>
                        <div>
                            <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Mesa (Opcional)</label>
                            <select 
                                value={formData.table_id} 
                                onChange={e => setFormData({...formData, table_id: e.target.value})} 
                                className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600"
                            >
                                <option value="">-- Sin Asignar --</option>
                                {tables.map(t => <option key={t.id} value={t.id}>Mesa {t.table_number} ({t.estado})</option>)}
                            </select>
                        </div>
                    </div>

                    {/* Tolerancia & Notas */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Tolerancia (min)</label>
                            <input type="number" min="0" value={formData.tolerancia_minutos} onChange={e => setFormData({...formData, tolerancia_minutos: parseInt(e.target.value)})} className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600" />
                        </div>
                        <div>
                             <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Notas</label>
                             <input type="text" value={formData.notas} onChange={e => setFormData({...formData, notas: e.target.value})} className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600" placeholder="Ej: Cumpleaños" />
                        </div>
                    </div>

                    <div className="flex justify-end pt-4">
                        <button type="submit" className="px-4 py-2 bg-orange-600 text-white rounded-lg font-bold hover:bg-orange-700">Confirmar Reserva</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export const ReservationsPage: React.FC = () => {
    const { getReservationsForDate, createReservation, updateReservationStatus, deleteReservation, customers, tables } = useAppContext();
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const [reservations, setReservations] = useState<Reservation[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const loadReservations = async () => {
        setIsLoading(true);
        const res = await getReservationsForDate(selectedDate);
        setReservations(res.sort((a,b) => a.hora.localeCompare(b.hora)));
        setIsLoading(false);
    };

    useEffect(() => {
        loadReservations();
    }, [selectedDate]);

    const handleCreate = async (data: any) => {
        await createReservation(data);
        setIsModalOpen(false);
        loadReservations();
    };

    const handleStatusChange = async (id: string, status: ReservationStatus) => {
        await updateReservationStatus(id, status);
        loadReservations();
    };

    const handleDelete = async (id: string) => {
        if(window.confirm("¿Eliminar esta reserva?")) {
            await deleteReservation(id);
            loadReservations();
        }
    };

    const getStatusColor = (status: ReservationStatus) => {
        switch(status) {
            case ReservationStatus.PENDIENTE: return 'bg-yellow-100 text-yellow-800 border-yellow-200';
            case ReservationStatus.CONFIRMADA: return 'bg-blue-100 text-blue-800 border-blue-200';
            case ReservationStatus.SENTADO: return 'bg-green-100 text-green-800 border-green-200';
            case ReservationStatus.CANCELADA: return 'bg-red-100 text-red-800 border-red-200';
            case ReservationStatus.NO_SHOW: return 'bg-gray-200 text-gray-800 border-gray-300';
            default: return 'bg-gray-100';
        }
    };

    // Calcular tiempo límite
    const getLimitTime = (time: string, tolerance: number) => {
        const [h, m] = time.split(':').map(Number);
        const date = new Date();
        date.setHours(h, m + tolerance);
        return date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap justify-between items-center gap-4">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                    <Clock className="h-8 w-8 text-orange-500" /> Gestión de Reservas
                </h1>
                <button onClick={() => setIsModalOpen(true)} className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-orange-500 rounded-lg hover:bg-orange-600 shadow-sm">
                    <PlusCircle className="h-5 w-5" /> Nueva Reserva
                </button>
            </div>

            <Card>
                <div className="flex items-center gap-4 mb-6 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg border dark:border-gray-600">
                    <Calendar className="h-5 w-5 text-gray-500" />
                    <label className="font-medium text-gray-700 dark:text-gray-300">Fecha:</label>
                    <input 
                        type="date" 
                        value={selectedDate} 
                        onChange={e => setSelectedDate(e.target.value)} 
                        className="p-2 border rounded dark:bg-gray-600 dark:border-gray-500 dark:text-white"
                    />
                    <button onClick={loadReservations} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-600" title="Refrescar">
                        <Search className="h-4 w-4" />
                    </button>
                </div>

                {isLoading ? (
                    <div className="py-12 text-center"><Loader2 className="h-8 w-8 animate-spin mx-auto text-orange-500"/></div>
                ) : reservations.length === 0 ? (
                    <div className="py-12 text-center text-gray-500 flex flex-col items-center">
                        <Calendar className="h-12 w-12 mb-2 opacity-20"/>
                        <p>No hay reservas para esta fecha.</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {reservations.map(res => {
                            const customer = customers.find(c => c.id === res.customer_id);
                            const table = tables.find(t => String(t.id) === String(res.table_id));
                            const limitTime = getLimitTime(res.hora, res.tolerancia_minutos);

                            return (
                                <div key={res.id} className={`flex flex-wrap items-center justify-between p-4 bg-white dark:bg-gray-800 border rounded-lg shadow-sm hover:shadow-md transition-shadow ${getStatusColor(res.status).replace('bg-', 'border-l-4 border-')}`}>
                                    
                                    {/* Time & Status */}
                                    <div className="flex items-center gap-4 min-w-[150px]">
                                        <div className="text-center">
                                            <p className="text-xl font-bold text-gray-900 dark:text-white">{res.hora}</p>
                                            <div className="flex items-center text-xs text-red-500 font-medium" title="Hora límite de espera">
                                                <Clock4 className="h-3 w-3 mr-1"/> {limitTime}
                                            </div>
                                        </div>
                                        <span className={`px-2 py-1 rounded text-xs font-bold border ${getStatusColor(res.status)}`}>
                                            {res.status}
                                        </span>
                                    </div>

                                    {/* Customer Info */}
                                    <div className="flex-1 px-4 min-w-[200px]">
                                        <div className="flex items-center gap-2">
                                            <UserIcon className="h-4 w-4 text-gray-400" />
                                            <p className="font-bold text-gray-800 dark:text-gray-200">{customer?.nombre || 'Cliente Desconocido'}</p>
                                        </div>
                                        <p className="text-sm text-gray-500 ml-6">{customer?.telefono}</p>
                                        {res.notas && <p className="text-xs text-orange-600 italic ml-6 mt-1">Nota: {res.notas}</p>}
                                    </div>

                                    {/* Table & Pax */}
                                    <div className="px-4 min-w-[150px] text-center md:text-left">
                                        <div className="flex items-center gap-2 justify-center md:justify-start">
                                            <Utensils className="h-4 w-4 text-gray-400" />
                                            <span className="font-medium">{table ? `Mesa ${table.table_number}` : 'Sin Asignar'}</span>
                                        </div>
                                        <p className="text-sm text-gray-500">{res.pax} Personas</p>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex items-center gap-2 mt-4 md:mt-0">
                                        {res.status === ReservationStatus.PENDIENTE && (
                                            <>
                                                <button onClick={() => handleStatusChange(res.id, ReservationStatus.CONFIRMADA)} className="p-2 text-blue-600 hover:bg-blue-50 rounded" title="Confirmar">
                                                    <CheckCircle className="h-5 w-5" />
                                                </button>
                                                <button onClick={() => handleStatusChange(res.id, ReservationStatus.SENTADO)} className="p-2 text-green-600 hover:bg-green-50 rounded" title="Marcar Sentado (Llegó)">
                                                    <Utensils className="h-5 w-5" />
                                                </button>
                                            </>
                                        )}
                                        {res.status === ReservationStatus.CONFIRMADA && (
                                             <button onClick={() => handleStatusChange(res.id, ReservationStatus.SENTADO)} className="p-2 text-green-600 hover:bg-green-50 rounded" title="Marcar Sentado">
                                                <Utensils className="h-5 w-5" />
                                            </button>
                                        )}
                                        
                                        {(res.status === ReservationStatus.PENDIENTE || res.status === ReservationStatus.CONFIRMADA) && (
                                            <button onClick={() => handleStatusChange(res.id, ReservationStatus.NO_SHOW)} className="p-2 text-gray-500 hover:bg-gray-100 rounded" title="No Show (Ausente)">
                                                <XCircle className="h-5 w-5" />
                                            </button>
                                        )}

                                        <button onClick={() => handleDelete(res.id)} className="p-2 text-red-500 hover:bg-red-50 rounded" title="Eliminar">
                                            <Trash2 className="h-5 w-5" />
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </Card>

            {isModalOpen && <CreateReservationModal onClose={() => setIsModalOpen(false)} onSave={handleCreate} selectedDate={selectedDate} />}
        </div>
    );
};
