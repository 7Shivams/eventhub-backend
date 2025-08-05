import { pool } from '../server.js';

export const getAllEvents = async (req, res) => {
  try {
    const { date, category, location, page = 1, limit = 5 } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT 
        e.id, e.title, e.description, e.date, e.category, e.created_at,
        l.name as location_name, l.address, l.city, l.state, l.country,
        u.name as created_by_name
      FROM events e
      JOIN locations l ON e.location_id = l.id
      JOIN users u ON e.created_by = u.id
      WHERE 1=1
    `;
    const queryParams = [];
    let paramCount = 0;

    if (date) {
      paramCount++;
      query += ` AND e.date = $${paramCount}`;
      queryParams.push(date);
    }

    if (category) {
      paramCount++;
      query += ` AND e.category = $${paramCount}`;
      queryParams.push(category);
    }

    if (location) {
      paramCount++;
      query += ` AND (l.city ILIKE $${paramCount} OR l.state ILIKE $${paramCount} OR l.country ILIKE $${paramCount})`;
      queryParams.push(`%${location}%`);
    }

    paramCount++;
    query += ` ORDER BY e.date ASC LIMIT $${paramCount}`;
    queryParams.push(limit);

    paramCount++;
    query += ` OFFSET $${paramCount}`;
    queryParams.push(offset);

    const result = await pool.query(query, queryParams);

    let countQuery = `
      SELECT COUNT(*) as total
      FROM events e
      JOIN locations l ON e.location_id = l.id
      WHERE 1=1
    `;
    const countParams = [];
    let countParamCount = 0;

    if (date) {
      countParamCount++;
      countQuery += ` AND e.date = $${countParamCount}`;
      countParams.push(date);
    }

    if (category) {
      countParamCount++;
      countQuery += ` AND e.category = $${countParamCount}`;
      countParams.push(category);
    }

    if (location) {
      countParamCount++;
      countQuery += ` AND (l.city ILIKE $${countParamCount} OR l.state ILIKE $${countParamCount} OR l.country ILIKE $${countParamCount})`;
      countParams.push(`%${location}%`);
    }

    const countResult = await pool.query(countQuery, countParams);
    const total = parseInt(countResult.rows[0].total);

    res.status(200).json({
      events: result.rows,
      pagination: {
        current_page: parseInt(page),
        total_pages: Math.ceil(total / limit),
        total_items: total,
        items_per_page: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Get events error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getEventById = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(`
      SELECT 
        e.id, e.title, e.description, e.date, e.category, e.created_at,
        l.id as location_id, l.name as location_name, l.address, l.city, l.state, l.country,
        u.id as created_by_id, u.name as created_by_name
      FROM events e
      JOIN locations l ON e.location_id = l.id
      JOIN users u ON e.created_by = u.id
      WHERE e.id = $1
    `, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }

    res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error('Get event by ID error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const createEvent = async (req, res) => {
  try {
    const { title, description, date, category, location_id } = req.body;
    const created_by = req.user.id;

    if (!title || !description || !date || !category || !location_id) {
      return res.status(400).json({ 
        error: 'Title, description, date, category, and location_id are required' 
      });
    }

    const locationCheck = await pool.query('SELECT id FROM locations WHERE id = $1', [location_id]);
    if (locationCheck.rows.length === 0) {
      return res.status(400).json({ error: 'Location not found' });
    }

    const result = await pool.query(`
      INSERT INTO events (title, description, date, category, location_id, created_by)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id, title, description, date, category, location_id, created_by, created_at
    `, [title, description, date, category, location_id, created_by]);

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Create event error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const updateEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, date, category, location_id } = req.body;

    const eventCheck = await pool.query('SELECT id FROM events WHERE id = $1', [id]);
    if (eventCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }

    const updateFields = [];
    const queryParams = [];
    let paramCount = 0;

    if (title !== undefined) {
      paramCount++;
      updateFields.push(`title = $${paramCount}`);
      queryParams.push(title);
    }

    if (description !== undefined) {
      paramCount++;
      updateFields.push(`description = $${paramCount}`);
      queryParams.push(description);
    }

    if (date !== undefined) {
      paramCount++;
      updateFields.push(`date = $${paramCount}`);
      queryParams.push(date);
    }

    if (category !== undefined) {
      paramCount++;
      updateFields.push(`category = $${paramCount}`);
      queryParams.push(category);
    }

    if (location_id !== undefined) {
      const locationCheck = await pool.query('SELECT id FROM locations WHERE id = $1', [location_id]);
      if (locationCheck.rows.length === 0) {
        return res.status(400).json({ error: 'Location not found' });
      }
      paramCount++;
      updateFields.push(`location_id = $${paramCount}`);
      queryParams.push(location_id);
    }

    if (updateFields.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    paramCount++;
    queryParams.push(id);

    const query = `
      UPDATE events 
      SET ${updateFields.join(', ')}
      WHERE id = $${paramCount}
      RETURNING id, title, description, date, category, location_id, created_by, created_at
    `;

    const result = await pool.query(query, queryParams);

    res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error('Update event error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const deleteEvent = async (req, res) => {
  try {
    const { id } = req.params;

    const eventCheck = await pool.query('SELECT id FROM events WHERE id = $1', [id]);
    if (eventCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }

    await pool.query('DELETE FROM event_registrations WHERE event_id = $1', [id]);
    await pool.query('DELETE FROM events WHERE id = $1', [id]);

    res.status(200).json({ message: 'Event deleted successfully' });
  } catch (error) {
    console.error('Delete event error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const registerForEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const user_id = req.user.id;

    const eventCheck = await pool.query('SELECT id FROM events WHERE id = $1', [id]);
    if (eventCheck.rows.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }

    const existingRegistration = await pool.query(
      'SELECT id FROM event_registrations WHERE user_id = $1 AND event_id = $2',
      [user_id, id]
    );

    if (existingRegistration.rows.length > 0) {
      return res.status(400).json({ error: 'User is already registered for this event' });
    }

    const result = await pool.query(`
      INSERT INTO event_registrations (user_id, event_id)
      VALUES ($1, $2)
      RETURNING id, user_id, event_id, registration_date, status
    `, [user_id, id]);

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Event registration error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getUserRegistrations = async (req, res) => {
  try {
    const user_id = req.user.id;

    const result = await pool.query(`
      SELECT 
        er.id, er.registration_date, er.status,
        e.id as event_id, e.title, e.description, e.date, e.category,
        l.name as location_name, l.address, l.city, l.state, l.country
      FROM event_registrations er
      JOIN events e ON er.event_id = e.id
      JOIN locations l ON e.location_id = l.id
      WHERE er.user_id = $1
      ORDER BY er.registration_date DESC
    `, [user_id]);

    res.status(200).json(result.rows);
  } catch (error) {
    console.error('Get user registrations error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getAllRegistrations = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        er.id, er.registration_date, er.status,
        u.id as user_id, u.name as user_name, u.email as user_email,
        e.id as event_id, e.title, e.description, e.date, e.category,
        l.name as location_name, l.address, l.city, l.state, l.country
      FROM event_registrations er
      JOIN users u ON er.user_id = u.id
      JOIN events e ON er.event_id = e.id
      JOIN locations l ON e.location_id = l.id
      ORDER BY er.registration_date DESC
    `);

    res.status(200).json(result.rows);
  } catch (error) {
    console.error('Get all registrations error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getAllLocations = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM locations ORDER BY name');
    res.status(200).json(result.rows);
  } catch (error) {
    console.error('Get locations error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const createLocation = async (req, res) => {
  try {
    const { name, address, city, state, country } = req.body;

    if (!name || !address || !city || !state || !country) {
      return res.status(400).json({ 
        error: 'Name, address, city, state, and country are required' 
      });
    }

    const result = await pool.query(`
      INSERT INTO locations (name, address, city, state, country)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id, name, address, city, state, country, created_at
    `, [name, address, city, state, country]);

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Create location error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};