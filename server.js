const app = require("./src/app");

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Recipe Book API server is running on http://localhost:${PORT}`);
});
