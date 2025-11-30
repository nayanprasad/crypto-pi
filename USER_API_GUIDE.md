# User API Guide

Simple user management system with username/password authentication for the Crypto-to-INR Transaction API.

## 🚀 Features

- ✅ User Registration with username/password
- ✅ User Login/Logout with JWT tokens
- ✅ Profile Management (view/update)
- ✅ Password Management
- ✅ Session Management
- ✅ User Search and Statistics
- ✅ Token-based Authentication

## 📋 API Endpoints

### Authentication Endpoints

#### Register User
```http
POST /api/v1/auth/register
Content-Type: application/json

{
  "username": "johndoe",
  "email": "john@example.com", 
  "password": "password123",
  "full_name": "John Doe",
  "phone": "+919876543210"
}
```

#### Login User
```http
POST /api/v1/auth/login
Content-Type: application/json

{
  "username": "johndoe",
  "password": "password123"
}
```

Response:
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "user_123...",
      "username": "johndoe",
      "email": "john@example.com",
      "full_name": "John Doe",
      "is_active": true,
      "created_at": "2025-11-29T08:45:00.000Z"
    },
    "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expires_in": 86400,
    "token_type": "Bearer"
  }
}
```

#### Logout User
```http
POST /api/v1/auth/logout
Authorization: Bearer <access_token>
```

#### Get Current User Info
```http
GET /api/v1/auth/me
Authorization: Bearer <access_token>
```

### User Management Endpoints

#### Get User Profile
```http
GET /api/v1/users/profile
Authorization: Bearer <access_token>
```

#### Update User Profile
```http
PUT /api/v1/users/profile
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "full_name": "John Smith",
  "email": "johnsmith@example.com",
  "phone": "+919876543211"
}
```

#### Change Password
```http
POST /api/v1/users/change-password
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "current_password": "oldpassword123",
  "new_password": "newpassword123"
}
```

### Admin Endpoints

#### Get All Users
```http
GET /api/v1/users?limit=50
```

#### Search Users
```http
GET /api/v1/users/search?q=john&limit=20
```

#### Get User Statistics
```http
GET /api/v1/users/stats
```

Response:
```json
{
  "success": true,
  "data": {
    "total_users": 150,
    "active_users": 142,
    "inactive_users": 8
  }
}
```

#### Deactivate User
```http
POST /api/v1/users/{user_id}/deactivate
```

#### Activate User
```http
POST /api/v1/users/{user_id}/activate
```

## 🔐 Authentication

The API uses JWT (JSON Web Token) based authentication:

1. **Register** or **Login** to get an access token
2. Include the token in the `Authorization` header: `Bearer <token>`
3. Tokens expire after 24 hours
4. Use **Logout** to invalidate the token

## 📊 User Model

```typescript
interface User {
  id: string;
  username: string;        // Unique, 3-30 chars, alphanumeric + underscore
  email: string;          // Unique, valid email format
  password_hash: string;  // Hashed password (not returned in API)
  full_name?: string;     // Optional full name
  phone?: string;         // Optional phone number (Indian format)
  is_active: boolean;     // Account status
  created_at: Date;       // Registration date
  updated_at: Date;       // Last update
  last_login_at?: Date;   // Last login time
}
```

## ✅ Validation Rules

- **Username**: 3-30 characters, alphanumeric and underscore only
- **Email**: Valid email format, unique
- **Password**: 6-128 characters minimum
- **Phone**: Indian phone number format (+91XXXXXXXXXX)
- **Full Name**: 2-100 characters if provided

## 🧪 Testing

Test the user API functionality:

```bash
# Start the server
bun run dev

# Test endpoints with curl
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "password123",
    "full_name": "Test User"
  }'

curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser", 
    "password": "password123"
  }'
```

## 🗄️ Database Schema

The user system uses the following tables:

- **users** - User accounts and profiles
- **user_sessions** - Active user sessions for token management
- **user_activities** - Activity log (optional)

See `database-schema.sql` for the complete PostgreSQL schema.

## 🔧 Integration with Transaction API

Users can be linked to transactions by:

1. **User ID**: Link transactions to user accounts
2. **Wallet Address**: Associate user wallets with transactions
3. **Authentication**: Require login for transaction operations

Example transaction with user context:
```typescript
// In transaction controller
const user = await this.getCurrentUser(context);
if (!user) {
  return ErrorHandler.createErrorResponse(401, "Authentication required");
}

// Link transaction to user
const transaction = await this.orchestrator.initiatePayment({
  ...request,
  user_id: user.id  // Add user context
});
```

## 🚀 Quick Start

1. **Start the API server**:
   ```bash
   bun run dev
   ```

2. **Register a new user**:
   ```bash
   curl -X POST http://localhost:3000/api/v1/auth/register \
     -H "Content-Type: application/json" \
     -d '{"username":"myuser","email":"me@example.com","password":"mypass123"}'
   ```

3. **Login and get token**:
   ```bash
   curl -X POST http://localhost:3000/api/v1/auth/login \
     -H "Content-Type: application/json" \
     -d '{"username":"myuser","password":"mypass123"}'
   ```

4. **Use the token for authenticated requests**:
   ```bash
   curl -H "Authorization: Bearer <your_token>" \
     http://localhost:3000/api/v1/users/profile
   ```

The user system is now ready to support your crypto-to-INR transaction application! 🎉
