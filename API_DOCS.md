# Game Keys Market - API Documentation

## Base URL
```
http://localhost:3000/api
```

## Authentication

### Register User
**POST** `/auth/register`

Request:
```json
{
  "username": "string",
  "email": "string@email.com",
  "password": "string"
}
```

Response (Success):
```json
{
  "message": "User registered successfully"
}
```

---

### Login User
**POST** `/auth/login`

Request:
```json
{
  "email": "string@email.com",
  "password": "string"
}
```

Response (Success):
```json
{
  "token": "jwt_token_here",
  "username": "string",
  "isAdmin": boolean
}
```

---

## Games

### Get All Games
**GET** `/games`

Response:
```json
[
  {
    "id": 1,
    "title": "The Witcher 3",
    "description": "Adventure RPG",
    "price": 299,
    "stock": 10,
    "emoji": "🧙",
    "createdAt": "2026-01-15T10:00:00Z"
  }
]
```

---

### Get Game by ID
**GET** `/games/:id`

Response:
```json
{
  "id": 1,
  "title": "The Witcher 3",
  "description": "Adventure RPG",
  "price": 299,
  "stock": 10,
  "emoji": "🧙",
  "createdAt": "2026-01-15T10:00:00Z"
}
```

---

### Add Game (Admin Only)
**POST** `/games`

Headers:
```
Authorization: Bearer <jwt_token>
```

Request:
```json
{
  "title": "string",
  "description": "string",
  "price": number,
  "stock": number,
  "emoji": "string"
}
```

Response:
```json
{
  "id": 1,
  "message": "Game added"
}
```

---

### Update Game (Admin Only)
**PUT** `/games/:id`

Headers:
```
Authorization: Bearer <jwt_token>
```

Request:
```json
{
  "title": "string",
  "description": "string",
  "price": number,
  "stock": number
}
```

Response:
```json
{
  "message": "Game updated"
}
```

---

### Delete Game (Admin Only)
**DELETE** `/games/:id`

Headers:
```
Authorization: Bearer <jwt_token>
```

Response:
```json
{
  "message": "Game deleted"
}
```

---

## Orders

### Create Order
**POST** `/orders`

Headers:
```
Authorization: Bearer <jwt_token>
```

Request:
```json
{
  "gameId": number
}
```

Response:
```json
{
  "id": 1,
  "message": "Order created",
  "gameKey": "XXXX-XXXX-XXXX-XXXX"
}
```

---

### Get User Orders
**GET** `/orders`

Headers:
```
Authorization: Bearer <jwt_token>
```

Response:
```json
[
  {
    "id": 1,
    "userId": 1,
    "gameId": 1,
    "title": "The Witcher 3",
    "gameKey": "XXXX-XXXX-XXXX-XXXX",
    "totalPrice": 299,
    "status": "completed",
    "createdAt": "2026-04-10T10:00:00Z"
  }
]
```

---

## User

### Get User Profile
**GET** `/user/profile`

Headers:
```
Authorization: Bearer <jwt_token>
```

Response:
```json
{
  "id": 1,
  "username": "string",
  "email": "string@email.com",
  "createdAt": "2026-01-15T10:00:00Z"
}
```

---

## Admin Endpoints

### Get All Orders (Admin Only)
**GET** `/admin/orders`

Headers:
```
Authorization: Bearer <jwt_token>
```

Response:
```json
[
  {
    "id": 1,
    "userId": 1,
    "gameId": 1,
    "title": "The Witcher 3",
    "username": "user123",
    "gameKey": "XXXX-XXXX-XXXX-XXXX",
    "totalPrice": 299,
    "status": "completed",
    "createdAt": "2026-04-10T10:00:00Z"
  }
]
```

---

### Get All Users (Admin Only)
**GET** `/admin/users`

Headers:
```
Authorization: Bearer <jwt_token>
```

Response:
```json
[
  {
    "id": 1,
    "username": "string",
    "email": "string@email.com",
    "createdAt": "2026-01-15T10:00:00Z"
  }
]
```

---

### Get Statistics (Admin Only)
**GET** `/admin/stats`

Headers:
```
Authorization: Bearer <jwt_token>
```

Response:
```json
{
  "totalSales": 45280,
  "totalUsers": 128,
  "totalGames": 42,
  "totalOrders": 186
}
```

---

## Error Responses

### Bad Request (400)
```json
{
  "message": "Description of the error"
}
```

### Unauthorized (401)
```json
{
  "message": "Access token required"
}
```

### Forbidden (403)
```json
{
  "message": "Admin access required"
}
```

### Not Found (404)
```json
{
  "message": "Resource not found"
}
```

### Server Error (500)
```json
{
  "message": "Error description"
}
```

---

## Testing with cURL

```bash
# Register
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"test","email":"test@test.com","password":"123456"}'

# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"123456"}'

# Get All Games
curl http://localhost:3000/api/games

# Create Order (replace <token> with actual JWT)
curl -X POST http://localhost:3000/api/orders \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{"gameId":1}'
```

---

## Rate Limiting

Not implemented yet. Recommended for production.

## Pagination

Not implemented yet. All results returned at once.

## Version

API Version: 1.0.0

---

Last Updated: 2026-04-15