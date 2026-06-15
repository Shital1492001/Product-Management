# 🚀 NestJS + MySQL — Product Management API (POC)

A **production-ready** NestJS REST API demonstrating all core NestJS concepts with MySQL database.

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| **NestJS 10** | Node.js framework |
| **TypeORM** | ORM for MySQL |
| **MySQL 8** | Relational database |
| **JWT + Passport** | Authentication |
| **bcrypt** | Password hashing |
| **class-validator** | DTO validation |
| **Swagger** | API documentation |

---

## 📚 NestJS Concepts Demonstrated

| Concept | File |
|---|---|
| **Module** | `*.module.ts` — Organizes feature code |
| **Controller** | `*.controller.ts` — Handles HTTP routes |
| **Service** | `*.service.ts` — Business logic |
| **Entity** | `*/entities/*.entity.ts` — TypeORM DB model |
| **DTO** | `*/dto/*.dto.ts` — Request/Response shapes |
| **Pipe** | `ValidationPipe`, `ParseIntPipe` |
| **Guard** | `JwtAuthGuard`, `RolesGuard` |
| **Interceptor** | `TransformInterceptor` |
| **Middleware** | `LoggerMiddleware` |
| **Filter** | `HttpExceptionFilter` |
| **Decorator** | `@Roles()`, `@CurrentUser()` |
| **Config** | `.env` via `ConfigModule` |

---

## 🗄️ Database Schema

```
users
  id, name, email, password, role, createdAt, updatedAt

categories
  id, name, description, createdAt, updatedAt

products
  id, name, description, price, stock, isActive,
  categoryId (FK), createdById (FK), createdAt, updatedAt
```

---

## ⚡ Quick Start

### 1. Install dependencies
```bash
npm install
```

### 2. Setup MySQL database
```sql
CREATE DATABASE product_db;
```

### 3. Configure environment
```bash
# Copy the example and fill in your values
cp .env.example .env
```

Edit `.env`:
```env
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=your_mysql_password
DB_DATABASE=product_db
JWT_SECRET=your_super_secret_key
JWT_EXPIRES_IN=7d
APP_PORT=3000
```

### 4. Run the application
```bash
# Development (with hot-reload)
npm run start:dev

# Production
npm run start:prod
```

### 5. Open Swagger Docs
```
http://localhost:3000/api/docs
```

---

## 📖 API Endpoints

### 🔐 Auth (Public)
```
POST /api/auth/register   — Register a new user
POST /api/auth/login      — Login and get JWT token
```

### 👤 Users (Protected)
```
GET    /api/users           — List all users (Admin only)
GET    /api/users/profile   — Get my profile
GET    /api/users/:id       — Get user by ID
PATCH  /api/users/:id       — Update user
DELETE /api/users/:id       — Delete user (Admin only)
```

### 🏷️ Categories (Protected)
```
POST   /api/categories      — Create category
GET    /api/categories      — List all categories
GET    /api/categories/:id  — Get category with its products
PATCH  /api/categories/:id  — Update category
DELETE /api/categories/:id  — Delete category
```

### 📦 Products (Protected)
```
POST   /api/products                         — Create product
GET    /api/products?page=1&limit=10&search=phone&categoryId=1  — List with pagination
GET    /api/products/:id                     — Get product detail
PATCH  /api/products/:id                     — Update product
DELETE /api/products/:id                     — Delete product
```

---

## 🧪 Testing Flow

### Step 1 — Register an admin user
```bash
POST /api/auth/register
{
  "name": "Admin User",
  "email": "admin@example.com",
  "password": "password123"
}
```

### Step 2 — Login and copy the accessToken
```bash
POST /api/auth/login
{
  "email": "admin@example.com",
  "password": "password123"
}
```

### Step 3 — Use the token in Swagger
Click **Authorize** in Swagger UI → paste the `accessToken`

### Step 4 — Create a category
```bash
POST /api/categories
{ "name": "Electronics", "description": "Electronic devices" }
```

### Step 5 — Create a product
```bash
POST /api/products
{
  "name": "iPhone 15 Pro",
  "description": "Latest Apple smartphone",
  "price": 999.99,
  "stock": 50,
  "categoryId": 1
}
```

### Step 6 — List products with filters
```bash
GET /api/products?page=1&limit=5&search=iphone
```

---

## 🔑 NestJS CLI Commands Used

```bash
# Create the project
nest new pocnestjs

# Generate modules
nest g module auth
nest g module users
nest g module categories
nest g module products

# Generate controllers
nest g controller auth
nest g controller users
nest g controller categories
nest g controller products

# Generate services
nest g service auth
nest g service users
nest g service categories
nest g service products

# Generate guards
nest g guard common/guards/jwt-auth
nest g guard common/guards/roles

# Generate interceptors
nest g interceptor common/interceptors/transform

# Generate middleware
nest g middleware common/middleware/logger

# Generate filters
nest g filter common/filters/http-exception
```

---

## 📂 Project Structure

```
src/
├── main.ts                          # App bootstrap (global setup)
├── app.module.ts                    # Root module
├── common/
│   ├── decorators/
│   │   ├── roles.decorator.ts       # @Roles() decorator
│   │   └── current-user.decorator.ts # @CurrentUser() decorator
│   ├── filters/
│   │   └── http-exception.filter.ts  # Global error handler
│   ├── guards/
│   │   ├── jwt-auth.guard.ts        # JWT authentication
│   │   └── roles.guard.ts           # Role-based access
│   ├── interceptors/
│   │   └── transform.interceptor.ts  # Response wrapper
│   └── middleware/
│       └── logger.middleware.ts      # Request logger
├── auth/
│   ├── auth.module.ts
│   ├── auth.controller.ts           # /auth/register, /auth/login
│   ├── auth.service.ts
│   ├── dto/
│   │   ├── login.dto.ts
│   │   └── register.dto.ts
│   └── strategies/
│       └── jwt.strategy.ts          # Passport JWT strategy
├── users/
│   ├── users.module.ts
│   ├── users.controller.ts          # CRUD /users
│   ├── users.service.ts
│   ├── dto/
│   │   ├── create-user.dto.ts
│   │   └── update-user.dto.ts
│   └── entities/
│       └── user.entity.ts           # users table
├── categories/
│   ├── categories.module.ts
│   ├── categories.controller.ts     # CRUD /categories
│   ├── categories.service.ts
│   ├── dto/
│   │   ├── create-category.dto.ts
│   │   └── update-category.dto.ts
│   └── entities/
│       └── category.entity.ts       # categories table
└── products/
    ├── products.module.ts
    ├── products.controller.ts       # CRUD /products
    ├── products.service.ts
    ├── dto/
    │   ├── create-product.dto.ts
    │   ├── update-product.dto.ts
    │   └── product-query.dto.ts     # Pagination/filter DTO
    └── entities/
        └── product.entity.ts        # products table
```
