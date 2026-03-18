# Canals Assessment API

A NestJS REST API for managing orders and warehouses with geolocation-based warehouse selection.

## Features

- **Order Management**: Create orders with items and customer information
- **Warehouse Management**: Manage warehouses with inventory
- **Geocoding**: Convert addresses to coordinates using Nominatim (OpenStreetMap)
- **Smart Warehouse Selection**: Automatically selects the nearest warehouse with sufficient stock
- **PostGIS Integration**: Distance calculations using PostgreSQL PostGIS
- **Swagger Documentation**: Interactive API documentation
- **Docker Support**: Easy deployment with Docker Compose

## Prerequisites

- Node.js 20+
- Docker & Docker Compose
- PostgreSQL with PostGIS (included via Docker)

## Setup

### Local Development

1. **Install dependencies**:

   ```bash
   npm install
   ```

2. **Set up environment variables**:

   ```bash
   # The .env file is already configured
   ```

3. **Start PostgreSQL with Docker**:

   ```bash
   docker compose up -d postgres
   ```

4. **Run database migrations**:

   ```bash
   npx prisma migrate dev
   ```

5. **Start the application**:
   ```bash
   npm run start:dev
   ```

### Docker Production

```bash
docker compose up -d
```

The API will be available at `http://localhost:3000`
Swagger documentation at `http://localhost:3000/api`

## Environment Variables

| Variable       | Description                  | Default                                                              |
| -------------- | ---------------------------- | -------------------------------------------------------------------- |
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://postgres:postgres@localhost:5432/canals?schema=public` |
| `PORT`         | Application port             | `3000`                                                               |

## API Endpoints

### Orders

| Method | Endpoint  | Description        |
| ------ | --------- | ------------------ |
| `POST` | `/orders` | Create a new order |

**Request Body:**

```json
{
  "customerId": "uuid",
  "address": {
    "street": "123 Main St",
    "city": "New York",
    "state": "NY",
    "postalCode": "10001",
    "country": "USA",
    "unit": "Apt 1"
  },
  "items": [
    {
      "productId": "uuid",
      "quantity": 5
    }
  ]
}
```

### Warehouses

| Method | Endpoint      | Description            |
| ------ | ------------- | ---------------------- |
| `POST` | `/warehouses` | Create a new warehouse |

## Architecture

```
src/
├── main.ts                 # Application entry point
├── app.module.ts           # Root module
├── prisma.service.ts       # Database service with warehouse queries
├── geocoding/
│   └── geocoding.service.ts # Address to coordinates conversion
├── orders/
│   ├── orders.controller.ts # Order endpoints
│   ├── orders.service.ts    # Order business logic
│   └── dto/               # Data transfer objects
└── warehouses/
    ├── warehouses.controller.ts
    ├── warehouses.service.ts
    └── dto/
```

## Database Schema

- **Warehouse**: id, name, address, latitude, longitude
- **WarehouseItem**: warehouseId, productId, quantity
- **Order**: id, customerId, warehouseId, status, createdAt
- **OrderItem**: orderId, productId, quantity

## Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:cov
```

## Technology Stack

- **Framework**: NestJS
- **Database**: PostgreSQL with PostGIS
- **ORM**: Prisma
- **Validation**: class-validator
- **API Docs**: Swagger (OpenAPI)
- **Containerization**: Docker & Docker Compose
