# Session Management - API Reference

## Overview
All authentication endpoints now include session validation and activity tracking.

---

## POST /api/auth/login

### Request
```json
{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

### Success Response (200)
```json
{
  "success": true,
  "message": "Login successful"
}
```
- Sets `token` cookie with JWT containing `sessionId`
- Creates database record with `sessionId` and `lastActivityAt`

### Error Responses

**400 - Invalid Credentials**
```json
{
  "success": false,
  "message": "Invalid credentials"
}
```

**400 - User Not Found**
```json
{
  "success": false,
  "message": "User not found"
}
```

### What Happens
1. ✅ New `sessionId` generated (crypto.randomBytes(16).toString("hex"))
2. ✅ JWT token created with 7-day expiration, includes sessionId
3. ✅ User document updated with sessionId and lastActivityAt timestamp
4. ✅ httpOnly cookie set with 7-day max-age

---

## POST /api/auth/signup

### Request
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securePassword123"
}
```

### Success Response (200)
```json
{
  "success": true,
  "message": "User created successfully"
}
```
- Same as login: sets cookie with sessionId

### Error Responses

**400 - Missing Fields**
```json
{
  "success": false,
  "message": "All fields are required"
}
```

**400 - User Exists**
```json
{
  "success": false,
  "message": "User already exists"
}
```

### What Happens
1. ✅ Validates all fields present
2. ✅ Checks for existing user
3. ✅ Hashes password with bcrypt
4. ✅ Generates new `sessionId`
5. ✅ Creates user with session data
6. ✅ Returns JWT token with sessionId

---

## GET /api/auth/me

### Request
```
GET /api/auth/me
Cookie: token=<JWT_with_sessionId>
```

### Success Response (200)
```json
{
  "success": true,
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "avatar": "https://...",
    "bio": "Student",
    "location": "New York",
    "college": "Columbia",
    "skills": ["JavaScript", "React"],
    "profileUrl": "https://...",
    "profilePic": "https://...",
    "githubUrl": "https://github.com/johndoe",
    "linkedinUrl": "https://linkedin.com/in/johndoe",
    "websiteUrl": "https://johndoe.com",
    "createdAt": "2024-01-15T10:30:00Z"
  },
  "stats": {
    "totalCompetitions": 15,
    "totalWins": 5
  }
}
```

### Error Responses

**401 - Session Expired (Inactivity)**
```json
{
  "success": false,
  "message": "Session expired due to inactivity. Please login again."
}
```
- HTTP Status: 401
- Token cookie automatically cleared
- **Frontend Action:** Redirect to /auth/login

**401 - No Token**
```json
{
  "success": false,
  "message": "Unauthorized"
}
```

**401 - Invalid Token**
```json
{
  "success": false,
  "message": "Unauthorized"
}
```

**401 - Session Mismatch**
```json
{
  "success": false,
  "message": "Unauthorized - Session mismatch"
}
```
- Occurs when sessionId in JWT doesn't match database
- Indicates potential token hijacking attempt

**404 - User Not Found**
```json
{
  "success": false,
  "message": "User not found"
}
```

### Behind the Scenes
1. ✅ Extracts token from httpOnly cookie
2. ✅ Verifies JWT signature (7-day expiry applies here)
3. ✅ Fetches user from database
4. ✅ **Checks if session is inactive** (> 30 minutes)
   - If inactive: Returns 401, clears cookie
5. ✅ **Verifies sessionId in JWT matches database**
   - If mismatch: Returns 401
6. ✅ **Updates lastActivityAt to current time** (session refresh)
7. ✅ Fetches additional stats (competitions, wins)
8. ✅ Returns user data

---

## PUT /api/auth/me

### Request
```
PUT /api/auth/me
Content-Type: application/json
Cookie: token=<JWT_with_sessionId>

{
  "name": "Jane Doe",
  "bio": "Competitive Programmer",
  "location": "San Francisco",
  "college": "Stanford",
  "skills": ["Python", "C++", "DSA"],
  "avatar": "https://...",
  "profilePic": "https://...",
  "profileUrl": "https://example.com",
  "githubUrl": "https://github.com/janedoe",
  "linkedinUrl": "https://linkedin.com/in/janedoe",
  "websiteUrl": "https://janedoe.com"
}
```

### Success Response (200)
```json
{
  "success": true,
  "message": "Profile updated",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "name": "Jane Doe",
    "email": "jane@example.com",
    "avatar": "https://...",
    "bio": "Competitive Programmer",
    "location": "San Francisco",
    "college": "Stanford",
    "skills": ["Python", "C++", "DSA"],
    "profileUrl": "https://...",
    "profilePic": "https://...",
    "githubUrl": "https://github.com/janedoe",
    "linkedinUrl": "https://linkedin.com/in/janedoe",
    "websiteUrl": "https://janedoe.com",
    "createdAt": "2024-01-15T10:30:00Z"
  }
}
```
- JWT token refreshed with new sessionId (kept same, new expiry)
- lastActivityAt updated to current time
- Token cookie reset with updated value

### Error Responses

**400 - Invalid URLs**
```json
{
  "success": false,
  "message": "Social links must be valid http or https URLs"
}
```

**400 - Name Required**
```json
{
  "success": false,
  "message": "Name is required"
}
```

**401 - Session Expired**
```json
{
  "success": false,
  "message": "Session expired due to inactivity. Please login again."
}
```

**401 - Session Mismatch**
```json
{
  "success": false,
  "message": "Unauthorized - Session mismatch"
}
```

### Behind the Scenes
1. ✅ **Validates session** (same as GET /me)
2. ✅ **Checks inactivity timeout** before processing
3. ✅ Validates all input fields
4. ✅ **Updates lastActivityAt** timestamp
5. ✅ Updates user profile data
6. ✅ Refreshes token with updated sessionId
7. ✅ Returns updated user object

---

## POST /api/auth/logout

### Request
```
POST /api/auth/logout
```

### Success Response (200)
```json
{
  "success": true,
  "message": "Logged out"
}
```

### Behind the Scenes
1. ✅ Clears token cookie (maxAge: 0)
2. ✅ Does NOT delete sessionId from database (audit trail)
3. ✅ User must login again to get new sessionId

**Note:** Session record remains in database for audit purposes. Could implement cleanup after 30 days if desired.

---

## Session Timeout Codes

### Timeline Example
- **t = 0 min:** User logs in → sessionId created, lastActivityAt = now
- **t = 5 min:** User clicks button → lastActivityAt = now (auto-refreshed)
- **t = 25 min:** No activity → GET /me warning appears ("5 minutes remaining")
- **t = 30 min:** Still no activity → sessionId considered invalid
  - GET /me returns 401 "Session expired due to inactivity"
  - Frontend redirects to /auth/login
  - User must re-authenticate

### Recovery Actions
1. **User clicks "Stay Logged In"** → Activity detected → timer resets
2. **User moves mouse/types** → Activity detected → timer resets
3. **Frontend calls GET /me** → Activity detected → timer resets

---

## Error Handling Guide

### Frontend Should Handle These Status Codes

| Status | Reason | Action |
|--------|--------|--------|
| 200 | Success | Continue normally |
| 400 | Bad request/validation | Show error message to user |
| 401 | Session expired/inactive | Redirect to /auth/login |
| 401 | Session mismatch | Redirect to /auth/login (security issue) |
| 404 | User not found | Redirect to /auth/login |
| 500 | Server error | Show error, retry later |

### Recommended Frontend Logic
```javascript
// In fetch response handler
if (response.status === 401) {
  // Session expired or invalid
  clearAuthToken();
  redirectToLogin();
  if (data.message?.includes('inactivity')) {
    showToast('Session expired due to inactivity');
  }
  return;
}

if (!response.ok) {
  // Other error
  showErrorToast(data.message);
  return;
}

// Success
processData(data);
```

---

## Security Headers

All auth endpoints return:
- Cookie with `httpOnly: true` flag (prevents JavaScript access)
- Cookie with `secure: true` in production (HTTPS only)
- Cookie with `sameSite: lax` (CSRF protection)

---

## Database State Changes

### After Login
```javascript
User {
  _id: ObjectId,
  email: "user@example.com",
  sessionId: "a1b2c3d4e5f6...", // 32-char hex
  lastActivityAt: ISODate("2024-01-15T10:30:00Z"),
  // ... other fields
}
```

### After 30 Minutes of Inactivity
- `sessionId` still exists in database
- JWT still has theoretical validity until 7 days
- **But server rejects it because lastActivityAt > 30 minutes ago**

### After Logout
```javascript
User {
  _id: ObjectId,
  sessionId: "a1b2c3d4e5f6...", // Still exists (audit trail)
  lastActivityAt: ISODate("2024-01-15T10:30:00Z"), // Not updated
  // ... other fields
}
```

---

## Debugging Tips

### Check Session Status
```javascript
// In browser console after login
const res = await fetch('/api/auth/me');
const data = await res.json();
console.log(data); // Will show 401 if session expired
```

### Verify SessionId in Token
```javascript
// Decode JWT to see sessionId
const token = document.cookie.split(';').find(c => c.includes('token'));
const base64Url = token.split('.')[1];
const decoded = JSON.parse(atob(base64Url));
console.log('SessionId:', decoded.sessionId);
```

### Check Database
```javascript
// MongoDB
db.users.findOne({email: "user@example.com"}, {sessionId: 1, lastActivityAt: 1});
```

---

## Migration Guide for Existing Data

**Existing users in database:**
- Won't have `sessionId` or `lastActivityAt` fields initially
- First login after update: ✅ Fields auto-populated
- Old cookies with tokens: ❌ Will fail session check on next /me call

**Recommended approach:**
1. Deploy this code
2. Existing users will get logged out (old tokens fail validation)
3. They'll need to login again
4. New session created with proper fields
5. Everything works normally going forward
