# Session Management - Quick Start Guide

## What's Been Implemented ✅

Your RecordHub platform now has **enterprise-grade session management** with the following features:

### Security Improvements
- ✅ **30-minute inactivity timeout** - Users automatically logged out after inactivity
- ✅ **Session validation** - Unique sessionId prevents token hijacking
- ✅ **Activity tracking** - Monitors user interactions (clicks, keyboard, scrolling, touch)
- ✅ **User warnings** - Toast alerts 5 minutes before session expires
- ✅ **Auto-logout** - Graceful session termination with clear messaging

### How It Works

**Backend:**
1. Each login/signup creates a unique `sessionId`
2. User's `lastActivityAt` timestamp is stored in database
3. Every API call validates session isn't expired (checks if inactive > 30 min)
4. Server also verifies sessionId in JWT token matches database record

**Frontend:**
1. Activity hook listens for user interactions
2. Shows warning toast at 25-minute mark
3. Offers "Stay Logged In" button to extend session
4. Auto-redirects to login on expiration
5. Periodic checks ensure backend and frontend stay in sync

## Testing the Feature

### Quick Test (Use Modified Timeout)
To test faster without waiting 30 minutes, edit:
- `src/hooks/useSessionManager.js`: Change `INACTIVITY_TIMEOUT_MS` to `60000` (1 minute)
- `src/lib/auth.js`: Change `INACTIVITY_TIMEOUT_MS` to `60000` (1 minute)

Then:
1. Login to the platform
2. Don't interact with the page for 55 seconds
3. At 55 seconds, you'll see the warning toast
4. At 60 seconds, you'll be logged out

### Production Test (Real 30 Minutes)
Keep the default values and:
1. Login normally
2. Walk away from your computer
3. Return after 25+ minutes to see the warning

## Configuration

### Change Inactivity Timeout
If 30 minutes doesn't suit your security needs:

**Step 1:** Update backend (`src/lib/auth.js`)
```javascript
export const SESSION_CONFIG = {
  INACTIVITY_TIMEOUT_MS: 15 * 60 * 1000, // Change to 15 minutes
  // ... rest of config
};
```

**Step 2:** Update frontend (`src/hooks/useSessionManager.js`)
```javascript
const INACTIVITY_TIMEOUT_MS = 15 * 60 * 1000; // Must match backend
const WARNING_TIMEOUT_MS = INACTIVITY_TIMEOUT_MS - 5 * 60 * 1000; // 10 min warning
```

⚠️ **Important:** Keep both values in sync or sessions won't work correctly!

## Files Modified/Created

### Backend Changes
- `src/models/User.js` - Added sessionId and lastActivityAt fields
- `src/lib/auth.js` - New session utilities and config
- `src/app/api/auth/login/route.js` - Initialize sessions on login
- `src/app/api/auth/signup/route.js` - Initialize sessions on signup
- `src/app/api/auth/me/route.js` - Added session validation and checks

### Frontend Changes
- `src/hooks/useSessionManager.js` - **NEW** Activity tracking hook
- `src/components/SessionProvider.js` - **NEW** Session wrapper component
- `src/app/layout.js` - Integrated SessionProvider

## User Experience Scenarios

### Scenario 1: User Actively Using App
✅ Session stays active as long as they interact with the page

### Scenario 2: User Steps Away for 25 Minutes
1. Toast appears: "Session Expiring Soon - Stay Logged In?"
2. Button shows warning expiration countdown
3. If no action taken, at 30 minutes: session expires, redirected to login

### Scenario 3: User Clicks "Stay Logged In"
✅ Session timer resets, user can continue for another 30 minutes

### Scenario 4: User Manually Logs Out
✅ Session immediately terminated, cookie cleared, redirect to login

## Verification Checklist

- [ ] Backend compiles without errors
- [ ] Frontend compiles without errors
- [ ] Can login successfully
- [ ] Activity tracking works (try moving mouse/clicking)
- [ ] Warning appears after configured inactivity time
- [ ] "Stay Logged In" button extends session
- [ ] Session expires after full timeout
- [ ] New login creates new sessionId
- [ ] Multiple logins don't interfere with each other

## Troubleshooting

**Problem:** "Unauthorized - Session mismatch" error
- **Cause:** Existing users without new session fields
- **Fix:** Clear cookies and login again

**Problem:** Users getting logged out immediately
- **Cause:** sessionId is null in database
- **Fix:** Verify User model has been updated, re-login user

**Problem:** Warning doesn't appear
- **Cause:** Hook not initialized properly
- **Fix:** Check SessionProvider is wrapped in layout.js

**Problem:** Session doesn't expire
- **Cause:** Database not updating lastActivityAt
- **Fix:** Verify /api/auth/me endpoint is receiving requests

## Next Steps

1. **Test the implementation** - Use the testing guide above
2. **Adjust timing if needed** - Longer for less security-sensitive apps
3. **Monitor in production** - Check logs for timeout-related issues
4. **Collect user feedback** - Adjust timeout based on user complaints
5. **Consider enhancements** - See FULL_GUIDE.md for future ideas

## Need More Details?

See `SESSION_MANAGEMENT_GUIDE.md` for comprehensive documentation including:
- Detailed technical architecture
- Security analysis
- Database migration notes
- Future enhancement ideas
- Advanced troubleshooting

---

**Questions?** All session configuration is centralized in `SESSION_CONFIG` object in `src/lib/auth.js` for easy modifications.
