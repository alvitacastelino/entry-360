# Entry360 Backend - API Testing Guide for Postman

## Project Overview

This backend has **6 user types** with different authentication and authorization levels:

| User Type       | Has Auth | Routes                        | Production Ready |
| --------------- | -------- | ----------------------------- | ---------------- |
| SuperAdmin      | ✅ Yes   | `/super-admin/*`              | ✅ Yes           |
| BuildingManager | ✅ Yes   | `/building-manager/*`         | ✅ Yes           |
| Owner           | ✅ Yes   | `/owner/*`                    | ✅ Yes           |
| Resident        | ✅ Yes   | `/resident/*`                 | ✅ Yes           |
| SecurityOfficer | ✅ Yes   | `/security-officer/*`         | ✅ Yes           |
| Tenant          | ❌ No    | (Model exists, no controller) | ❌ No            |
| Visitor         | ❌ No    | `/visitor/*` (No auth)        | ❌ No            |

---

## Base URL

```
http://localhost:5000
```

---

## 1️⃣ SUPER ADMIN AUTHENTICATION

### A. Register (Signup)

**Endpoint:** `POST /super-admin/signup`

**Request Body:**

```json
{
  "name": "Admin User",
  "email": "admin@example.com",
  "password": "Admin@123"
}
```

**Success Response (201):**

```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "Admin User",
    "email": "admin@example.com",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

---

### B. Login

**Endpoint:** `POST /super-admin/login`

**Request Body:**

```json
{
  "email": "admin@example.com",
  "password": "Admin@123"
}
```

**Success Response (200):**

```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "Admin User",
    "email": "admin@example.com",
    "role": "SuperAdmin",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

---

### C. Get Profile (Protected)

**Endpoint:** `GET /super-admin/profile`

**Headers Required:**

```
Authorization: Bearer <token_from_login>
```

---

### D. Update Profile

**Endpoint:** `PATCH /super-admin/profile`

**Headers Required:**

```
Authorization: Bearer <token>
```

**Request Body:**

```json
{
  "name": "Updated Name",
  "password": "NewPassword@123"
}
```

---

### E. Forgot Password

**Endpoint:** `POST /super-admin/forgot-password`

**Request Body:**

```json
{
  "email": "admin@example.com",
  "frontendUrl": "https://entry360-super-admin.vercel.app"
}
```

---

### F. Reset Password

**Endpoint:** `PATCH /super-admin/reset-password/:token`

**Request Body:**

```json
{
  "password": "NewPassword@123"
}
```

---

## 2️⃣ BUILDING MANAGER AUTHENTICATION

### A. Create Building Manager (SuperAdmin Only)

**Endpoint:** `POST /building-manager/create-manager`

**Headers Required:**

```
Authorization: Bearer <super_admin_token>
```

**Request Body:**

```json
{
  "name": "John Manager",
  "email": "manager@example.com",
  "phone": "+91-9876543210",
  "password": "Manager@123",
  "building": "507f1f77bcf86cd799439012"
}
```

**Success Response (201):**

```json
{
  "success": true,
  "message": "Building manager created successfully",
  "data": {
    "buildingManager": {
      "_id": "507f1f77bcf86cd799439013",
      "name": "John Manager",
      "email": "manager@example.com",
      "phone": "+91-9876543210",
      "role": "BuildingManager",
      "building": "507f1f77bcf86cd799439012"
    },
    "building": {
      /* building details */
    }
  }
}
```

---

### B. Login

**Endpoint:** `POST /building-manager/login`

**Request Body:**

```json
{
  "email": "manager@example.com",
  "password": "Manager@123"
}
```

**Success Response (200):**

```json
{
  "success": true,
  "message": "Building manger logged in successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439013",
    "name": "John Manager",
    "email": "manager@example.com",
    "phone": "+91-9876543210",
    "role": "BuildingManager",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

---

### C. Get Profile

**Endpoint:** `GET /building-manager/profile`

**Headers Required:**

```
Authorization: Bearer <building_manager_token>
```

---

### D. Update Profile

**Endpoint:** `PATCH /building-manager/profile`

**Headers Required:**

```
Authorization: Bearer <building_manager_token>
```

**Request Body:**

```json
{
  "name": "Updated Manager Name",
  "phone": "+91-9988776655"
}
```

---

### E. Forgot Password

**Endpoint:** `POST /building-manager/forgot-password`

**Request Body:**

```json
{
  "email": "manager@example.com",
  "role": "BuildingManager"
}
```

---

---

## 3️⃣ OWNER AUTHENTICATION

### A. Create Owner (BuildingManager Only)

**Endpoint:** `POST /owner/create-owner`

**Headers Required:**

```
Authorization: Bearer <building_manager_token>
```

**Request Body:**

```json
{
  "name": "Property Owner",
  "email": "owner@example.com",
  "phone": "+91-9876543210",
  "password": "Owner@123"
}
```

**Note:** Building is automatically attached from the authenticated user's building

---

### B. Login

**Endpoint:** `POST /owner/login`

**Request Body:**

```json
{
  "email": "owner@example.com",
  "password": "Owner@123",
  "fcm_token": "fcm_token_here_optional"
}
```

**Success Response (200):**

```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439014",
    "name": "Property Owner",
    "email": "owner@example.com",
    "phone": "+91-9876543210",
    "role": "Owner",
    "fcm_token": "fcm_token_here_optional",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "units": [
      {
        "_id": "507f1f77bcf86cd799439015",
        "name": "Unit A-101",
        "building": { "name": "Building Name" }
      }
    ]
  }
}
```

---

### C. Get Profile

**Endpoint:** `GET /owner/profile`

**Headers Required:**

```
Authorization: Bearer <owner_token>
```

---

### D. Update Profile

**Endpoint:** `PATCH /owner/profile`

**Headers Required:**

```
Authorization: Bearer <owner_token>
```

**Request Body:**

```json
{
  "name": "Updated Owner Name",
  "phone": "+91-9988776655"
}
```

---

### E. Forgot Password

**Endpoint:** `POST /owner/forgot-password`

**Request Body:**

```json
{
  "email": "owner@example.com"
}
```

---

---

## 4️⃣ RESIDENT AUTHENTICATION

### A. Create Resident (BuildingManager or Owner)

**Endpoint:** `POST /resident/create-resident`

**Headers Required:**

```
Authorization: Bearer <building_manager_or_owner_token>
```

**Request Body:**

```json
{
  "name": "John Resident",
  "email": "resident@example.com",
  "phone": "+91-9876543210",
  "password": "Resident@123"
}
```

**Note:** Building is automatically attached from authenticated user

---

### B. Login

**Endpoint:** `POST /resident/login`

**Request Body:**

```json
{
  "email": "resident@example.com",
  "password": "Resident@123",
  "fcm_token": "fcm_token_here_optional"
}
```

**Success Response (200):**

```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439016",
    "name": "John Resident",
    "email": "resident@example.com",
    "phone": "+91-9876543210",
    "role": "Resident",
    "fcm_token": "fcm_token_here_optional",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "units": [
      {
        "_id": "507f1f77bcf86cd799439017",
        "name": "Unit B-205",
        "building": { "name": "Building Name" }
      }
    ]
  }
}
```

---

### C. Get Profile

**Endpoint:** `GET /resident/profile`

**Headers Required:**

```
Authorization: Bearer <resident_token>
```

---

### D. Update Profile

**Endpoint:** `PATCH /resident/profile`

**Headers Required:**

```
Authorization: Bearer <resident_token>
```

**Request Body:**

```json
{
  "name": "Updated Resident Name",
  "phone": "+91-9988776655"
}
```

---

### E. Forgot Password

**Endpoint:** `POST /resident/forgot-password`

**Request Body:**

```json
{
  "email": "resident@example.com"
}
```

---

---

## 5️⃣ SECURITY OFFICER AUTHENTICATION

### A. Create Security Officer (BuildingManager Only)

**Endpoint:** `POST /security-officer/create-security`

**Headers Required:**

```
Authorization: Bearer <building_manager_token>
```

**Request Body:**

```json
{
  "name": "Security Officer Name",
  "email": "officer@example.com",
  "phone": "+91-9876543210",
  "password": "Officer@123"
}
```

**Note:** Building is automatically attached from authenticated user

---

### B. Login

**Endpoint:** `POST /security-officer/login`

**Request Body:**

```json
{
  "email": "officer@example.com",
  "password": "Officer@123",
  "fcm_token": "fcm_token_here_optional"
}
```

**Success Response (200):**

```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439018",
    "name": "Security Officer Name",
    "email": "officer@example.com",
    "phone": "+91-9876543210",
    "role": "SecurityOfficer",
    "fcm_token": "fcm_token_here_optional",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

---

### C. Get Profile

**Endpoint:** `GET /security-officer/profile`

**Headers Required:**

```
Authorization: Bearer <security_officer_token>
```

---

### D. Update Profile

**Endpoint:** `PATCH /security-officer/profile`

**Headers Required:**

```
Authorization: Bearer <security_officer_token>
```

**Request Body:**

```json
{
  "name": "Updated Officer Name",
  "phone": "+91-9988776655"
}
```

---

### E. Forgot Password

**Endpoint:** `POST /security-officer/forgot-password`

**Request Body:**

```json
{
  "email": "officer@example.com"
}
```

---

---

## ⚠️ USER TYPES WITHOUT AUTHENTICATION

### Tenant

- ✅ Model exists at `/src/models/Tenant.ts`
- ❌ No controller/routes available
- ❌ Cannot be tested in Postman
- 📝 **Note:** Seems to be planned but not fully implemented

### Visitor

- ✅ Model exists at `/src/models/Visitor.ts`
- ✅ Routes exist at `/visitor/*`
- ❌ No authentication/login required
- ⚠️ Managed by SecurityOfficer

---

## 🔐 AUTHORIZATION HIERARCHY

```
SuperAdmin
  ├── Can create BuildingManager
  ├── Can view all Owners
  ├── Can view all Residents
  └── Can view all SecurityOfficers

BuildingManager (assigned to 1 building)
  ├── Can create Owner
  ├── Can create Resident
  ├── Can create SecurityOfficer
  ├── Can view Owners in building
  ├── Can view Residents in building
  └── Can view SecurityOfficers in building

Owner (assigned to 1 building)
  ├── Can create Resident
  └── Can create Maintenance requests

Resident (assigned to 1 building)
  ├── Can view announcements
  └── Can request maintenance

SecurityOfficer (assigned to 1 building)
  ├── Can manage Visitors
  └── Can log Incidents
```

---

## 🧪 TESTING WORKFLOW

### 1. Start with SuperAdmin

```
1. POST /super-admin/signup → Get token
2. POST /super-admin/login → Get token
3. POST /building-manager/create-manager → Create a BuildingManager (requires SuperAdmin token)
```

### 2. Then BuildingManager

```
1. POST /building-manager/login → Get BuildingManager token
2. POST /owner/create-owner → Create Owner (requires BuildingManager token)
3. POST /resident/create-resident → Create Resident (requires BuildingManager token)
4. POST /security-officer/create-security → Create SecurityOfficer (requires BuildingManager token)
```

### 3. Then Owner/Resident/SecurityOfficer

```
1. POST /owner/login → Get Owner token
2. POST /resident/login → Get Resident token
3. POST /security-officer/login → Get SecurityOfficer token
```

### 4. Use tokens for protected routes

```
1. GET /owner/profile (with Owner token)
2. GET /resident/profile (with Resident token)
3. GET /security-officer/profile (with SecurityOfficer token)
```

---

## 📋 POSTMAN ENVIRONMENT VARIABLES (Recommended)

Create a Postman environment with these variables:

```json
{
  "base_url": "http://localhost:5000",
  "super_admin_token": "paste_token_here",
  "building_manager_token": "paste_token_here",
  "owner_token": "paste_token_here",
  "resident_token": "paste_token_here",
  "security_officer_token": "paste_token_here",
  "building_id": "507f1f77bcf86cd799439012"
}
```

Then use in requests:

```
{{base_url}}/super-admin/profile
Authorization: Bearer {{super_admin_token}}
```

---

## ❌ COMMON ERRORS

| Error                         | Cause                     | Solution                           |
| ----------------------------- | ------------------------- | ---------------------------------- |
| 401 Invalid email or password | Wrong credentials         | Double-check email and password    |
| 400 Email already exists      | Email already registered  | Use a new email                    |
| 403 Unauthorized              | Missing/Invalid token     | Include valid Authorization header |
| 404 Building not found        | Building ID doesn't exist | Create building first or verify ID |
| 400 Missing required fields   | Incomplete request body   | Include all required fields        |

---

## 🔧 NOTES

1. **Building ID:** Most user creation endpoints (Owner, Resident, SecurityOfficer) require a valid Building ID
2. **FCM Token:** Optional for Owner, Resident, SecurityOfficer login
3. **Password Hashing:** All passwords are automatically hashed using bcryptjs
4. **Token Validity:** JWT tokens are long-lived (verify in your `generateToken.ts` utility)
5. **Database:** Make sure MongoDB is running and connected

---

**Last Updated:** April 10, 2026
