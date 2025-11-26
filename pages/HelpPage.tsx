import React from 'react';
import { Card } from '../components/ui/Card';
import { BookOpen, CheckCircle, AlertTriangle, ShieldCheck } from 'lucide-react';

export const HelpPage: React.FC = () => {
    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <BookOpen className="h-8 w-8 text-blue-500" />
                Ayuda y Documentación
            </h1>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                    <Card className="p-6">
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                            <ShieldCheck className="h-6 w-6 text-green-500" />
                            Gestión Integral de Stock
                        </h2>
                        <div className="prose dark:prose-invert max-w-none text-gray-600 dark:text-gray-300">
                            <p>
                                Se ha implementado un sistema robusto de control de stock que previene la venta de productos sin disponibilidad.
                            </p>

                            <h3 className="font-bold text-lg mt-4 mb-2">Cambios Implementados</h3>
                            <ul className="list-disc pl-5 space-y-2">
                                <li>
                                    <strong>Validación en Tiempo Real:</strong> El sistema verifica el stock disponible (tanto de productos directos como de ingredientes de recetas) antes de crear o modificar cualquier pedido.
                                </li>
                                <li>
                                    <strong>Prevención en Interfaz:</strong> En la pantalla de "Nuevo Pedido", los productos sin stock aparecen marcados como AGOTADO y no pueden ser seleccionados.
                                </li>
                                <li>
                                    <strong>Deducción Automática:</strong> El stock se descuenta automáticamente cuando un pedido pasa al estado <strong>EN PREPARACIÓN</strong> (confirmado por cocina).
                                </li>
                            </ul>

                            <h3 className="font-bold text-lg mt-6 mb-2">Verificación del Sistema</h3>
                            <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg border dark:border-gray-700 space-y-4">
                                <div>
                                    <h4 className="font-bold text-sm uppercase text-gray-500 mb-1">Prueba 1: Prevención Visual</h4>
                                    <p className="text-sm">Intente seleccionar un producto marcado como "AGOTADO" en Nuevo Pedido. El sistema mostrará un error y no permitirá agregarlo.</p>
                                </div>
                                <div>
                                    <h4 className="font-bold text-sm uppercase text-gray-500 mb-1">Prueba 2: Deducción de Stock</h4>
                                    <p className="text-sm">Cree un pedido y acéptelo (pase a "En Preparación"). Verifique en la página de Inventario que las cantidades se hayan reducido correctamente.</p>
                                </div>
                            </div>
                        </div>
                    </Card>
                </div>

                <div className="space-y-6">
                    <Card className="p-6 bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-500">
                        <h3 className="font-bold text-blue-800 dark:text-blue-200 mb-2 flex items-center gap-2">
                            <CheckCircle className="h-5 w-5" />
                            Estado del Sistema
                        </h3>
                        <p className="text-sm text-blue-700 dark:text-blue-300">
                            El módulo de stock está <strong>ACTIVO</strong> y funcionando. Todas las transacciones están protegidas contra sobreventa.
                        </p>
                    </Card>

                    <Card className="p-6">
                        <h3 className="font-bold text-gray-900 dark:text-white mb-4">Enlaces Rápidos</h3>
                        <div className="space-y-2">
                            <a href="#/inventario" className="block p-3 rounded-lg bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-sm font-medium text-blue-600 dark:text-blue-400">
                                Ir a Inventario
                            </a>
                            <a href="#/pedidos" className="block p-3 rounded-lg bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-sm font-medium text-blue-600 dark:text-blue-400">
                                Ir a Pedidos
                            </a>
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
};
