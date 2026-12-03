// Serveur Express du Musée 2046.
const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Sert aussi le frontend, pour tout lancer avec une seule commande.
app.use(express.static(path.join(__dirname, "..", "..", "frontend")));

// GET /api/oeuvres : toutes les œuvres du musée (à déplacer dans routes/ et controllers/).
app.get("/api/oeuvres", (req, res) => {
  const fichier = path.join(__dirname, "data", "oeuvres.json");
  res.json(JSON.parse(fs.readFileSync(fichier, "utf-8")));
});

app.listen(PORT, () => console.log(`Musée 2046 sur http://localhost:${PORT}`));
