# KitchenDash Backend Help

This guide shows how to create the database, sync tables, run the server, and test CRUD APIs on Windows PowerShell.

## Prerequisites
- Node.js 18+ (this project uses CommonJS)
- MySQL Server running on your machine
- `npm install` completed in `c:\resturantdeleivery\backend`

## Environment
Make sure `.env` exists in `c:\resturantdeleivery\backend` and matches your MySQL credentials.

Example (already present in this repo):
```
PORT=4000
DB_HOST=localhost
DB_PORT=3306
DB_NAME=kitchendash
DB_USER=root
DB_PASSWORD=123456789
JWT_SECRET=supersecretkey
JWT_EXPIRES_IN=7d
TAX_RATE=0.05
PACKING_FEE=0.50
DB_SYNC_ALTER=false
```

## Create Database
Creates `kitchendash` if it does not exist.
```
node scripts/init-db.js
```

## Create Tables (Sequelize Sync)
This will create all tables based on the Sequelize models in `models/index.js`.
```
node scripts/sync-db.js
```

## Seed Sample Data (Optional)
Seeds admin, manager, customer, menu, inventory, and a coupon.
```
npm run seed
```

## Run the Server
```
npm run dev
```
Server will start on `http://localhost:4000`.

Swagger docs:
```
http://localhost:4000/api-docs
```

## CRUD API Testing (PowerShell)
Below is a full Create, Read, Update, Delete flow for the Menu APIs.

1. Login as admin to get a token
```
$login = Invoke-RestMethod -Uri http://localhost:4000/api/auth/login -Method Post -ContentType 'application/json' -Body (@{email='admin@kitchendash.com';password='Password123'} | ConvertTo-Json)
$token = $login.token
$headers = @{ Authorization = "Bearer $token" }
```

2. Create a category (Create)
```
$catBody = @{ name='Test Category'; description='API test' } | ConvertTo-Json
$cat = Invoke-RestMethod -Uri http://localhost:4000/api/menu/categories -Method Post -Headers $headers -ContentType 'application/json' -Body $catBody
$cat.id
```

3. Create an item (Create)
```
$itemBody = @{ name='Test Item'; description='API test item'; basePrice=9.5; isAvailable=$true; MenuCategoryId=$cat.id } | ConvertTo-Json
$item = Invoke-RestMethod -Uri http://localhost:4000/api/menu/items -Method Post -Headers $headers -ContentType 'application/json' -Body $itemBody
$item.id
```

4. List items (Read)
```
Invoke-RestMethod -Uri 'http://localhost:4000/api/menu/items?page=1&limit=5' -Method Get
```

5. Update item (Update)
```
$updateBody = @{ basePrice=10.25; isAvailable=$false } | ConvertTo-Json
Invoke-RestMethod -Uri ("http://localhost:4000/api/menu/items/" + $item.id) -Method Put -Headers $headers -ContentType 'application/json' -Body $updateBody
```

6. Delete item (Delete)
```
Invoke-RestMethod -Uri ("http://localhost:4000/api/menu/items/" + $item.id) -Method Delete -Headers $headers
```

## Troubleshooting
- If you see `Missing DB env vars`, ensure `.env` exists in `c:\resturantdeleivery\backend`.
- If MySQL login fails, verify `DB_USER` and `DB_PASSWORD` in `.env`.
- If you change models, re-run:
```
node scripts/sync-db.js
```
