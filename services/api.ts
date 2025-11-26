
import { getSupabaseClient } from './supabase';
import {
    Order, MenuItem, Customer, Coupon, User, RestaurantSettings,
    Table, Ingredient, MenuCategory, OrderStatus, Restaurant, OrderType, Sector, UserRole, Reservation, ReservationStatus, OrderItem, IngredientCategory
} from '../types';

const supabase = getSupabaseClient();
const isOffline = !supabase;

if (isOffline) {
    console.warn("⚠️ AVISO: Cliente Supabase no inicializado. Ejecutando en MODO DEMO/OFFLINE. Algunas funciones de backend no estarán disponibles.");
}

const checkConnection = () => {
    if (isOffline) throw new Error("Modo Offline: Conexión a base de datos no disponible. Configure las credenciales de Supabase en el archivo .env");
};

const handleApiError = (error: any, context: string) => {
    console.error(`API Error in ${context}:`, JSON.stringify(error, null, 2));

    const message = error?.message || '';
    if (message.includes("Failed to fetch") || message.includes("NetworkError")) {
        throw new Error("Error de conexión: No se pudo contactar con la base de datos. Verifique su internet o el estado de Supabase.");
    }

    throw error;
};

const generateId = (prefix: string) => `${prefix}-${Date.now()}-${Math.floor(Math.random() * 10000)}`;

// --- MOCK DATA FOR OFFLINE MODE ---
const MOCK_RESTAURANT_ID = 'rest-demo-local';
const MOCK_USER_ADMIN: User = {
    id: 'user-super-admin-local',
    restaurant_id: '',
    nombre: 'Super Admin (Local)',
    email: 'admin@restaurante.com',
    rol: UserRole.SUPER_ADMIN,
    avatar_url: 'https://ui-avatars.com/api/?name=Super+Admin&background=random',
    estado_delivery: 'DISPONIBLE',
    is_deleted: false
};
const MOCK_USER_MANAGER: User = {
    id: 'user-manager-local',
    restaurant_id: MOCK_RESTAURANT_ID,
    nombre: 'Gerente Demo',
    email: 'demo@restaurante.com',
    rol: UserRole.GERENTE,
    avatar_url: 'https://ui-avatars.com/api/?name=Gerente+Demo&background=random',
    estado_delivery: 'DISPONIBLE',
    is_deleted: false
};

export const api = {
    getRestaurants: async (): Promise<Restaurant[]> => {
        if (isOffline) {
            return [{
                id: MOCK_RESTAURANT_ID,
                settings: {
                    nombre: "Restaurante Demo (Offline)",
                    logo_url: "",
                    direccion: "Modo Local 123",
                    telefono: "000-0000",
                    horarios: "9am - 10pm",
                    iva_rate: 21,
                    precios_con_iva: true,
                    propina_opciones: [10, 15]
                }
            }];
        }
        try {
            const { data, error } = await supabase!.from('restaurants').select('*');
            if (error) throw error;
            return data || [];
        } catch (e) {
            console.error("Error fetching restaurants:", e);
            return [];
        }
    },

    getOrders: async (restaurantId: string, dateFrom?: string, dateTo?: string): Promise<Order[]> => {
        if (isOffline) return [];
        try {
            let query = supabase!.from('orders')
                .select('*')
                .eq('restaurant_id', restaurantId);

            if (dateFrom && dateTo) {
                // Manual range
                const startOfDay = `${dateFrom}T00:00:00.000Z`;
                const endOfDay = `${dateTo}T23:59:59.999Z`;
                query = query.gte('creado_en', startOfDay).lte('creado_en', endOfDay);
            } else {
                // Default: Last 7 days (increased from 3 for better UX on weekends)
                const sevenDaysAgo = new Date();
                sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
                query = query.gte('creado_en', sevenDaysAgo.toISOString());
            }

            const { data, error } = await query.order('creado_en', { ascending: false }).limit(1000);

            if (error) throw error;
            return data || [];
        } catch (e) { return handleApiError(e, 'getOrders'); }
    },

    // NEW: Specialized method for Reports that allows custom date ranges and ignores the 500 limit
    getOrdersForReport: async (restaurantId: string, dateFrom: string, dateTo: string): Promise<Order[]> => {
        if (isOffline) return [];
        try {
            // Construcción manual de fechas ISO para cubrir el día completo independientemente de la zona horaria local
            // YYYY-MM-DD -> YYYY-MM-DDT00:00:00.000Z
            const startOfDay = `${dateFrom}T00:00:00.000Z`;
            const endOfDay = `${dateTo}T23:59:59.999Z`;

            const { data, error } = await supabase!.from('orders')
                .select('*')
                .eq('restaurant_id', restaurantId)
                .gte('creado_en', startOfDay)
                .lte('creado_en', endOfDay)
                .neq('estado', OrderStatus.CANCELADO)
                .order('creado_en', { ascending: true });

            if (error) throw error;
            return data || [];
        } catch (e) { return handleApiError(e, 'getOrdersForReport'); }
    },

    getMenuItems: async (restaurantId: string): Promise<MenuItem[]> => {
        if (isOffline) return [];
        try {
            const { data, error } = await supabase!.from('menu_items').select('*').eq('restaurant_id', restaurantId);
            if (error) throw error;
            return data || [];
        } catch (e) { return handleApiError(e, 'getMenuItems'); }
    },

    getCustomers: async (restaurantId: string): Promise<Customer[]> => {
        if (isOffline) return [];
        try {
            const { data, error } = await supabase!.from('customers').select('*').eq('restaurant_id', restaurantId).limit(1000);
            if (error) throw error;
            return data || [];
        } catch (e) { return handleApiError(e, 'getCustomers'); }
    },

    getCoupons: async (restaurantId: string): Promise<Coupon[]> => {
        if (isOffline) return [];
        try {
            const { data, error } = await supabase!.from('coupons').select('*').eq('restaurant_id', restaurantId);
            if (error) throw error;
            return data || [];
        } catch (e) { return handleApiError(e, 'getCoupons'); }
    },

    getUsers: async (restaurantId: string): Promise<User[]> => {
        if (isOffline) return [MOCK_USER_MANAGER];
        try {
            const { data, error } = await supabase!.from('app_users').select('*').eq('restaurant_id', restaurantId);
            if (error) throw error;
            return data || [];
        } catch (e) { return handleApiError(e, 'getUsers'); }
    },

    getCategories: async (restaurantId: string): Promise<MenuCategory[]> => {
        if (isOffline) return [];
        try {
            const { data, error } = await supabase!.from('categories').select('*').eq('restaurant_id', restaurantId).order('orden', { ascending: true });
            if (error) throw error;
            return data || [];
        } catch (e) { return handleApiError(e, 'getCategories'); }
    },

    getSectors: async (restaurantId: string): Promise<Sector[]> => {
        if (isOffline) return [];
        try {
            const { data, error } = await supabase!.from('sectors').select('*').eq('restaurant_id', restaurantId).order('orden', { ascending: true });
            if (error) {
                console.warn("Tabla 'sectors' no encontrada o error.");
                return [];
            }
            return data || [];
        } catch (e) { return []; }
    },

    createSector: async (sectorData: any): Promise<Sector> => {
        checkConnection();
        try {
            const payload = {
                id: sectorData.id || generateId('sec'),
                restaurant_id: sectorData.restaurant_id,
                nombre: sectorData.nombre,
                orden: sectorData.orden,
                is_active: true
            };
            const { data, error } = await supabase!.from('sectors').insert(payload).select().single();
            if (error) throw error;
            return data;
        } catch (e) { return handleApiError(e, 'createSector'); }
    },

    deleteSector: async (id: string): Promise<void> => {
        checkConnection();
        try {
            const { error } = await supabase!.from('sectors').delete().eq('id', id);
            if (error) throw error;
        } catch (e) { return handleApiError(e, 'deleteSector'); }
    },

    getRestaurantSettings: async (restaurantId: string): Promise<RestaurantSettings | null> => {
        if (isOffline) {
            return {
                nombre: "Restaurante Demo (Offline)",
                logo_url: "",
                direccion: "Modo Local 123",
                telefono: "000-0000",
                horarios: "9am - 10pm",
                iva_rate: 21,
                precios_con_iva: true,
                propina_opciones: [10, 15]
            };
        }
        try {
            const { data, error } = await supabase!.from('restaurants').select('settings').eq('id', restaurantId).single();
            if (error) return null;
            return data?.settings || null;
        } catch (e) { return null; }
    },

    getTables: async (restaurantId: string): Promise<Table[]> => {
        if (isOffline) return [];
        try {
            const { data, error } = await supabase!.from('tables').select('*').eq('restaurant_id', restaurantId);
            if (error) throw error;
            return (data || []).sort((a, b) => a.id - b.id);
        } catch (e) { return handleApiError(e, 'getTables'); }
    },

    getIngredients: async (restaurantId: string): Promise<Ingredient[]> => {
        if (isOffline) return [];
        try {
            const { data, error } = await supabase!.from('menu_items')
                .select('*, categories(nombre)')
                .eq('restaurant_id', restaurantId)
                .eq('is_ingredient', true)
                .is('is_deleted', false); // Filter deleted
            if (error) throw error;

            return (data || []).map((item: any) => {
                const catName = item.categories?.nombre || 'General';

                return {
                    id: item.id,
                    restaurant_id: item.restaurant_id,
                    nombre: item.nombre,
                    unidad: item.unit || 'unidad',
                    stock_actual: item.stock_actual || 0,
                    stock_minimo: item.stock_min || 0,
                    coste_unitario: item.coste || 0,
                    categoria: catName,
                    category_id: item.category_id,
                    provider: item.provider || ''
                };
            });
        } catch (e) { return handleApiError(e, 'getIngredients'); }
    },


    login: async (email: string, password: string): Promise<User | null> => {
        if (isOffline) {
            // Mock Login for Demo/Offline Mode
            if (password === '123456') {
                if (email === 'admin@restaurante.com') return MOCK_USER_ADMIN;
                if (email === 'demo@restaurante.com') return MOCK_USER_MANAGER;
            }
            return null;
        }
        try {
            const { data, error } = await supabase!.from('app_users').select('*').eq('email', email).eq('password', password).single();
            if (error || !data) return null;
            return data;
        } catch (e) { return handleApiError(e, 'login'); }
    },

    recoverPassword: async (email: string): Promise<string> => {
        return "123456-temp";
    },

    updateOrderStatus: async (orderId: number, status: OrderStatus): Promise<Order> => {
        checkConnection();
        try {
            const { data, error } = await supabase!.from('orders').update({ estado: status }).eq('id', orderId).select().single();
            if (error) throw error;
            return data;
        } catch (e) { return handleApiError(e, 'updateOrderStatus'); }
    },

    // --- Stock Management ---

    checkStockAvailability: async (items: OrderItem[]): Promise<void> => {
        if (isOffline) return;
        if (items.length === 0) return;

        // 1. Get restaurant ID to fetch full inventory
        const itemIds = items.map(i => i.menu_item_id);
        const { data: orderMenuItems, error: initialError } = await supabase!.from('menu_items')
            .select('restaurant_id')
            .in('id', itemIds)
            .limit(1);

        if (initialError || !orderMenuItems || orderMenuItems.length === 0) return;
        const restaurantId = orderMenuItems[0].restaurant_id;

        // 2. Fetch ALL items to build dependency graph
        const { data: allItems, error: allError } = await supabase!.from('menu_items')
            .select('*')
            .eq('restaurant_id', restaurantId)
            .returns<MenuItem[]>();

        if (allError || !allItems) throw new Error("Error verificando inventario");

        const itemMap = new Map(allItems.map(i => [i.id, i]));
        const stockRequirements = new Map<string, number>();

        // 3. Recursive requirement accumulation
        const accumulateRequirements = (itemId: string, qty: number, visited = new Set<string>()) => {
            if (visited.has(itemId)) {
                console.warn(`Circular dependency detected: ${itemId}`);
                return;
            }
            visited.add(itemId);

            const item = itemMap.get(itemId);
            if (!item) return;

            if (item.permite_venta_sin_stock) return;

            if (item.receta && item.receta.length > 0) {
                // It's a composite item, check ingredients
                for (const recipeItem of item.receta) {
                    accumulateRequirements(recipeItem.ingredient_id, recipeItem.cantidad * qty, new Set(visited));
                }
            } else {
                // Leaf node (Raw material or simple product)
                const currentReq = stockRequirements.get(itemId) || 0;
                stockRequirements.set(itemId, currentReq + qty);
            }
        };

        for (const item of items) {
            accumulateRequirements(item.menu_item_id, item.cantidad);
        }

        // 4. Validate stock
        for (const [itemId, requiredQty] of stockRequirements.entries()) {
            const item = itemMap.get(itemId);
            if (!item) continue;

            const currentStock = item.stock_actual || 0;
            if (currentStock < requiredQty - 0.0001) {
                throw new Error(`Stock insuficiente: ${item.nombre} (Requerido: ${requiredQty.toFixed(2)}, Disponible: ${currentStock.toFixed(2)})`);
            }
        }
    },

    deductStockForOrder: async (orderItems: OrderItem[]) => {
        if (isOffline) return;
        if (orderItems.length === 0) return;

        try {
            const itemIds = orderItems.map(i => i.menu_item_id);
            const { data: firstItem } = await supabase!.from('menu_items').select('restaurant_id').in('id', itemIds).limit(1).single();
            if (!firstItem) return;

            const { data: allItems } = await supabase!.from('menu_items')
                .select('*')
                .eq('restaurant_id', firstItem.restaurant_id)
                .returns<MenuItem[]>();

            if (!allItems) return;

            const itemMap = new Map(allItems.map(i => [i.id, i]));
            const stockDeductions = new Map<string, number>();

            const accumulateDeductions = (itemId: string, qty: number, visited = new Set<string>()) => {
                if (visited.has(itemId)) return;
                visited.add(itemId);

                const item = itemMap.get(itemId);
                if (!item) return;

                if (item.receta && item.receta.length > 0) {
                    for (const recipeItem of item.receta) {
                        accumulateDeductions(recipeItem.ingredient_id, recipeItem.cantidad * qty, new Set(visited));
                    }
                } else {
                    const current = stockDeductions.get(itemId) || 0;
                    stockDeductions.set(itemId, current + qty);
                }
            };

            for (const orderItem of orderItems) {
                accumulateDeductions(orderItem.menu_item_id, orderItem.cantidad);
            }

            const updates = Array.from(stockDeductions.entries()).map(async ([itemId, qtyToRemove]) => {
                const item = itemMap.get(itemId);
                if (!item) return;

                const newStock = (item.stock_actual || 0) - qtyToRemove;
                await supabase!.from('menu_items')
                    .update({ stock_actual: newStock })
                    .eq('id', itemId);
            });

            await Promise.all(updates);
        } catch (error) {
            console.error("Error deducting stock:", error);
        }
    },


    cancelOrder: async (orderId: number): Promise<Order> => {
        checkConnection();
        try {
            const { data, error } = await supabase!.from('orders').update({ estado: OrderStatus.CANCELADO }).eq('id', orderId).select().single();
            if (error) throw error;
            return data;
        } catch (e) { return handleApiError(e, 'cancelOrder'); }
    },

    createOrder: async (orderData: any): Promise<Order> => {
        checkConnection();
        try {
            const payload = {
                restaurant_id: orderData.restaurant_id,
                customer_id: orderData.customer_id,
                table_id: orderData.table_id,
                creado_por_id: orderData.creado_por_id,
                repartidor_id: orderData.repartidor_id,
                mozo_id: orderData.mozo_id,
                tipo: orderData.tipo,
                estado: orderData.estado || (orderData.tipo === OrderType.SALA ? OrderStatus.NUEVO : OrderStatus.PENDIENTE_PAGO),
                subtotal: orderData.subtotal,
                descuento: orderData.descuento,
                impuestos: orderData.impuestos,
                propina: orderData.propina,
                total: orderData.total,
                items: orderData.items,
                delivery_info: orderData.delivery_info,
                creado_en: new Date().toISOString(),
                payments: []
            };

            const { data, error } = await supabase!.from('orders').insert(payload).select().single();
            if (error) throw error;
            return data;
        } catch (e) { return handleApiError(e, 'createOrder'); }
    },

    createPublicOrder: async (orderData: any): Promise<Order> => {
        return api.createOrder(orderData);
    },

    createCustomer: async (customerData: any): Promise<Customer> => {
        checkConnection();
        try {
            const payload = {
                id: customerData.id || generateId('cust'),
                restaurant_id: customerData.restaurant_id,
                nombre: customerData.nombre,
                telefono: customerData.telefono,
                email: customerData.email,
                direccion: customerData.direccion,
                ltv: 0,
                ultima_compra: new Date().toISOString(),
                frecuencia_promedio_dias: 0,
                is_verified: false,
                is_deleted: false
            };
            const { data, error } = await supabase!.from('customers').insert(payload).select().single();
            if (error) throw error;
            return data;
        } catch (e) { return handleApiError(e, 'createCustomer'); }
    },

    updateCustomer: async (customerData: Customer): Promise<Customer> => {
        checkConnection();
        try {
            const { id, ltv, ultima_compra, frecuencia_promedio_dias, is_verified, is_deleted, ...rest } = customerData;
            const { data, error } = await supabase!.from('customers').update(customerData).eq('id', customerData.id).select().single();
            if (error) throw error;
            return data;
        } catch (e) { return handleApiError(e, 'updateCustomer'); }
    },

    deleteCustomer: async (id: string): Promise<void> => {
        checkConnection();
        try {
            const { error } = await supabase!.from('customers').update({ is_deleted: true }).eq('id', id);
            if (error) throw error;
        } catch (e) { return handleApiError(e, 'deleteCustomer'); }
    },

    findCustomerByContact: async (restaurantId: string, contact: string): Promise<Customer | undefined> => {
        if (isOffline) return undefined;
        try {
            const { data } = await supabase!.from('customers')
                .select('*')
                .eq('restaurant_id', restaurantId)
                .or(`telefono.eq.${contact},email.eq.${contact}`)
                .maybeSingle();
            return data || undefined;
        } catch (e) { return handleApiError(e, 'findCustomerByContact'); }
    },

    verifyCustomer: async (id: string): Promise<void> => {
        checkConnection();
        try {
            await supabase!.from('customers').update({ is_verified: true }).eq('id', id);
        } catch (e) { return handleApiError(e, 'verifyCustomer'); }
    },

    updateOrder: async (id: number, orderData: any): Promise<Order> => {
        checkConnection();
        try {
            const { data, error } = await supabase!.from('orders').update(orderData).eq('id', id).select().single();
            if (error) throw error;
            return data;
        } catch (e) { return handleApiError(e, 'updateOrder'); }
    },

    assignRepartidorToOrder: async (id: number, repartidorId: string): Promise<Order> => {
        checkConnection();
        try {
            const { data, error } = await supabase!.from('orders').update({
                repartidor_id: repartidorId,
                estado: OrderStatus.EN_CAMINO
            }).eq('id', id).select().single();
            if (error) throw error;

            await supabase!.from('app_users').update({ estado_delivery: 'EN_REPARTO' }).eq('id', repartidorId);

            return data;
        } catch (e) { return handleApiError(e, 'assignRepartidorToOrder'); }
    },

    createCoupon: async (couponData: any): Promise<Coupon> => {
        checkConnection();
        try {
            const payload = {
                id: couponData.id || generateId('cpn'),
                restaurant_id: couponData.restaurant_id,
                codigo: couponData.codigo,
                tipo: couponData.tipo,
                valor: couponData.valor,
                activo: couponData.activo,
                expira_en: couponData.expira_en,
                minimo_subtotal: couponData.minimo_subtotal
            };
            const { data, error } = await supabase!.from('coupons').insert(payload).select().single();
            if (error) throw error;
            return data;
        } catch (e) { return handleApiError(e, 'createCoupon'); }
    },

    updateCoupon: async (couponData: Coupon): Promise<Coupon> => {
        checkConnection();
        try {
            const { data, error } = await supabase!.from('coupons').update(couponData).eq('id', couponData.id).select().single();
            if (error) throw error;
            return data;
        } catch (e) { return handleApiError(e, 'updateCoupon'); }
    },

    deleteCoupon: async (id: string): Promise<void> => {
        checkConnection();
        try {
            const { error } = await supabase!.from('coupons').delete().eq('id', id);
            if (error) throw error;
        } catch (e) { return handleApiError(e, 'deleteCoupon'); }
    },

    generatePaymentQR: async (orderId: number, amount: number): Promise<any> => {
        return { last_qr_code_url: "https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=PagoRestaurantePro" };
    },

    addPaymentToOrder: async (orderId: number, method: any, amount: number): Promise<Order> => {
        checkConnection();
        try {
            const { data: order } = await supabase!.from('orders').select('payments, total').eq('id', orderId).single();
            if (!order) throw new Error("Order not found");

            const newPayment = {
                status: 'PAGADO',
                method,
                amount,
                creado_en: new Date().toISOString()
            };
            const updatedPayments = [...(order.payments || []), newPayment];

            const totalPaid = updatedPayments.reduce((sum: number, p: any) => sum + p.amount, 0);
            let newState = undefined;

            if (totalPaid >= order.total) {
                const { data: currentOrder } = await supabase!.from('orders').select('tipo').eq('id', orderId).single();
                if (currentOrder?.tipo === OrderType.SALA) {
                    newState = OrderStatus.ENTREGADO;
                }
            }

            const updatePayload: any = { payments: updatedPayments };
            if (newState) updatePayload.estado = newState;

            const { data: updatedOrder, error } = await supabase!.from('orders').update(updatePayload).eq('id', orderId).select().single();
            if (error) throw error;
            return updatedOrder;
        } catch (e) { return handleApiError(e, 'addPaymentToOrder'); }
    },

    createUser: async (userData: any): Promise<User> => {
        checkConnection();
        try {
            const { confirmPassword, ...safeUserData } = userData;

            const payload = {
                id: safeUserData.id || generateId('user'),
                restaurant_id: safeUserData.restaurant_id,
                nombre: safeUserData.nombre,
                email: safeUserData.email,
                rol: safeUserData.rol,
                password: safeUserData.password,
                avatar_url: safeUserData.avatar_url || `https://ui-avatars.com/api/?name=${safeUserData.nombre}&background=random`,
                estado_delivery: safeUserData.estado_delivery || 'DISPONIBLE',
                is_deleted: false,
                must_change_password: safeUserData.must_change_password
            };

            const { data, error } = await supabase!.from('app_users').insert(payload).select().single();
            if (error) throw error;
            return data;
        } catch (e) { return handleApiError(e, 'createUser'); }
    },

    updateUser: async (userData: User): Promise<User> => {
        checkConnection();
        try {
            const { confirmPassword, ...safeUserData } = userData as any;

            const { data, error } = await supabase!.from('app_users').update(safeUserData).eq('id', userData.id).select().single();
            if (error) throw error;
            return data;
        } catch (e) { return handleApiError(e, 'updateUser'); }
    },

    deleteUser: async (id: string): Promise<void> => {
        checkConnection();
        try {
            const { error } = await supabase!.from('app_users').delete().eq('id', id);
            if (error) throw error;
        } catch (e) { return handleApiError(e, 'deleteUser'); }
    },

    createMenuItem: async (itemData: any): Promise<MenuItem> => {
        checkConnection();
        try {
            const payload = {
                id: itemData.id || generateId('menu'),
                restaurant_id: itemData.restaurant_id,
                category_id: itemData.category_id,
                nombre: itemData.nombre,
                descripcion: itemData.descripcion,
                precio_base: itemData.precio_base,
                coste: itemData.coste,
                receta: itemData.receta,
                img_url: itemData.img_url,
                etiquetas: itemData.etiquetas,
                disponible: itemData.disponible,
                tiempo_preparacion_min: itemData.tiempo_preparacion_min,
                permite_venta_sin_stock: itemData.permite_venta_sin_stock,
                stock_actual: itemData.stock_actual,
                is_deleted: false
            };
            const { data, error } = await supabase!.from('menu_items').insert(payload).select().single();
            if (error) throw error;
            return data;
        } catch (e) { return handleApiError(e, 'createMenuItem'); }
    },

    updateMenuItem: async (itemData: MenuItem): Promise<MenuItem> => {
        checkConnection();
        try {
            const { data, error } = await supabase!.from('menu_items').update(itemData).eq('id', itemData.id).select().single();
            if (error) throw error;
            return data;
        } catch (e) { return handleApiError(e, 'updateMenuItem'); }
    },

    deleteMenuItem: async (id: string): Promise<MenuItem> => {
        checkConnection();
        try {
            const { data, error } = await supabase!.from('menu_items').update({ is_deleted: true }).eq('id', id).select().single();
            if (error) throw error;
            return data;
        } catch (e) { return handleApiError(e, 'deleteMenuItem'); }
    },

    restoreMenuItem: async (id: string): Promise<MenuItem> => {
        checkConnection();
        try {
            const { data, error } = await supabase!.from('menu_items').update({ is_deleted: false }).eq('id', id).select().single();
            if (error) throw error;
            return data;
        } catch (e) { return handleApiError(e, 'restoreMenuItem'); }
    },

    updateCategories: async (categories: MenuCategory[]): Promise<MenuCategory[]> => {
        checkConnection();
        try {
            const updates = categories.map((c, index) => ({
                id: c.id,
                restaurant_id: c.restaurant_id,
                nombre: c.nombre.toUpperCase(),
                orden: c.orden !== undefined ? c.orden : index,
                parent_id: c.parent_id
            }));
            const { data, error } = await supabase!.from('categories').upsert(updates).select();
            if (error) throw error;
            return data || [];
        } catch (e) { return handleApiError(e, 'updateCategories'); }
    },

    createCategory: async (catData: any): Promise<MenuCategory> => {
        checkConnection();
        try {
            const payload = {
                id: catData.id || generateId('cat'),
                restaurant_id: catData.restaurant_id,
                nombre: catData.nombre.toUpperCase(),
                orden: catData.orden ?? 0,
                parent_id: catData.parent_id || null
            };
            const { data, error } = await supabase!.from('categories').insert(payload).select().single();
            if (error) throw error;
            return data;
        } catch (e) { return handleApiError(e, 'createCategory'); }
    },

    deleteCategory: async (id: string): Promise<void> => {
        checkConnection();
        try {
            const { error } = await supabase!.from('categories').delete().eq('id', id);
            if (error) throw error;
        } catch (e) { return handleApiError(e, 'deleteCategory'); }
    },

    updateRestaurantSettings: async (id: string, settings: RestaurantSettings): Promise<RestaurantSettings> => {
        checkConnection();
        try {
            const { data, error } = await supabase!.from('restaurants').update({ settings }).eq('id', id).select().single();
            if (error) throw error;
            return data.settings;
        } catch (e) { return handleApiError(e, 'updateRestaurantSettings'); }
    },

    updateTable: async (table: Table): Promise<Table> => {
        checkConnection();
        try {
            const { data, error } = await supabase!.from('tables').update(table).eq('id', table.id).select().single();
            if (error) throw error;
            return data;
        } catch (e) { return handleApiError(e, 'updateTable'); }
    },

    deleteTable: async (id: string | number): Promise<void> => {
        checkConnection();
        try {
            const { error } = await supabase!.from('tables').delete().eq('id', id);
            if (error) throw error;
        } catch (e) { return handleApiError(e, 'deleteTable'); }
    },

    updateTablesLayout: async (tables: Table[]): Promise<Table[]> => {
        checkConnection();
        try {
            const { data, error } = await supabase!.from('tables').upsert(tables).select();
            if (error) throw error;
            return data || [];
        } catch (e) { return handleApiError(e, 'updateTablesLayout'); }
    },

    createIngredient: async (ingData: any): Promise<Ingredient> => {
        checkConnection();
        try {
            // Resolve Category ID
            let categoryId = ingData.category_id;
            if (!categoryId) {
                const targetName = ingData.categoria === IngredientCategory.BEBIDA ? 'Bebidas' : 'Ingredientes';
                const { data: cats } = await supabase!.from('categories')
                    .select('id')
                    .eq('restaurant_id', ingData.restaurant_id)
                    .ilike('nombre', targetName)
                    .limit(1);

                if (cats && cats.length > 0) {
                    categoryId = cats[0].id;
                } else {
                    // Create if not exists
                    const { data: newCat } = await supabase!.from('categories').insert({
                        restaurant_id: ingData.restaurant_id,
                        nombre: targetName,
                        orden: 999
                    }).select().single();
                    categoryId = newCat?.id;
                }
            }

            const payload = {
                id: ingData.id || generateId('menu'),
                restaurant_id: ingData.restaurant_id,
                nombre: ingData.nombre,
                unit: ingData.unidad,
                stock_actual: ingData.stock_actual,
                stock_min: ingData.stock_minimo,
                coste: ingData.coste_unitario,
                is_ingredient: true,
                descripcion: 'Ingrediente',
                precio_base: 0,
                disponible: false,
                permite_venta_sin_stock: false,
                category_id: categoryId,
                provider: ingData.provider
            };
            const { data, error } = await supabase!.from('menu_items').insert(payload).select().single();
            if (error) throw error;
            return {
                id: data.id,
                restaurant_id: data.restaurant_id,
                nombre: data.nombre,
                unidad: data.unit || 'unidad',
                stock_actual: data.stock_actual || 0,
                stock_minimo: data.stock_min || 0,
                coste_unitario: data.coste || 0,
                categoria: ingData.categoria || IngredientCategory.GENERAL,
                provider: data.provider || ''
            };
        } catch (e) { return handleApiError(e, 'createIngredient'); }
    },

    updateIngredient: async (ingData: Ingredient): Promise<Ingredient> => {
        checkConnection();
        try {
            // Resolve Category ID if needed
            let categoryId = ingData.category_id;

            if (!categoryId && ingData.categoria) {
                const targetName = ingData.categoria === IngredientCategory.BEBIDA ? 'Bebidas' : 'Ingredientes';
                const { data: cats } = await supabase!.from('categories')
                    .select('id')
                    .eq('restaurant_id', ingData.restaurant_id)
                    .ilike('nombre', targetName)
                    .limit(1);
                if (cats && cats.length > 0) categoryId = cats[0].id;
            }

            const payload: any = {
                nombre: ingData.nombre,
                unit: ingData.unidad,
                stock_actual: ingData.stock_actual,
                stock_min: ingData.stock_minimo,
                coste: ingData.coste_unitario,
                provider: ingData.provider
            };
            if (categoryId) payload.category_id = categoryId;

            const { data, error } = await supabase!.from('menu_items').update(payload).eq('id', ingData.id).select().single();
            if (error) throw error;
            return {
                id: data.id,
                restaurant_id: data.restaurant_id,
                nombre: data.nombre,
                unidad: data.unit || 'unidad',
                stock_actual: data.stock_actual || 0,
                stock_minimo: data.stock_min || 0,
                coste_unitario: data.coste || 0,
                categoria: ingData.categoria,
                category_id: data.category_id,
                provider: data.provider || ''
            };
        } catch (e) { return handleApiError(e, 'updateIngredient'); }
    },

    deleteIngredient: async (id: string): Promise<void> => {
        checkConnection();
        try {
            const { error } = await supabase!.from('menu_items').update({ is_deleted: true }).eq('id', id);
            if (error) throw error;
        } catch (e) { return handleApiError(e, 'deleteIngredient'); }
    },

    createRestaurant: async (settings: RestaurantSettings): Promise<Restaurant> => {
        checkConnection();
        try {
            const id = `rest-${Date.now()}`;
            const { data, error } = await supabase!.from('restaurants').insert({ id, settings }).select().single();
            if (error) throw error;
            return data;
        } catch (e) { return handleApiError(e, 'createRestaurant'); }
    },

    deleteRestaurant: async (id: string): Promise<void> => {
        checkConnection();
        try {
            const { error } = await supabase!.from('restaurants').delete().eq('id', id);
            if (error) throw error;
        } catch (e) { return handleApiError(e, 'deleteRestaurant'); }
    },

    updateUserLocation: async (id: string, lat: number, lng: number): Promise<void> => {
        if (isOffline) return;
        try {
            await supabase!.from('app_users').update({
                last_location: { lat, lng, updated_at: new Date().toISOString() }
            }).eq('id', id);
        } catch (e) { console.error("Error updating location", e); }
    },

    getAllLocalData: () => {
        return {
            restaurants: [],
            users: [],
            categories: [],
            ingredients: [],
            menuItems: [],
            customers: [],
            tables: [],
            orders: [],
            coupons: []
        };
    },

    // --- RESERVATION METHODS ---
    getReservations: async (restaurantId: string, date: string): Promise<Reservation[]> => {
        if (isOffline) return [];
        try {
            const { data, error } = await supabase!.from('reservations')
                .select('*')
                .eq('restaurant_id', restaurantId)
                .eq('fecha', date);

            if (error) {
                if (error.code === 'PGRST205' || error.code === '42P01') {
                    console.warn("Módulo Reservas: Tabla no inicializada. Devolviendo lista vacía.");
                    return [];
                }
                throw error;
            }
            return data || [];
        } catch (e: any) {
            if (e.code === 'PGRST205' || e.code === '42P01') return [];
            return handleApiError(e, 'getReservations');
        }
    },

    createReservation: async (resData: any): Promise<Reservation> => {
        checkConnection();
        try {
            const payload = {
                id: resData.id || generateId('res'),
                restaurant_id: resData.restaurant_id,
                customer_id: resData.customer_id,
                table_id: resData.table_id,
                fecha: resData.fecha,
                hora: resData.hora,
                pax: resData.pax,
                notas: resData.notas,
                status: ReservationStatus.PENDIENTE,
                tolerancia_minutos: resData.tolerancia_minutos || 15,
                creado_en: new Date().toISOString()
            };
            const { data, error } = await supabase!.from('reservations').insert(payload).select().single();
            if (error) throw error;
            return data;
        } catch (e) { return handleApiError(e, 'createReservation'); }
    },

    updateReservationStatus: async (id: string, status: ReservationStatus): Promise<Reservation> => {
        checkConnection();
        try {
            const { data, error } = await supabase!.from('reservations').update({ status }).eq('id', id).select().single();
            if (error) throw error;
            return data;
        } catch (e) { return handleApiError(e, 'updateReservationStatus'); }
    },

    deleteReservation: async (id: string): Promise<void> => {
        checkConnection();
        try {
            const { error } = await supabase!.from('reservations').delete().eq('id', id);
            if (error) throw error;
        } catch (e) { return handleApiError(e, 'deleteReservation'); }
    },

    // --- Cost Analysis & Optimization ---

    recalculateRecipeCosts: async (restaurantId: string): Promise<void> => {
        checkConnection();
        try {
            // 1. Fetch all items (ingredients and dishes)
            const { data: allItems, error } = await supabase!.from('menu_items')
                .select('*')
                .eq('restaurant_id', restaurantId);

            if (error || !allItems) throw error;

            const itemMap = new Map(allItems.map(i => [i.id, i]));
            const updates: { id: string; coste: number }[] = [];

            // 2. Helper to calculate cost recursively
            const calculateCost = (item: any, visited = new Set<string>()): number => {
                if (visited.has(item.id)) return item.coste || 0; // Avoid cycles
                visited.add(item.id);

                if (!item.receta || item.receta.length === 0) {
                    return item.coste || 0; // Base ingredient cost
                }

                let totalCost = 0;
                for (const recipeItem of item.receta) {
                    const ingredient = itemMap.get(recipeItem.ingredient_id);
                    if (ingredient) {
                        const ingCost = calculateCost(ingredient, new Set(visited));
                        totalCost += ingCost * recipeItem.cantidad;
                    }
                }
                return totalCost;
            };

            // 3. Calculate for all items that have a recipe
            for (const item of allItems) {
                if (item.receta && item.receta.length > 0) {
                    const newCost = calculateCost(item);
                    if (Math.abs(newCost - (item.coste || 0)) > 0.01) {
                        updates.push({ id: item.id, coste: newCost });
                    }
                }
            }

            // 4. Batch update
            // Supabase doesn't support bulk update easily in one query without RPC, so we loop for now or use upsert
            if (updates.length > 0) {
                const { error: updateError } = await supabase!.from('menu_items').upsert(
                    updates.map(u => ({ ...u, restaurant_id: restaurantId })), // Upsert requires PK (id)
                    { onConflict: 'id', ignoreDuplicates: false }
                );
                if (updateError) throw updateError;
            }

        } catch (e) { return handleApiError(e, 'recalculateRecipeCosts'); }
    },

    getMenuAnalysis: async (restaurantId: string): Promise<{ topProfitable: any[], highCost: any[], lowMargin: any[] }> => {
        if (isOffline) return { topProfitable: [], highCost: [], lowMargin: [] };
        try {
            const { data: items, error } = await supabase!.from('menu_items')
                .select('*')
                .eq('restaurant_id', restaurantId)
                .eq('is_ingredient', false) // Only dishes
                .eq('is_deleted', false);

            if (error) throw error;

            const analyzed = items.map((item: any) => {
                const price = item.precio_base || 0;
                const cost = item.coste || 0;
                const margin = price > 0 ? ((price - cost) / price) * 100 : 0;
                const profit = price - cost;
                return { ...item, margin, profit };
            });

            // Sort by Profit
            const topProfitable = [...analyzed].sort((a, b) => b.profit - a.profit).slice(0, 10);

            // Sort by Cost
            const highCost = [...analyzed].sort((a, b) => b.coste - a.coste).slice(0, 10);

            // Sort by Margin (ascending) - exclude items with 0 price
            const lowMargin = analyzed.filter((i: any) => i.precio_base > 0).sort((a: any, b: any) => a.margin - b.margin).slice(0, 10);

            return { topProfitable, highCost, lowMargin };
        } catch (e) { return handleApiError(e, 'getMenuAnalysis'); }
    }
};
