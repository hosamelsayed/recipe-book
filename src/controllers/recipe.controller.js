const recipeService = require("../services/recipe.service");

function validateRecipePayload(body) {
  if (!body || typeof body !== "object") {
    return "Request body must be a valid JSON object";
  }

  const { title, instructions, category, prep_time, cook_time, servings, ingredients } = body;

  if (!title || typeof title !== "string" || !title.trim()) {
    return "Title is required and must be a non-empty string";
  }

  if (!instructions || typeof instructions !== "string" || !instructions.trim()) {
    return "Instructions are required and must be a non-empty string";
  }

  if (!category || typeof category !== "string" || !category.trim()) {
    return "Category is required and must be a non-empty string";
  }

  if (prep_time !== undefined && prep_time !== null) {
    if (typeof prep_time !== "number" || !Number.isInteger(prep_time) || prep_time < 0) {
      return "prep_time must be a non-negative integer";
    }
  }

  if (cook_time !== undefined && cook_time !== null) {
    if (typeof cook_time !== "number" || !Number.isInteger(cook_time) || cook_time < 0) {
      return "cook_time must be a non-negative integer";
    }
  }

  if (servings !== undefined && servings !== null) {
    if (typeof servings !== "number" || !Number.isInteger(servings) || servings < 1) {
      return "servings must be an integer greater than or equal to 1";
    }
  }

  if (!Array.isArray(ingredients) || ingredients.length === 0) {
    return "A recipe must contain at least one ingredient";
  }

  const seenIngredients = new Set();
  for (let i = 0; i < ingredients.length; i++) {
    const item = ingredients[i];
    if (!item || typeof item !== "object") {
      return `Ingredient at index ${i} must be an object with name, quantity, and unit`;
    }

    if (!item.name || typeof item.name !== "string" || !item.name.trim()) {
      return `Ingredient at index ${i} must have a non-empty name`;
    }

    const normalizedName = item.name.trim().toLowerCase();
    if (seenIngredients.has(normalizedName)) {
      return `Duplicate ingredient '${item.name.trim()}' found in ingredients list. Please combine them into a single entry`;
    }
    seenIngredients.add(normalizedName);

    if (
      item.quantity === undefined ||
      item.quantity === null ||
      typeof item.quantity !== "number" ||
      isNaN(item.quantity) ||
      item.quantity <= 0
    ) {
      return `Ingredient '${item.name.trim()}' must have a quantity greater than zero`;
    }

    if (!item.unit || typeof item.unit !== "string" || !item.unit.trim()) {
      return `Ingredient '${item.name.trim()}' must have a non-empty unit`;
    }
  }

  return null;
}

function parseRecipeId(idParam) {
  const id = Number(idParam);
  if (!Number.isInteger(id) || id <= 0) {
    return null;
  }
  return id;
}

function createRecipe(req, res, next) {
  try {
    const validationError = validateRecipePayload(req.body);
    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError
      });
    }

    const created = recipeService.createRecipe(req.body);

    return res.status(201).json({
      success: true,
      data: created,
      message: "Recipe created successfully"
    });
  } catch (error) {
    return next(error);
  }
}

function getAllRecipes(req, res, next) {
  try {
    const { page, limit } = req.query;

    if (page !== undefined) {
      const parsedPage = Number(page);
      if (!Number.isInteger(parsedPage) || parsedPage <= 0) {
        return res.status(400).json({
          success: false,
          message: "Query parameter 'page' must be a positive integer"
        });
      }
    }

    if (limit !== undefined) {
      const parsedLimit = Number(limit);
      if (!Number.isInteger(parsedLimit) || parsedLimit <= 0) {
        return res.status(400).json({
          success: false,
          message: "Query parameter 'limit' must be a positive integer"
        });
      }
    }

    const result = recipeService.getAllRecipes({ page, limit });

    return res.status(200).json({
      success: true,
      data: result.recipes,
      pagination: result.pagination,
      message: "Recipes retrieved successfully"
    });
  } catch (error) {
    return next(error);
  }
}

function getRecipeById(req, res, next) {
  try {
    const id = parseRecipeId(req.params.id);
    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Invalid recipe ID. Must be a positive integer"
      });
    }

    const recipe = recipeService.getRecipeById(id);
    if (!recipe) {
      return res.status(404).json({
        success: false,
        message: "Recipe not found"
      });
    }

    return res.status(200).json({
      success: true,
      data: recipe,
      message: "Recipe retrieved successfully"
    });
  } catch (error) {
    return next(error);
  }
}

function updateRecipe(req, res, next) {
  try {
    const id = parseRecipeId(req.params.id);
    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Invalid recipe ID. Must be a positive integer"
      });
    }

    const validationError = validateRecipePayload(req.body);
    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError
      });
    }

    const updated = recipeService.updateRecipe(id, req.body);
    if (!updated) {
      return res.status(404).json({
        success: false,
        message: "Recipe not found"
      });
    }

    return res.status(200).json({
      success: true,
      data: updated,
      message: "Recipe updated successfully"
    });
  } catch (error) {
    return next(error);
  }
}

function deleteRecipe(req, res, next) {
  try {
    const id = parseRecipeId(req.params.id);
    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Invalid recipe ID. Must be a positive integer"
      });
    }

    const deleted = recipeService.deleteRecipe(id);
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Recipe not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Recipe deleted successfully"
    });
  } catch (error) {
    return next(error);
  }
}

function searchRecipes(req, res, next) {
  try {
    const { q } = req.query;
    if (!q || typeof q !== "string" || !q.trim()) {
      return res.status(400).json({
        success: false,
        message: "Search query parameter 'q' is required and must not be empty"
      });
    }

    const recipes = recipeService.searchRecipes(q);

    return res.status(200).json({
      success: true,
      data: recipes,
      message: "Recipes retrieved successfully"
    });
  } catch (error) {
    return next(error);
  }
}

function getRecipesByCategory(req, res, next) {
  try {
    const { category } = req.params;
    if (!category || typeof category !== "string" || !category.trim()) {
      return res.status(400).json({
        success: false,
        message: "Category parameter is required and must not be empty"
      });
    }

    const recipes = recipeService.getRecipesByCategory(category);

    return res.status(200).json({
      success: true,
      data: recipes,
      message: `Recipes in category '${category.trim()}' retrieved successfully`
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  createRecipe,
  getAllRecipes,
  getRecipeById,
  updateRecipe,
  deleteRecipe,
  searchRecipes,
  getRecipesByCategory
};
