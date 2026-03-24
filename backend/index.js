const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

function connectWithRetry() {
  const db = mysql.createConnection({
    host: "mysql", // nombre del servicio en docker-compose
    user: "root",
    password: "password",
    database: "testdb"
  });

  db.connect((err) => {
    if (err) {
      console.log("MySQL no listo, reintentando en 3 segundos...");
      setTimeout(connectWithRetry, 3000);
    } else {
      console.log("Conectado a MySQL ✅");

      // Guardamos la conexión en la app
      app.locals.db = db;
    }
  });
}

// Ejecutar conexión
connectWithRetry();

// Endpoint de prueba
app.get("/", (req, res) => {
  res.send("API funcionando 🚀");
});

// Endpoint que consulta la DB
app.get("/users", (req, res) => {
  const db = app.locals.db;

  if (!db) {
    return res.json({ error: "Base de datos aún no lista" });
  }

  db.query("SELECT 1 + 1 AS result", (err, results) => {
    if (err) {
      console.error("Error en query:", err);
      return res.json({ error: "Error en base de datos" });
    }
    res.json(results);
  });
});

// Iniciar servidor
app.listen(3000, () => {
  console.log("Servidor corriendo en puerto 3000 🚀");
});