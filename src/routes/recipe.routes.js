const express = require("express");
const recipeController = require("../controllers/recipe.controller");

const router = express.Router();

router.get("/search", recipeController.searchRecipes);
router.get("/category/:category", recipeController.getRecipesByCategory);

router.post("/", recipeController.createRecipe);
router.get("/", recipeController.getAllRecipes);
router.get("/:id", recipeController.getRecipeById);
router.put("/:id", recipeController.updateRecipe);
router.delete("/:id", recipeController.deleteRecipe);

module.exports = router;
