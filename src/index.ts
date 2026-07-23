import express from "express";
import passport from "passport"
import "./db/sqlite"

const app = express();

app.get("/oauth/google", );

app.use((req, res) => {
  res.status(404).send({
    error: "Not found",
    status: 404,
    message: `unknown url`
  });
})

app.listen(8080, () => {
  console.log("server running at http://localhost:8080");
});