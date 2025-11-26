# Comprehensive Stock Management Walkthrough

I have implemented a comprehensive stock management system that enforces stock availability checks at both the API/Context level and the UI level. This prevents the creation of orders for items that are out of stock and ensures accurate stock deduction.

## Changes Implemented

### 1. Enforced Stock Checks in Business Logic
Modified `contexts/AppContext.tsx` to integrate `api.checkStockAvailability` into the following workflows:
- **Create Order**: Checks stock before creating a new order (both internal and public).
- **Update Order**: Checks stock before updating an existing order (e.g., adding items).

### 2. Fixed Critical Bug in Stock Deduction
Identified and fixed a bug in `AppContext.tsx` where `deductStockForOrder` was being called with an `orderId` (number) instead of the list of items (`OrderItem[]`).
- **Fix**: Now correctly passes `updatedOrder.items` to the deduction function when an order moves to `EN_PREPARACION`.

### 3. UI Improvements for Stock Safety
Modified `components/orders/SharedModals.tsx` (Order Editor):
- **Prevent Selection**: Added a check in `handleAddItem` to prevent adding items to the cart if they are marked as unavailable (`!disponible`).
- **User Feedback**: Displays a Toast error message "El producto 'X' no está disponible (Sin Stock)" if the user attempts to select an out-of-stock item.

## Verification Steps

To verify the implementation, please perform the following tests:

### Test 1: UI Prevention (Manual)
1.  Navigate to the **Orders** page.
2.  Click **"Nuevo Pedido"**.
3.  Find a product that is marked as **"AGOTADO"** (or has 0 stock).
4.  Try to click on it.
5.  **Expected Result**: The item is **NOT** added to the cart, and a red error toast appears saying it is not available.

### Test 2: API Enforcement (Simulation)
1.  Create an order with a product that has very low stock (e.g., 1 unit).
2.  (Optional) If you can simulate a race condition or force the request, try to add 2 units.
3.  **Expected Result**: The system will throw an error "Stock insuficiente..." and prevent the order creation.

### Test 3: Stock Deduction
1.  Create a valid order for a product.
2.  Change the order status to **"EN PREPARACIÓN"** (e.g., by clicking "Aceptar" on a new order).
3.  Check the **Inventory** page.
4.  **Expected Result**: The stock for the product (or its ingredients) should be deducted correctly.

## Conclusion
The system now has a robust layer of protection against overselling, ensuring that inventory levels are respected throughout the order lifecycle.
