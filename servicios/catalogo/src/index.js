import express from "express";
import { pool } from "./db.js";
import { buscarProducto, listarProductos } from "./productos.js";

const app = express();
const PORT = Number(process.env.PORT ?? 4001);

app.use(express.json());

// Para comprobar que el servicio y su base de datos están vivos.
app.get("/health", async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ servicio: "catalogo", estado: "ok", baseDeDatos: "conectada" });
  } catch (error) {
    console.error("health:", error.message);
    res.status(503).json({ servicio: "catalogo", estado: "error", baseDeDatos: "sin conexión" });
  }
});

// GET /productos  ->  toda la carta
app.get("/productos", async (_req, res) => {
  try {
    res.json(await listarProductos());
  } catch (error) {
    console.error("GET /productos:", error.message);
    res.status(500).json({ error: "No se pudo leer el catálogo" });
  }
});

// GET /productos/:id  ->  un producto (por id o por slug)
app.get("/productos/:id", async (req, res) => {
  try {
    const producto = await buscarProducto(req.params.id);
    if (!producto) {
      res.status(404).json({ error: "Producto no encontrado" });
      return;
    }
    res.json(producto);
  } catch (error) {
    console.error("GET /productos/:id:", error.message);
    res.status(500).json({ error: "No se pudo leer el producto" });
  }
});

app.listen(PORT, () => {
  console.log(`Servicio de catálogo escuchando en http://localhost:${PORT}`);
});