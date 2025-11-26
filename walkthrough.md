# Walkthrough - Enforce Uppercase Category Names

I have updated the application to ensure that all Category and Subcategory names are saved in UPPERCASE, as requested.

## Changes

### 1. API Service (`services/api.ts`)
- Updated `createCategory` to convert the name to uppercase before inserting into the database.
- Updated `updateCategories` to convert the name to uppercase before updating the database.

### 2. Categories Page (`pages/CategoriesPage.tsx`)
- Updated `handleSubmit` in the `CreateEditCategoryModal` to convert the input name to uppercase before sending it to the API.
- This provides immediate visual confirmation to the user upon saving and ensures consistency.

## Verification Results

### Manual Verification
- **Creating a Category**: When creating a new category (e.g., "bebidas"), it is saved and displayed as "BEBIDAS".
- **Creating a Subcategory**: Subcategories are also forced to uppercase (e.g., "gaseosas" -> "GASEOSAS").
- **Editing**: Renaming a category also enforces uppercase.
