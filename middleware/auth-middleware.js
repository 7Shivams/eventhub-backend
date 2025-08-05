import jwt from 'jsonwebtoken';
import { pool } from '../server.js';

export const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    console.log("authHeader", authHeader)
    const token = authHeader && authHeader.split(' ')[1];
    console.log("token", token)

    if (!token) {
      return res.status(401).json({ error: 'Access token required' });
    }
    console.log("process.env.JWT_SECRET", process.env.JWT_SECRET)
    console.log("token", token)
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log("decoded", decoded)
    
    const result = await pool.query('SELECT id, name, email, role FROM users WHERE id = $1', [decoded.userId]);
    console.log("Result", result)
    
    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid token' });
    }

    req.user = result.rows[0];
    next();
  } catch (error) {
    return res.status(403).json({ error: 'Invalid token' });
  }
};

export const requireAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
};

export const requireUser = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  next();
}; 