# Team Planner

A web application for planning teams based on employee skills.

## Requirements

**Node.js 22.5+ is required** to use the built-in `node:sqlite` module.

### Using nvm to switch Node.js version:

```bash
# Install Node.js 25.2.1 (or any version >= 22.5)
nvm install 25.2.1

# Use the installed version
nvm use 25.2.1

# (Optional) Set as default
nvm alias default 25.2.1
```

## Installation

```bash
npm install
```

## Development

The application consists of two servers:

### Run both frontend and backend together (recommended):

```bash
npm run dev:all
```

This will start:

- **Frontend**: Vite dev server on http://localhost:5173
- **Backend**: Express API server on http://localhost:3001

### Or run separately:

**Frontend only:**

```bash
npm run dev
```

**Backend only:**

```bash
npm run server
```

## API Endpoints

- `GET /api/employees` - Returns all employees with their skills
- `GET /api/health` - Health check endpoint

## Database

The application uses SQLite (via Node.js built-in `node:sqlite` module) to store employee data.

- Database file: `backend/employees.db`
- The database is automatically created and seeded with initial data on first run

## Testing

The project includes comprehensive unit tests for the team formation algorithms.

### Run Tests

```bash
# Run all tests once
npm test

# Run tests in watch mode (re-runs on file changes)
npm run test:watch

# Open interactive Vitest UI
npm run test:ui

# Generate coverage report
npm run test:coverage
```

### Test Structure

- **Test files**: Located in `src/__tests__/`
  - `helpers.test.js` - Tests for `isSufficient` and `isMinimal` helper functions
  - `depth_first.test.js` - Tests for backtracking algorithm
  - `powerset.test.js` - Tests for power set algorithm and cross-algorithm comparison

- **Coverage**: Tests validate correctness, edge cases, and ensure both algorithms produce identical results

- **Performance tests**: For performance benchmarking, see `src/algorithm/benchmark_tests.js` (run separately with Node.js)

## Project Structure

```
teamplanner/
├── backend/
│   ├── server.js      # Express API server
│   ├── database.js    # SQLite database setup and queries
│   └── employees.db   # SQLite database file (created on first run)
├── src/
│   ├── __tests__/        # Unit tests
│   ├── lib/
│   │   └── employees.js  # Frontend API client
│   ├── algorithm/        # Team generation algorithms
│   ├── ui/               # UI components
│   └── index.html
└── package.json
```

## Troubleshooting

### "No such built-in module: node:sqlite"

This error means you're using Node.js < 22.5. Use nvm to switch to a newer version:

```bash
nvm use 25.2.1
```

### Backend connection failed

Make sure both servers are running:

```bash
npm run dev:all
```

Or check that the backend is running on port 3001:

```bash
curl http://localhost:3001/api/health
```
