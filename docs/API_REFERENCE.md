# API Reference

## Overview

RecordHub provides a comprehensive REST API for managing competitions, user authentication, profiles, and file uploads. All API endpoints are built with Next.js API routes and support standard HTTP methods.

## Base URL

```
/api
```

## Authentication

### Required Headers & Cookies
- **Authentication:** JWT token stored in `token` (httpOnly cookie)
- **Content-Type:** `application/json`

### Login
- **Endpoint:** `POST /api/auth/login`
- **Authentication:** None required
- **Description:** Authenticate user with email and password
- **Request Body:**
  ```json
  {
    "email": "user@example.com",
    "password": "password123"
  }
  ```
- **Success Response (200):**
  ```json
  {
    "success": true,
    "message": "Login successful"
  }
  ```
  Cookie: `token` (httpOnly, 7-day expiration)
- **Error Response (400/401):**
  ```json
  {
    "success": false,
    "message": "User not found | Invalid credentials"
  }
  ```

### Signup
- **Endpoint:** `POST /api/auth/signup`
- **Authentication:** None required
- **Description:** Register a new user account
- **Request Body:**
  ```json
  {
    "name": "User Name",
    "email": "user@example.com",
    "password": "password123"
  }
  ```
- **Success Response (200):**
  ```json
  {
    "success": true,
    "message": "User created successfully"
  }
  ```
  Cookie: `token` (httpOnly, 7-day expiration)
- **Error Response (400):**
  ```json
  {
    "success": false,
    "message": "All fields are required | User already exists"
  }
  ```

### Current User (Get Profile)
- **Endpoint:** `GET /api/auth/me`
- **Authentication:** Required (JWT token)
- **Query Parameters:**
  - `stats=1` (optional): Include competition statistics
- **Description:** Get current authenticated user info
- **Success Response (200):**
  ```json
  {
    "success": true,
    "user": {
      "id": "user_id",
      "name": "User Name",
      "email": "user@example.com",
      "avatar": "image_url",
      "profilePic": "image_url",
      "bio": "User bio",
      "location": "City, Country",
      "college": "College Name",
      "skills": ["JavaScript", "React", "MongoDB"],
      "githubUrl": "https://github.com/username",
      "linkedinUrl": "https://linkedin.com/in/username",
      "websiteUrl": "https://personal-website.com",
      "createdAt": "2026-01-15T10:30:00Z"
    },
    "stats": {
      "totalCompetitions": 15,
      "totalWins": 3
    }
  }
  ```
- **Error Response (401):**
  ```json
  {
    "success": false,
    "message": "Unauthorized | Session mismatch"
  }
  ```

### Update User Profile
- **Endpoint:** `PUT /api/auth/me`
- **Authentication:** Required (JWT token)
- **Description:** Update current user's profile
- **Request Body:**
  ```json
  {
    "name": "New Name",
    "bio": "New bio",
    "location": "New City",
    "college": "New College",
    "skills": ["JavaScript", "Python", "AWS"],
    "avatar": "image_url",
    "profilePic": "image_url",
    "githubUrl": "https://github.com/newusername",
    "linkedinUrl": "https://linkedin.com/in/newusername",
    "websiteUrl": "https://newwebsite.com"
  }
  ```
- **Success Response (200):**
  ```json
  {
    "success": true,
    "user": {
      "id": "user_id",
      "name": "New Name",
      "bio": "New bio",
      "...": "other updated fields"
    }
  }
  ```
- **Error Response (401/400):**
  ```json
  {
    "success": false,
    "message": "Unauthorized | Validation error"
  }
  ```

### Logout
- **Endpoint:** `POST /api/auth/logout` or `GET /api/auth/logout`
- **Authentication:** Optional (but recommended)
- **Description:** Clear user session and logout
- **Success Response (200):**
  ```json
  {
    "success": true,
    "message": "Logged out"
  }
  ```
  Cookie: `token` cleared (maxAge=0)

## Password Reset

### Request Reset
- **Endpoint:** `POST /api/auth/password-reset/request`
- **Authentication:** None required
- **Description:** Request a password reset OTP
- **Request Body:**
  ```json
  {
    "email": "user@example.com"
  }
  ```
- **Success Response (200):**
  ```json
  {
    "success": true,
    "message": "OTP sent to your email"
  }
  ```
- **Error Response (404/400):**
  ```json
  {
    "success": false,
    "message": "User not found | Invalid email"
  }
  ```

### Verify OTP
- **Endpoint:** `POST /api/auth/password-reset/verify-otp`
- **Authentication:** None required
- **Description:** Verify the OTP sent to user's email
- **Request Body:**
  ```json
  {
    "email": "user@example.com",
    "otp": "123456"
  }
  ```
- **Success Response (200):**
  ```json
  {
    "success": true,
    "token": "password_reset_token"
  }
  ```
- **Error Response (400):**
  ```json
  {
    "success": false,
    "message": "Invalid or expired OTP"
  }
  ```

### Reset Password
- **Endpoint:** `POST /api/auth/password-reset/reset`
- **Authentication:** None required (uses reset token)
- **Description:** Reset password with verification token
- **Request Body:**
  ```json
  {
    "email": "user@example.com",
    "newPassword": "newpassword123",
    "token": "password_reset_token"
  }
  ```
- **Success Response (200):**
  ```json
  {
    "success": true,
    "message": "Password reset successful"
  }
  ```
- **Error Response (400):**
  ```json
  {
    "success": false,
    "message": "Invalid token | Passwords don't match"
  }
  ```

### Resend OTP
- **Endpoint:** `POST /api/auth/password-reset/resend`
- **Authentication:** None required
- **Description:** Resend OTP for password reset
- **Request Body:**
  ```json
  {
    "email": "user@example.com"
  }
  ```
- **Success Response (200):**
  ```json
  {
    "success": true,
    "message": "OTP resent to email"
  }
  ```
- **Rate Limit:** 5 resend attempts maximum per reset session

## Google OAuth

### Initiate OAuth
- **Endpoint:** `GET /api/auth/google/start`
- **Description:** Initiate Google OAuth flow
- **Response:** Redirects to Google OAuth consent screen

### OAuth Callback
- **Endpoint:** `GET /api/auth/google/callback`
- **Description:** Google OAuth callback endpoint
- **Query Parameters:**
  - `code`: Authorization code from Google
  - `state`: State parameter for CSRF protection
- **Success Response:** Redirects to dashboard with JWT token cookie
- **Error Response:** Redirects to login with error message

## Competitions

### Get All User Competitions
- **Endpoint:** `GET /api/competitions`
- **Authentication:** Required (JWT token)
- **Query Parameters:** None
- **Description:** Retrieve all competitions created by authenticated user
- **Success Response (200):**
  ```json
  {
    "success": true,
    "data": [
      {
        "id": "comp_id",
        "title": "AI Hackathon 2026",
        "date": "2026-04-15",
        "organizer": "Tech Corp",
        "role": "Team Lead",
        "domain": "AI/ML",
        "deadline": "2026-04-20T23:59:59Z",
        "isImportant": true,
        "problemStatement": "Build an AI solution for...",
        "solution": "We implemented...",
        "learning": "Learned about...",
        "techStack": ["Python", "TensorFlow", "React"],
        "outcome": "Winner",
        "teamSize": 4,
        "githubUrl": "https://github.com/repo",
        "demoUrl": "https://demo.com",
        "certificateUrl": "https://certificate-url.com",
        "createdAt": "2026-04-15T10:30:00Z",
        "documentationCompletedAt": "2026-04-17T14:20:00Z"
      }
    ]
  }
  ```
- **Error Response (401):**
  ```json
  {
    "success": false,
    "message": "Unauthorized"
  }
  ```

### Get Competition by ID
- **Endpoint:** `GET /api/competitions/[id]`
- **Authentication:** Required (JWT token)
- **URL Parameters:**
  - `id`: Competition MongoDB ObjectId
- **Description:** Retrieve a specific competition details
- **Success Response (200):**
  ```json
  {
    "success": true,
    "data": {
      "id": "comp_id",
      "title": "Competition Title",
      "...": "all competition fields"
    }
  }
  ```
- **Error Response (404/401):**
  ```json
  {
    "success": false,
    "message": "Competition not found | Unauthorized"
  }
  ```

### Create Competition
- **Endpoint:** `POST /api/competitions`
- **Authentication:** Required (JWT token)
- **Description:** Create a new competition record
- **Request Body:**
  ```json
  {
    "title": "Competition Title",
    "date": "2026-04-15",
    "organizer": "Organization Name",
    "role": "Your Role",
    "domain": "AI/ML",
    "deadline": "2026-04-20T23:59:59Z",
    "isImportant": true,
    "problemStatement": "Problem description (max 300 chars)",
    "solution": "Solution description (max 500 chars)",
    "learning": "Learning outcomes (max 300 chars)",
    "techStack": ["Technology1", "Technology2"],
    "outcome": "Winner/Runner-up/Participant",
    "teamSize": 4,
    "githubUrl": "https://github.com/repo",
    "demoUrl": "https://demo-url.com",
    "certificateUrl": "https://certificate-url.com"
  }
  ```
- **Success Response (200):**
  ```json
  {
    "success": true,
    "data": {
      "id": "comp_id",
      "title": "Competition Title",
      "createdAt": "2026-04-17T10:30:00Z",
      "...": "other fields"
    }
  }
  ```
- **Error Response (401/400):**
  ```json
  {
    "success": false,
    "message": "Unauthorized | Validation error"
  }
  ```

### Update Competition
- **Endpoint:** `PUT /api/competitions/[id]`
- **Authentication:** Required (JWT token)
- **URL Parameters:**
  - `id`: Competition MongoDB ObjectId
- **Description:** Update a competition (only by creator)
- **Request Body:** Same as Create Competition
- **Success Response (200):**
  ```json
  {
    "success": true,
    "data": {
      "id": "comp_id",
      "title": "Updated Title",
      "...": "updated fields"
    }
  }
  ```
- **Error Response (401/403/404):**
  ```json
  {
    "success": false,
    "message": "Unauthorized | Forbidden | Not found"
  }
  ```

### Delete Competition
- **Endpoint:** `DELETE /api/competitions/[id]`
- **Authentication:** Required (JWT token)
- **URL Parameters:**
  - `id`: Competition MongoDB ObjectId
- **Description:** Delete a competition (only by creator)
- **Success Response (200):**
  ```json
  {
    "success": true,
    "message": "Competition deleted successfully"
  }
  ```
- **Error Response (401/403/404):**
  ```json
  {
    "success": false,
    "message": "Unauthorized | Forbidden | Not found"
  }
  ```

### Get User Competitions (Public)
- **Endpoint:** `GET /api/competitions/user/[id]`
- **Authentication:** Optional
- **URL Parameters:**
  - `id`: User MongoDB ObjectId
- **Description:** Get all competitions created by a specific user (public profile)
- **Success Response (200):**
  ```json
  {
    "success": true,
    "data": [
      {
        "id": "comp_id",
        "title": "Competition Title",
        "...": "public competition fields"
      }
    ]
  }
  ```

## File Uploads

### Upload to Cloudinary
- **Endpoint:** `POST /api/uploads/cloudinary`
- **Authentication:** Required (JWT token)
- **Content-Type:** `multipart/form-data`
- **Description:** Upload files to Cloudinary
- **Form Parameters:**
  - `file` (required): Binary file data
  - `folder` (optional): Cloudinary folder path
  - `tags` (optional): Comma-separated tags
- **Success Response (200):**
  ```json
  {
    "success": true,
    "data": {
      "url": "https://cloudinary-url.com/image.jpg",
      "publicId": "recordhub/image_id",
      "size": 102400,
      "width": 1920,
      "height": 1080,
      "format": "jpg"
    }
  }
  ```
- **Error Response (401/400/413):**
  ```json
  {
    "success": false,
    "message": "Unauthorized | File required | File too large"
  }
  ```
- **Max File Size:** 5MB
- **Supported Formats:** jpg, jpeg, png, gif, webp

## Error Responses

All error responses follow this standard format:

```json
{
  "success": false,
  "message": "Error description",
  "code": "ERROR_CODE"
}
```

### HTTP Status Codes

| Code | Meaning | Common Causes |
|------|---------|---------------|
| 200 | OK | Successful request |
| 201 | Created | Resource created successfully |
| 400 | Bad Request | Invalid data, validation errors |
| 401 | Unauthorized | Missing/invalid token, session expired |
| 403 | Forbidden | User lacks permission (e.g., not competition owner) |
| 404 | Not Found | Resource doesn't exist |
| 413 | Payload Too Large | File size exceeds limit |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Internal Server Error | Server error |

### Common Error Messages

| Message | Cause | Solution |
|---------|-------|----------|
| "Unauthorized" | Missing token or invalid token | Login again |
| "Session mismatch" | Token sessionId doesn't match server | Clear cookies, login again |
| "User not found" | User doesn't exist | Verify email or signup |
| "User already exists" | Email already registered | Use different email or login |
| "Invalid credentials" | Wrong password | Check password |
| "Competition not found" | Competition doesn't exist | Verify ID |
| "Forbidden" | Not competition owner | Access only your own records |
| "Invalid or expired OTP" | OTP is wrong or expired | Request new OTP |

## Rate Limiting

API endpoints have the following rate limits:

| Endpoint Category | Limit | Window |
|------------------|-------|--------|
| Authentication | 5 requests | Per minute per IP |
| Password Reset | 3 requests | Per hour per email |
| General API | 100 requests | Per minute per user |
| File Upload | 10 uploads | Per minute per user |

Exceeding limits returns 429 status with:
```json
{
  "success": false,
  "message": "Rate limit exceeded. Try again later."
}
```

## Response Format

All successful responses follow this format:

```json
{
  "success": true,
  "message": "Optional message",
  "data": {},
  "stats": {},
  "pagination": {}
}
```

## Pagination

Paginated responses include:

```json
{
  "success": true,
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 100,
    "totalPages": 10
  }
}
```

## Timestamps

All timestamps are in ISO 8601 format (UTC):

```
2026-04-17T10:30:00Z
```

## Session Management

### Session Details
- **Session ID:** Unique identifier generated on each login
- **Inactivity Timeout:** 30 minutes (configurable)
- **Token Expiration:** 7 days
- **Token Storage:** httpOnly cookies (prevent XSS)
- **Token Validation:** sessionId verified on every request

### Session Expiration

When session expires:
1. Server returns 401 status
2. Cookie is cleared
3. Frontend redirects to login
4. User must re-authenticate

## Authentication Flow

### Login Flow
1. User submits credentials to `POST /api/auth/login`
2. Server validates email and password
3. Server generates unique sessionId
4. Server creates JWT token with sessionId
5. Server sets httpOnly cookie with token
6. Client stores token in cookie (automatic)

### Request Flow
1. Client sends request with token cookie
2. Server extracts token from cookie
3. Server verifies JWT signature
4. Server verifies sessionId matches database
5. Server validates session hasn't expired
6. Server processes request or returns 401

### Logout Flow
1. User clicks logout
2. Client calls `POST /api/auth/logout`
3. Server clears sessionId from database
4. Server sets cookie maxAge=0 (clear)
5. Client redirects to login

## API Version

Current API Version: **v1**

Last Updated: April 17, 2026

## Support

For API issues or questions, contact the development team.
