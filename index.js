import express from "express";
import { matcheRouter } from "./src/routes/match.route.js";

const app = express();
const PORT = 8000;

app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "Welcome to the Sportz API!" });
});

app.use("/matches", matcheRouter);

app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});
