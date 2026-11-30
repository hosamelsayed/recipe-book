const db = require("../database/database");

const getIngredientsForRecipeStmt = db.prepare(`
  SELECT 
    i.id,
    i.name,
    ri.quantity,
    ri.unit
  FROM recipe_ingredients ri
  JOIN ingredients i ON ri.ingredient_id = i.id
  WHERE ri.recipe_id = ?
  ORDER BY i.name ASC
`);

const getRecipeByIdStmt = db.prepare(`
  SELECT id, title, description, instructions, category, prep_time, cook_time, servings, created_at
  FROM recipes
  WHERE id = ?
`);

const countRecipesStmt = db.prepare(`
  SELECT COUNT(*) as total FROM recipes
`);

const getPaginatedRecipesStmt = db.prepare(`
  SELECT id, title, description, instructions, category, prep_time, cook_time, servings, created_at
  FROM recipes
  ORDER BY id DESC
  LIMIT ? OFFSET ?
`);

const insertRecipeStmt = db.prepare(`
  INSERT INTO recipes (title, description, instructions, category, prep_time, cook_time, servings)
  VALUES (?, ?, ?, ?, ?, ?, ?)
`);

const updateRecipeStmt = db.prepare(`
  UPDATE recipes
  SET title = ?, description = ?, instructions = ?, category = ?, prep_time = ?, cook_time = ?, servings = ?
  WHERE id = ?
`);

const deleteRecipeStmt = db.prepare(`
  DELETE FROM recipes WHERE id = ?
`);

const findIngredientByNameStmt = db.prepare(`
  SELECT id, name FROM ingredients WHERE name = ? COLLATE NOCASE
`);

const insertIngredientStmt = db.prepare(`
  INSERT INTO ingredients (name) VALUES (?)
`);

const insertRecipeIngredientStmt = db.prepare(`
  INSERT INTO recipe_ingredients (recipe_id, ingredient_id, quantity, unit)
  VALUES (?, ?, ?, ?)
`);

const deleteRecipeIngredientsStmt = db.prepare(`
  DELETE FROM recipe_ingredients WHERE recipe_id = ?
`);

const searchRecipesStmt = db.prepare(`
  SELECT DISTINCT r.id, r.title, r.description, r.instructions, r.category, r.prep_time, r.cook_time, r.servings, r.created_at
  FROM recipes r
  LEFT JOIN recipe_ingredients ri ON r.id = ri.recipe_id
  LEFT JOIN ingredients i ON ri.ingredient_id = i.id
  WHERE r.title LIKE ? OR r.description LIKE ? OR i.name LIKE ?
  ORDER BY r.id DESC
`);

const getRecipesByCategoryStmt = db.prepare(`
  SELECT id, title, description, instructions, category, prep_time, cook_time, servings, created_at
  FROM recipes
  WHERE category = ? COLLATE NOCASE
  ORDER BY id DESC
`);

function attachIngredients(recipe) {
  if (!recipe) return null;
  const ingredients = getIngredientsForRecipeStmt.all(recipe.id);
  return {
    ...recipe,
    ingredients
  };
}

function getOrCreateIngredientId(name) {
  const trimmedName = name.trim();
  const existing = findIngredientByNameStmt.get(trimmedName);
  if (existing) {
    return existing.id;
  }
  const result = insertIngredientStmt.run(trimmedName);
  return result.lastInsertRowid;
}

function getAllRecipes({ page = 1, limit = 10 } = {}) {
  const parsedPage = Math.max(1, parseInt(page, 10) || 1);
  const parsedLimit = Math.max(1, Math.min(100, parseInt(limit, 10) || 10));
  const offset = (parsedPage - 1) * parsedLimit;

  const total = countRecipesStmt.get().total;
  const totalPages = Math.ceil(total / parsedLimit) || 1;

  const recipes = getPaginatedRecipesStmt.all(parsedLimit, offset);
  const recipesWithIngredients = recipes.map(attachIngredients);

  return {
    recipes: recipesWithIngredients,
    pagination: {
      page: parsedPage,
      limit: parsedLimit,
      total,
      totalPages
    }
  };
}

function getRecipeById(id) {
  const recipe = getRecipeByIdStmt.get(id);
  if (!recipe) return null;
  return attachIngredients(recipe);
}

const createRecipe = db.transaction((data) => {
  const {
    title,
    description = null,
    instructions,
    category,
    prep_time = 0,
    cook_time = 0,
    servings = 1,
    ingredients
  } = data;

  const recipeResult = insertRecipeStmt.run(
    title.trim(),
    description ? description.trim() : null,
    instructions.trim(),
    category.trim(),
    prep_time,
    cook_time,
    servings
  );

  const recipeId = recipeResult.lastInsertRowid;

  for (const item of ingredients) {
    const ingredientId = getOrCreateIngredientId(item.name);
    insertRecipeIngredientStmt.run(
      recipeId,
      ingredientId,
      Number(item.quantity),
      item.unit.trim()
    );
  }

  return attachIngredients(getRecipeByIdStmt.get(recipeId));
});

const updateRecipe = db.transaction((id, data) => {
  const existing = getRecipeByIdStmt.get(id);
  if (!existing) return null;

  const {
    title,
    description = null,
    instructions,
    category,
    prep_time = 0,
    cook_time = 0,
    servings = 1,
    ingredients
  } = data;

  updateRecipeStmt.run(
    title.trim(),
    description ? description.trim() : null,
    instructions.trim(),
    category.trim(),
    prep_time,
    cook_time,
    servings,
    id
  );

  deleteRecipeIngredientsStmt.run(id);

  for (const item of ingredients) {
    const ingredientId = getOrCreateIngredientId(item.name);
    insertRecipeIngredientStmt.run(
      id,
      ingredientId,
      Number(item.quantity),
      item.unit.trim()
    );
  }

  return attachIngredients(getRecipeByIdStmt.get(id));
});

function deleteRecipe(id) {
  const existing = getRecipeByIdStmt.get(id);
  if (!existing) return false;

  deleteRecipeStmt.run(id);
  return true;
}

function searchRecipes(query) {
  const searchTerm = `%${query.trim()}%`;
  const recipes = searchRecipesStmt.all(searchTerm, searchTerm, searchTerm);
  return recipes.map(attachIngredients);
}

function getRecipesByCategory(category) {
  const recipes = getRecipesByCategoryStmt.all(category.trim());
  return recipes.map(attachIngredients);
}

module.exports = {
  getAllRecipes,
  getRecipeById,
  createRecipe,
  updateRecipe,
  deleteRecipe,
  searchRecipes,
  getRecipesByCategory
};
