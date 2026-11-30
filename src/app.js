const express = require("express");
const { initDatabase } = require("./database/init");
const recipeRoutes = require("./routes/recipe.routes");
const {
  malformedJsonHandler,
  notFoundHandler,
  errorHandler
} = require("./middleware/error.middleware");

initDatabase();

const app = express();

app.use(express.json());
app.use(malformedJsonHandler);
app.use("/api/recipes", recipeRoutes);
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
