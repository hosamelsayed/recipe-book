# Recipe Book API

A simple, beginner-friendly REST API for managing cooking recipes and their ingredients. It allows users to create, view, update, delete, search, and categorize recipes.

## Technologies

- Node.js
- Express.js
- SQLite (better-sqlite3)

## Installation & Running

### Installation

```bash
git clone <repository-url>
cd recipe-book
npm install
```

### Running the Application

**Development Mode:**
```bash
npm run dev
```

**Production Mode:**
```bash
npm start
```

The server runs by default at `http://localhost:3000`.

## API Endpoints

### 1. Create a Recipe
- **Method:** `POST`
- **URL:** `/api/recipes`
- **Description:** Creates a new recipe with its ingredients.

**Request Body:**
```json
{
  "title": "Pancakes",
  "description": "Fluffy breakfast pancakes",
  "instructions": "Mix flour, milk, and egg. Cook on hot griddle.",
  "category": "Breakfast",
  "prep_time": 10,
  "cook_time": 15,
  "servings": 4,
  "ingredients": [
    { "name": "Flour", "quantity": 2, "unit": "cups" },
    { "name": "Milk", "quantity": 1.5, "unit": "cups" },
    { "name": "Egg", "quantity": 1, "unit": "piece" }
  ]
}
```

**Response (`201 Created`):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "Pancakes",
    "description": "Fluffy breakfast pancakes",
    "instructions": "Mix flour, milk, and egg. Cook on hot griddle.",
    "category": "Breakfast",
    "prep_time": 10,
    "cook_time": 15,
    "servings": 4,
    "created_at": "2026-11-30 20:00:00",
    "ingredients": [
      { "id": 1, "name": "Egg", "quantity": 1, "unit": "piece" },
      { "id": 2, "name": "Flour", "quantity": 2, "unit": "cups" },
      { "id": 3, "name": "Milk", "quantity": 1.5, "unit": "cups" }
    ]
  },
  "message": "Recipe created successfully"
}
```

---

### 2. Get All Recipes
- **Method:** `GET`
- **URL:** `/api/recipes` or `/api/recipes?page=1&limit=10`
- **Description:** Returns a paginated list of all recipes.

**Response (`200 OK`):**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "title": "Pancakes",
      "description": "Fluffy breakfast pancakes",
      "instructions": "Mix flour, milk, and egg. Cook on hot griddle.",
      "category": "Breakfast",
      "prep_time": 10,
      "cook_time": 15,
      "servings": 4,
      "created_at": "2026-11-30 20:00:00",
      "ingredients": [
        { "id": 1, "name": "Egg", "quantity": 1, "unit": "piece" },
        { "id": 2, "name": "Flour", "quantity": 2, "unit": "cups" },
        { "id": 3, "name": "Milk", "quantity": 1.5, "unit": "cups" }
      ]
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "totalPages": 1
  },
  "message": "Recipes retrieved successfully"
}
```

---

### 3. Get Single Recipe
- **Method:** `GET`
- **URL:** `/api/recipes/1`
- **Description:** Returns the details and ingredients of a recipe by ID.

**Response (`200 OK`):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "Pancakes",
    "description": "Fluffy breakfast pancakes",
    "instructions": "Mix flour, milk, and egg. Cook on hot griddle.",
    "category": "Breakfast",
    "prep_time": 10,
    "cook_time": 15,
    "servings": 4,
    "created_at": "2026-11-30 20:00:00",
    "ingredients": [
      { "id": 1, "name": "Egg", "quantity": 1, "unit": "piece" },
      { "id": 2, "name": "Flour", "quantity": 2, "unit": "cups" },
      { "id": 3, "name": "Milk", "quantity": 1.5, "unit": "cups" }
    ]
  },
  "message": "Recipe retrieved successfully"
}
```

---

### 4. Update Recipe
- **Method:** `PUT`
- **URL:** `/api/recipes/1`
- **Description:** Updates recipe details and replaces its ingredients.

**Request Body:**
```json
{
  "title": "Blueberry Pancakes",
  "description": "Pancakes with fresh blueberries",
  "instructions": "Mix ingredients, fold in blueberries, and cook on griddle.",
  "category": "Breakfast",
  "prep_time": 12,
  "cook_time": 15,
  "servings": 4,
  "ingredients": [
    { "name": "Flour", "quantity": 2, "unit": "cups" },
    { "name": "Blueberries", "quantity": 1, "unit": "cup" }
  ]
}
```

**Response (`200 OK`):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "Blueberry Pancakes",
    "description": "Pancakes with fresh blueberries",
    "instructions": "Mix ingredients, fold in blueberries, and cook on griddle.",
    "category": "Breakfast",
    "prep_time": 12,
    "cook_time": 15,
    "servings": 4,
    "created_at": "2026-11-30 20:00:00",
    "ingredients": [
      { "id": 4, "name": "Blueberries", "quantity": 1, "unit": "cup" },
      { "id": 2, "name": "Flour", "quantity": 2, "unit": "cups" }
    ]
  },
  "message": "Recipe updated successfully"
}
```

---

### 5. Delete Recipe
- **Method:** `DELETE`
- **URL:** `/api/recipes/1`
- **Description:** Deletes a recipe by its ID.

**Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Recipe deleted successfully"
}
```

---

### 6. Search Recipes
- **Method:** `GET`
- **URL:** `/api/recipes/search?q=pancake`
- **Description:** Searches recipes matching title, description, or ingredient name.

**Response (`200 OK`):**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "title": "Pancakes",
      "description": "Fluffy breakfast pancakes",
      "instructions": "Mix flour, milk, and egg. Cook on hot griddle.",
      "category": "Breakfast",
      "prep_time": 10,
      "cook_time": 15,
      "servings": 4,
      "created_at": "2026-11-30 20:00:00",
      "ingredients": [
        { "id": 1, "name": "Egg", "quantity": 1, "unit": "piece" },
        { "id": 2, "name": "Flour", "quantity": 2, "unit": "cups" },
        { "id": 3, "name": "Milk", "quantity": 1.5, "unit": "cups" }
      ]
    }
  ],
  "message": "Recipes retrieved successfully"
}
```

---

### 7. Filter by Category
- **Method:** `GET`
- **URL:** `/api/recipes/category/Breakfast`
- **Description:** Returns all recipes belonging to the specified category.

**Response (`200 OK`):**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "title": "Pancakes",
      "description": "Fluffy breakfast pancakes",
      "instructions": "Mix flour, milk, and egg. Cook on hot griddle.",
      "category": "Breakfast",
      "prep_time": 10,
      "cook_time": 15,
      "servings": 4,
      "created_at": "2026-11-30 20:00:00",
      "ingredients": [
        { "id": 1, "name": "Egg", "quantity": 1, "unit": "piece" },
        { "id": 2, "name": "Flour", "quantity": 2, "unit": "cups" },
        { "id": 3, "name": "Milk", "quantity": 1.5, "unit": "cups" }
      ]
    }
  ],
  "message": "Recipes in category 'Breakfast' retrieved successfully"
}
```
