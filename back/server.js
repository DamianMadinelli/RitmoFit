const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const authMiddleware = require("./middleware/authMiddleware");
const authRouter = require("./routes/auth");
const profileRouter = require("./routes/profile");
const claseRouter = require("./routes/clase");
const reservaRouter = require("./routes/reserva");
const sedeRouter = require("./routes/sede");
const notificacionRouter = require("./routes/notificacion");
const calificacionRouter = require("./routes/calificacion");
const { swaggerUi, swaggerSpec } = require("./swagger");

dotenv.config();

const app = express();

// Logger middleware (sólo datos esenciales de cada request)
const logger = (req, res, next) => {
  const start = Date.now();
  res.on("finish", () => {
    const duration = Date.now() - start;
    console.log(
      `${req.method} ${req.originalUrl} -> ${res.statusCode} (${duration}ms)`
    );
  });
  next();
};

// Middleware
app.use(
  cors({
    origin: true, // Permitir todos los orígenes para desarrollo móvil
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
  })
);

app.use(express.json());
app.use(logger);

// Rutas principales
app.get("/api/health", (req, res) => {
  res.json({
    status: "OK",
    message: "Servidor funcionando correctamente",
    timestamp: new Date().toISOString(),
    port: process.env.PORT,
  });
});

app.use("/api/auth", authRouter);
app.use("/api/profile", profileRouter);
app.use("/api/clase", claseRouter);
app.use("/api/reserva", reservaRouter);
app.use("/api/sede", sedeRouter);
app.use("/api/notificacion", notificacionRouter);
app.use("/api/calificacion", calificacionRouter);
app.use("/api/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Middleware de manejo de errores 404
app.use((req, res, next) => {
  res.status(404).json({
    error: "Ruta no encontrada",
    method: req.method,
    url: req.originalUrl,
  });
});

// Middleware de manejo de errores generales
app.use((err, req, res, next) => {
  console.error("❌ Error interno del servidor:", err);
  res.status(500).json({
    error: "Error interno del servidor",
    message: err.message,
  });
});

// --- Conexión a MongoDB (singleton) ---
let mongooseConnectionPromise;
function connectToDatabase() {
  if (!mongooseConnectionPromise) {
    mongooseConnectionPromise = mongoose.connect(process.env.MONGODB_URI, {});
    mongoose.connection.on("connected", () => {
      console.log("MongoDB connected");
    });
    mongoose.connection.on("error", (err) => {
      console.error("MongoDB connection error:", err);
    });
  }
  return mongooseConnectionPromise;
}

connectToDatabase().then(() => {
  const port = process.env.PORT;
  app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
  });
});
