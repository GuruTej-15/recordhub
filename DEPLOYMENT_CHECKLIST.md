# 🚀 Deployment Verification Checklist

## Pre-Deployment Checks

### Code Files Modified ✅
- [x] `src/models/User.js` - Added sessionId and lastActivityAt fields
- [x] `src/lib/auth.js` - Added session utilities and SESSION_CONFIG
- [x] `src/app/api/auth/login/route.js` - Session initialization
- [x] `src/app/api/auth/signup/route.js` - Session initialization
- [x] `src/app/api/auth/me/route.js` - Session validation and checks
- [x] `src/app/layout.js` - Added SessionProvider wrapper

### New Files Created ✅
- [x] `src/hooks/useSessionManager.js` - Activity tracking hook
- [x] `src/components/SessionProvider.js` - Session wrapper component

### Documentation ✅
- [x] `SESSION_QUICK_START.md` - Quick reference (start here!)
- [x] `SESSION_MANAGEMENT_GUIDE.md` - Full technical documentation
- [x] `API_REFERENCE.md` - Complete API behavior
- [x] `IMPLEMENTATION_SUMMARY.md` - High-level overview
- [x] `DEPLOYMENT_CHECKLIST.md` - This file

---

## Testing Phase

### ✅ Local Development Testing

**Setup:**
- [ ] Run `npm install` (no new deps needed)
- [ ] Run `npm run dev`
- [ ] Check console for any errors
- [ ] No TypeScript/JSX syntax errors

**Basic Auth:**
- [ ] Can signup with new account
- [ ] Can login with valid credentials
- [ ] Cannot login with invalid credentials
- [ ] Logout works and clears cookies
- [ ] Cannot access /dashboard without login

**Real-time Activity Tracking:**
- [ ] Move mouse → no console errors
- [ ] Type in input field → no console errors
- [ ] Scroll page → no console errors
- [ ] Click buttons → no console errors
- [ ] Touch screen (mobile) → no console errors

**Session Validation:**
- [ ] GET /api/auth/me returns user data (200)
- [ ] GET /api/auth/me fails without token (401)
- [ ] GET /api/auth/me fails with expired token (401)

### ✅ Inactivity Timeout Testing

**Option A: Fast Testing (1 minute)**
1. Edit `src/lib/auth.js`:
   ```javascript
   INACTIVITY_TIMEOUT_MS: 60 * 1000, // 1 minute
   ```

2. Edit `src/hooks/useSessionManager.js`:
   ```javascript
   const INACTIVITY_TIMEOUT_MS = 60 * 1000;
   const WARNING_TIMEOUT_MS = INACTIVITY_TIMEOUT_MS - 10 * 1000; // 50 sec warning
   ```

3. Run dev server

4. Test flow:
   - [ ] Login successfully
   - [ ] Wait 50 seconds without activity
   - [ ] Warning toast appears
   - [ ] "Stay Logged In" button works
   - [ ] Wait 10 more seconds (60 total)
   - [ ] Session expires and redirects to login

**Option B: Production Testing (30 minutes)**
- Use default configuration
- Login and leave tab open for 30 minutes
- Verify warning appears at 25 minutes
- Verify expiration occurs at 30 minutes

### ✅ Profile Update Testing
- [ ] Can update profile successfully (PUT /me)
- [ ] Session continues after profile update
- [ ] lastActivityAt updates in database
- [ ] Token refreshes with new sessionId preserved

### ✅ Database State Testing
- [ ] After login: User has sessionId (32-char hex)
- [ ] After login: User has lastActivityAt (recent timestamp)
- [ ] After logout: User still has sessionId (audit trail)
- [ ] After profile update: lastActivityAt is recent

---

## Pre-Production Checklist

### Code Quality
- [ ] No console.error messages (except controlled toasts)
- [ ] No TypeScript/ESLint warnings
- [ ] All imports resolve correctly
- [ ] No dead code or commented-out sections

### Security Review
- [ ] httpOnly flag set on cookies
- [ ] Secure flag enabled in production
- [ ] sameSite: "lax" policy applied
- [ ] sessionId validates before processing requests

### Configuration
- [ ] SESSION_CONFIG values are reasonable for your use case
- [ ] Frontend and backend INACTIVITY_TIMEOUT_MS match
- [ ] Token expiry set to appropriate duration
- [ ] Cookie maxAge matches token expiry

### Documentation
- [ ] README updated with session management info
- [ ] Team aware of new authentication flow
- [ ] Deployment notes prepared
- [ ] Monitoring plan established

---

## Deployment Steps

### 1. Database Preparation
```bash
# No migration needed for new users
# Existing users will auto-populate on first login after deployment
# Optional: Run migration script if you want to pre-populate existing users

# MongoDB command (optional):
# db.users.updateMany({}, {
#   $set: { sessionId: null, lastActivityAt: null }
# })
# This clears existing sessions and forces re-login
```

### 2. Deploy Code
```bash
# Build and deploy
npm run build
# Deploy to your hosting platform (Vercel, etc.)
```

### 3. Post-Deployment Verification
- [ ] Navigate to app homepage
- [ ] Can login successfully
- [ ] Dashboard loads without errors
- [ ] Can update profile
- [ ] Can logout

### 4. Monitor Logs (First 24 Hours)
- [ ] Check for 401 errors (expect some from old sessions)
- [ ] Check for sessionId null/undefined errors (shouldn't happen)
- [ ] Check for session mismatch errors (potential security issue)
- [ ] Overall error rate within normal range

---

## Rollback Plan

If issues are discovered after deployment:

### Immediate Rollback
```bash
# Revert to previous version
git revert <commit>
npm run build
# Re-deploy
```

### What Users Will Experience
- All users logged out (old tokens invalid)
- Must re-login with new credentials
- No data loss
- Normal operation resumes with old auth system

---

## Post-Deployment Monitoring

### KPIs to Track
- **Session timeout rate:** % of sessions that expire naturally
- **Manual logout rate:** % of users who click logout button
- **Warning interaction rate:** % of users who click "Stay Logged In"
- **Re-authentication rate:** How often users need to login again
- **Error rate:** 401 errors, session mismatches, null sessionId

### Alerts to Set Up
```
Alert when:
- 401 error rate > 10% in 1 hour
- sessionId null/undefined errors detected
- Session mismatch errors > 5 in 1 hour
- Inactivity logout > 50% of total logouts
```

### Regular Reviews
- Daily: Check error logs for first 3 days
- Weekly: Review session timeout patterns
- Monthly: Analyze inactivity data and adjust timeout if needed

---

## User Communication

### For End Users (Optional Email)
```
Subject: Security Update - Auto Logout Feature

Hi [User],

We've implemented auto-logout for enhanced account security. 
Here's what you need to know:

- Sessions expire after 30 minutes of inactivity
- You'll receive a warning 5 minutes before expiration
- Click "Stay Logged In" to extend your session
- Manual logout still works as before

Questions? Contact support@recordhub.com
```

### For Development Team
```
Document:
- New session architecture
- Modified API behavior (401 errors)
- Testing procedures
- Troubleshooting guide
- Monitoring procedures
```

---

## Common Issues & Quick Fixes

### Issue: Users reporting unexpected logouts
**Check:**
- [ ] INACTIVITY_TIMEOUT_MS same in both files?
- [ ] lastActivityAt updating in database?
- [ ] Activity listeners working? (Check browser DevTools)

**Fix:** Increase INACTIVITY_TIMEOUT_MS if 30 mins too short

### Issue: "Session mismatch" errors appearing
**Check:**
- [ ] sessionId populated in database?
- [ ] Old users refreshing without re-login?

**Fix:** Clear cookies, re-login to create new sessionId

### Issue: Warning toasts not appearing
**Check:**
- [ ] SessionProvider component mounted?
- [ ] useSessionManager hook initializing?
- [ ] Browser DevTools showing activity events?

**Fix:** Check console for errors, verify SessionProvider in layout.js

### Issue: Very high 401 error rate
**Check:**
- [ ] Did you deploy with default 30-min timeout?
- [ ] Is this expected from re-authentication?

**Fix:** Monitor for 24 hours, should stabilize as users re-login

---

## Success Metrics

### ✅ Deployment is Successful When:
- [ ] No increase in error rates
- [ ] Users can login/logout normally
- [ ] Session warnings appear correctly
- [ ] No "sessionId undefined" errors
- [ ] No "Session mismatch" spam
- [ ] App performance unchanged
- [ ] User feedback is positive

### ⏱️ Timeline
- **Day 1:** Monitor closely, expect some 401s
- **Day 2-3:** Most users re-authenticated, should stabilize
- **Week 1:** Collect data on logout patterns
- **Week 2-4:** Review metrics and adjust if needed

---

## Revert Decision Point

**Proceed with Production If:**
- ✅ Local testing 100% successful
- ✅ No unexpected errors in logs
- ✅ Security review completed
- ✅ Team trained on new flow
- ✅ Monitoring setup complete

**Do NOT Proceed If:**
- ❌ Syntax/compilation errors present
- ❌ Security concerns identified
- ❌ Documentation incomplete
- ❌ Monitoring not ready

---

## Sign-Off

**Development Team:**
- [ ] Code tested locally
- [ ] Code reviewed by peer
- [ ] Documentation reviewed
- Date: ___________

**Product/QA Team:**
- [ ] Feature tested thoroughly
- [ ] Acceptance criteria met
- [ ] No blocking issues
- Date: ___________

**Deployment Team:**
- [ ] Monitoring prepared
- [ ] Rollback plan ready
- [ ] Deployment verified
- Date: ___________

---

## Additional Resources

- **Quick Start:** See `SESSION_QUICK_START.md`
- **Technical Details:** See `SESSION_MANAGEMENT_GUIDE.md`
- **API Documentation:** See `API_REFERENCE.md`
- **Implementation Details:** See `IMPLEMENTATION_SUMMARY.md`

---

**Ready to Deploy? 🚀**

Once you've checked off all items, you're ready for production!

Questions? Review the documentation or check the inline code comments.

Good luck! 🎉
