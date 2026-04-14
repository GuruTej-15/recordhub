# Session Management Implementation Guide

## Overview
This implementation adds proper session handling with inactivity timeout (30 minutes by default) to secure your RecordHub platform. Users are now automatically logged out after a period of inactivity, and receive warnings before session expiration.

## Key Changes

### 1. **Backend Session Tracking**

#### User Model (`src/models/User.js`)
- Added `sessionId`: Unique identifier for each session (generated on login/signup)
- Added `lastActivityAt`: Timestamp of the last user activity

#### Auth Utilities (`src/lib/auth.js`)
New session configuration constants:
- `INACTIVITY_TIMEOUT_MS`: 30 minutes (1,800,000 ms)
- `TOKEN_EXPIRY`: "7d" (JWT expiration)
- `COOKIE_MAX_AGE`: 604,800 seconds (7 days)

New utility functions:
- `generateSessionId()`: Creates a unique secure session ID using crypto
- `isSessionInactive(lastActivityAt)`: Checks if session has exceeded inactivity timeout
- `getInactivityMinutesRemaining(lastActivityAt)`: Calculates remaining time before expiration

#### Login Route (`src/app/api/auth/login/route.js`)
- Generates a new `sessionId` on each login
- Stores `sessionId` and `lastActivityAt` in the database
- Includes `sessionId` in JWT token for server-side validation
- Uses centralized `SESSION_CONFIG` for consistent timing

#### Signup Route (`src/app/api/auth/signup/route.js`)
- Initializes session data immediately upon user creation
- Same session management as login flow

#### Auth Endpoint (`src/app/api/auth/me/route.js`)
- **GET method**: 
  - Validates session inactivity before processing
  - Returns 401 with "Session expired due to inactivity" message
  - Clears token cookie automatically on expiration
  - Verifies `sessionId` matches to prevent token hijacking
  - Updates `lastActivityAt` on each successful request
  - Session validation checks occur before database queries

- **PUT method**: 
  - Validates session before profile updates
  - Updates `lastActivityAt` when profile is modified
  - Refreshes token with updated `sessionId` and activity timestamp

### 2. **Frontend Activity Tracking**

#### Session Manager Hook (`src/hooks/useSessionManager.js`)
Comprehensive client-side session management:

**Activity Monitoring:**
- Listens to: `mousedown`, `keydown`, `scroll`, `touchstart`, `click`
- Automatically resets inactivity timeout on user activity
- Warning shown at 5 minutes before expiration

**Timeout Management:**
- Inactivity warning at 25 minutes (5 minutes before 30-minute limit)
- Session expiration at 30 minutes
- Periodic validity checks every 1 minute

**User Notifications:**
- Toast notification when approaching expiration
- "Stay Logged In" button to extend session
- Clear error message on session expiration
- Automatic redirect to login page

**Session Validation:**
- Periodic API calls to `/api/auth/me` to verify session status
- Handles both token expiration and inactivity timeout
- Graceful handling of network errors

#### Session Provider (`src/components/SessionProvider.js`)
- React context wrapper for session management
- Initialized at application root level

#### Layout Integration (`src/app/layout.js`)
- `SessionProvider` wrapped around main content
- Activates session management on app load
- Works with existing Toaster for notifications

## Security Features

1. **Session ID Validation**: Server verifies `sessionId` in token matches database
2. **Activity Tracking**: Inactivity timeout forces re-authentication
3. **Token Invalidation**: Session data cleared on logout and timeout
4. **Cookie Security**: httpOnly flag prevents XSS attacks
5. **Automatic Cleanup**: Expired sessions automatically removed from frontend

## Configuration

To modify inactivity timeout, update in two places:

**Backend** (`src/lib/auth.js`):
```javascript
INACTIVITY_TIMEOUT_MS: 30 * 60 * 1000, // Change this value (in milliseconds)
```

**Frontend** (`src/hooks/useSessionManager.js`):
```javascript
const INACTIVITY_TIMEOUT_MS = 30 * 60 * 1000; // Must match backend value
const WARNING_TIMEOUT_MS = INACTIVITY_TIMEOUT_MS - 5 * 60 * 1000; // 5 min warning
```

## User Experience Flow

1. **User Logs In** → Session created with unique ID and timestamp
2. **Active Use** → Any interaction resets the 30-minute timer
3. **At 25 Minutes Inactive** → Toast warning appears with "Stay Logged In" button
4. **At 30 Minutes Inactive** → Session expires, user redirected to login
5. **Token Also Has JWT Expiry** → Additional 7-day expiration for extra safety

## Testing the Implementation

### Test 1: Normal Activity
- Log in and use the app normally
- Session should remain active as long as you interact with the page

### Test 2: Inactivity Timeout
- Log in
- Don't interact with the page for 25 minutes
- You should see a warning toast
- At 30 minutes, session should expire and redirect to login

### Test 3: Session Extension
- Log in
- Wait for 25-minute warning
- Click "Stay Logged In" button
- Timer should reset

### Test 4: Cross-Tab Detection
- Log in on one browser tab
- Try to use session from another tab (if same session ID)
- If session IDs don't match, you'll be logged out

## Database Migration Note

Existing users in the database won't have `sessionId` and `lastActivityAt` fields until they log in again. This is safe because:
- Old tokens will fail `sessionId` validation on `/me` endpoint
- Will redirect to login → creates new session
- New sessions will have complete data

## Cleanup After Implementation

1. Test thoroughly before deploying to production
2. Monitor server logs for session-related errors
3. Adjust inactivity timeout based on user feedback
4. Consider implementing session analytics if needed

## Troubleshooting

**Issue**: Users getting logged out too frequently
- **Solution**: Increase `INACTIVITY_TIMEOUT_MS` (both backend and frontend)

**Issue**: Session not expiring
- **Solution**: Verify `lastActivityAt` is being updated in database
- Check browser console for any JavaScript errors

**Issue**: "Session mismatch" errors
- **Solution**: Clear browser cookies and re-login
- Verify `sessionId` fields in user documents aren't null

## Future Enhancements

1. Remember "me on this device" option to skip inactivity checks
2. Session history/audit logging for security
3. Concurrent session management (limit devices per user)
4. Admin dashboard to manage active sessions
5. Grace period for network hiccups before forced logout
