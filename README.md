# Event Management System - Backend

A comprehensive event management system built with Node.js, Express.js, and PostgreSQL using raw SQL queries.

## Features

- **User Authentication**: JWT-based authentication with role-based access control
- **Event Management**: CRUD operations for events with filtering and pagination
- **Event Registration**: Users can register for events
- **Admin Dashboard**: Admin-only endpoints for managing events and viewing registrations
- **Database**: PostgreSQL with raw SQL queries for database operations
- **Manual Database Setup**: Tables need to be created manually using the provided schema

## Prerequisites

- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd event-management-backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   Create a `.env` file in the root directory:
   ```env
   PORT=3000
   PG_DB_USER=your_db_user
   PG_DB_HOST=localhost
   PG_DB_NAME=event_management
   PG_DB_PASSWORD=your_db_password
   PG_DB_PORT=5432
   JWT_SECRET=your-super-secret-jwt-key
   ```

4. **Database Setup**
   - Create a PostgreSQL database named `event_management`
   - Run the schema file: `database/schema.sql` in pgAdmin or psql
   - The application will connect to the database and start the server

5. **Start the server**
   ```bash
   npm run dev
   ```

## Database Schema

The system uses 4 main tables:

### Users Table
- `id`: Primary key
- `name`: User's full name
- `email`: Unique email address
- `password_hash`: Hashed password
- `role`: 'admin' or 'user'
- `created_at`: Timestamp

### Locations Table
- `id`: Primary key
- `name`: Location name
- `address`: Full address
- `city`, `state`, `country`: Location details
- `created_at`: Timestamp

### Events Table
- `id`: Primary key
- `title`: Event title
- `description`: Event description
- `date`: Event date
- `location_id`: Foreign key to Location
- `created_by`: Foreign key to User
- `created_at`: Timestamp

### Event Registrations Table
- `id`: Primary key
- `user_id`: Foreign key to User
- `event_id`: Foreign key to Event
- `registration_date`: Registration timestamp
- `status`: 'registered' or 'cancelled'

## Raw SQL Benefits

Using raw SQL queries provides:

- **Direct Control**: Full control over database operations
- **Performance**: Optimized queries for specific use cases
- **Transparency**: Clear visibility of what queries are being executed
- **Flexibility**: Easy to modify and customize queries
- **Security**: Parameterized queries prevent SQL injection

## Development

**Start development server:**
```bash
npm run dev
```

**Start production server:**
```bash
npm start
```

## Next Steps

This backend is ready to be integrated with a React frontend. The API provides all necessary endpoints for:

- User authentication and authorization
- Event management with filtering and pagination
- Event registration system
- Admin dashboard functionality

The frontend can use the Context API for state management as specified in the requirements. 