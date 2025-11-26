# Guía de Flujo de Trabajo: Sistema de Gestión de Restaurante

Esta guía detalla el proceso paso a paso para configurar y operar tu sistema, desde el inventario hasta la venta y el análisis.

## 1. Categorías (La Base)
Antes de crear productos, organiza tu menú.
*   Ve a **Menú**.
*   Define tus **Categorías Principales** (ej: "Entradas", "Platos Principales", "Bebidas", "Insumos").
*   Crea subcategorías si es necesario.
*   *Tip*: Crea una categoría "Insumos" o "Materia Prima" para tus ingredientes si quieres mantenerlos separados visualmente, aunque el sistema permite que cualquier producto sea ingrediente.

## 2. Gestión de Inventario (Ingredientes)
Registra la materia prima que usarás en tus recetas.
*   Ve a **Inventario**.
*   Haz clic en **Nuevo Ingrediente**.
*   **Datos Clave**:
    *   **Nombre**: Ej: "Harina 0000", "Tomate", "Coca Cola 500ml".
    *   **Unidad**: Define cómo lo mides (Kilos/Gramos, Litros/Mililitros, o Unidades).
    *   **Costo Unitario**: Cuánto te cuesta a ti comprar esa unidad.
    *   **Proveedor**: Quién te lo vende (para referencia).
    *   **Stock Actual**: Cuánto tienes físicamente ahora.
    *   **Stock Mínimo**: El sistema te avisará cuando bajes de esta cantidad.

## 3. Creación de Carta (Productos y Recetas)
Aquí es donde ocurre la magia de la automatización de costos y stock.
*   Ve a **Menú** y crea un **Nuevo Producto**.
*   **Información Básica**: Nombre, Precio de Venta, Categoría.
*   **Receta (Crucial)**:
    *   En la sección "Receta / Ingredientes", añade los ingredientes que creaste en el paso 2.
    *   Indica la **cantidad** exacta que lleva el plato (ej: 200 gr de Harina, 100 ml de Salsa).
    *   *Automáticamente*: El sistema calculará el **Costo Total** del plato sumando los costos de los ingredientes.
*   **Precios**:
    *   Verás el **Costo Calculado**.
    *   El sistema te sugerirá un **Precio de Venta** para obtener un 70% de margen.
    *   Define tu precio final y verás tu margen real de ganancia.

## 4. Operación Diaria (Ventas y Descuento de Stock)
Cuando el restaurante está operando:
*   Los mozos cargan pedidos en la sección de **Mesas** o **Pedidos**.
*   Al confirmar una venta, el sistema **automáticamente descuenta del inventario** los ingredientes definidos en la receta del plato vendido.
    *   *Ejemplo*: Si vendes 1 Pizza, se descuentan 200gr de harina y 100ml de salsa del stock.

## 5. Mantenimiento y Actualización
Los precios de los insumos cambian. El sistema te ayuda a mantenerte al día.
*   **Actualizar Costos**: Si sube la harina, ve a Inventario y actualiza su *Costo Unitario*.
*   **Recalcular Carta**: Ve a la página de **Menú** y presiona el botón **"Recalcular Costos"**.
    *   El sistema actualizará el costo de *todos* los platos que usen harina.
    *   Podrás ver rápidamente qué platos han perdido rentabilidad y ajustar sus precios.

## 6. Análisis y Reportes
Toma decisiones basadas en datos.
*   Ve a **Reportes** -> Pestaña **Rentabilidad Menú**.
*   **Más Rentables**: Los platos que te dejan más dinero en el bolsillo. ¡Véndelos más!
*   **Costo Más Alto**: Platos caros de hacer. Vigila el desperdicio aquí.
*   **Menor Margen**: Platos donde ganas poco porcentaje. Considera subir el precio o renegociar con proveedores.
