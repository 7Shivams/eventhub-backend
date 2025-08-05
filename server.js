import express from 'express';
import dotenv from 'dotenv';
import PG from 'pg';
import cors from 'cors'
import eventRoutes from './routes/event-routes.js';
import authRoutes from './routes/auth-routes.js';

const app = express();
dotenv.config();
const PORT = process.env.PORT;

app.use(express.json());
app.use(cors());
app.use(express.urlencoded({ extended: true }));

const { PG_DB_USER, PG_DB_HOST, PG_DB_NAME, PG_DB_PASSWORD, PG_DB_PORT } = process.env;

export const pool = new PG.Pool({
  database: PG_DB_NAME,
  user: PG_DB_USER,
  host: PG_DB_HOST,
  port: PG_DB_PORT,
  password: PG_DB_PASSWORD,
});

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/events", eventRoutes);

app.listen(PORT, () => {
  console.log(`Backend is running on http://localhost:${PORT}`);
});
