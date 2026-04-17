# 🚀 RecordHub Deployment Checklist

A comprehensive checklist for deploying RecordHub to production, including environment setup, testing, security verification, and post-deployment monitoring.

---

## 📋 Pre-Deployment Checklist

### Environment Variables Setup ✅
- [ ] `MONGODB_URI` - MongoDB connection string configured
- [ ] `JWT_SECRET` - JWT secret key set (use strong random string)
- [ ] `GOOGLE_CLIENT_ID` - Google OAuth Client ID
- [ ] `GOOGLE_CLIENT_SECRET` - Google OAuth Client Secret
- [ ] `NEXT_PUBLIC_GOOGLE_CLIENT_ID` - Public Google Client ID
- [ ] `EMAIL_USER` - Email account for notifications
- [ ] `EMAIL_PASSWORD` - Email account app password
- [ ] `EMAIL_FROM` - From email address
- [ ] `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` - Cloudinary cloud name
- [ ] `CLOUDINARY_API_KEY` - Cloudinary API key
- [ ] `CLOUDINARY_API_SECRET` - Cloudinary API secret
- [ ] `NODE_ENV` - Set to "production"

### Code Quality ✅
- [ ] Run `npm run lint` - No errors or critical warnings
- [ ] Run `npm run build` - Build completes successfully
- [ ] No console.error messages (except controlled toasts)
- [ ] No TypeScript/JSX syntax errors
- [ ] All imports resolve correctly
- [ ] No dead code or commented-out sections
- [ ] Performance optimizations verified

### Dependencies ✅
- [ ] `npm install` - All dependencies installed
- [ ] Check for security vulnerabilities: `npm audit`
- [ ] Update critical dependencies if needed
- [ ] No version conflicts in package-lock.json
- [ ] Dev dependencies excluded from production

### Database ✅
- [ ] MongoDB instance ready (local or cloud)
- [ ] Database indexes created
- [ ] Connection string tested
- [ ] Backup strategy established
- [ ] Database user credentials secured
- [ ] MongoDB Atlas (if using) firewall configured

### Third-Party Services ✅
- [ ] Google OAuth app created and verified
- [ ] Google OAuth redirect URIs configured correctly
- [ ] Cloudinary account created and API keys obtained
- [ ] Email service configured (Gmail/SendGrid/etc.)
- [ ] SMTP credentials verified

### Security Review ✅
- [ ] SSL/TLS certificates configured
- [ ] HTTPS enabled
- [ ] httpOnly flag enabled on cookies
- [ ] Secure flag enabled in production
- [ ] sameSite: "lax" policy applied
- [ ] CSRF tokens implemented
- [ ] Input validation on all endpoints
- [ ] Rate limiting configured
- [ ] No sensitive data in logs
- [ ] Security headers configured (X-Frame-Options, etc.)

---

## 🧪 Local Testing Phase

### Setup ✅
- [ ] Run `npm install`
- [ ] Create `.env.local` with test values
- [ ] Start MongoDB locally or connect to test database
- [ ] Run `npm run dev`
- [ ] No console errors on startup

### Functional Testing ✅

**Authentication**
- [ ] Can signup with new account
- [ ] Can login with valid credentials
- [ ] Cannot login with invalid credentials
- [ ] Email validation works
- [ ] Password validation works
- [ ] Logout clears session and redirects to login
- [ ] Cannot access protected pages without login
- [ ] Google OAuth flow works (requires test credentials)
- [ ] Password reset OTP flow works
- [ ] Session validation checks pass

**User Profile**
- [ ] Can view user profile
- [ ] Can update profile fields (name, bio, skills, etc.)
- [ ] Can upload profile picture
- [ ] Profile updates persist in database
- [ ] Profile is accessible to other users

**Competitions**
- [ ] Can create new competition
- [ ] Can view all competitions
- [ ] Can view single competition
- [ ] Can edit own competitions
- [ ] Cannot edit others' competitions
- [ ] Can delete own competitions
- [ ] All fields are saved correctly
- [ ] Problem statement, solution, learning are optional but validated
- [ ] TechStack normalizes correctly (array input)
- [ ] Important flag toggles correctly
- [ ] Deadline date parsing works

**File Uploads**
- [ ] Can upload image to Cloudinary
- [ ] File size limits enforced
- [ ] Supported formats validated
- [ ] Uploaded files accessible via URL
- [ ] Error handling for upload failures

**Dashboard & Analytics**
- [ ] Dashboard loads without errors
- [ ] Competitions displayed correctly
- [ ] Statistics calculated accurately
- [ ] Charts render properly
- [ ] Filtering works correctly
- [ ] Sorting works as expected

**Achievements**
- [ ] Achievements dashboard loads
- [ ] Achievements display correctly
- [ ] Badge images load properly
- [ ] Metrics update when competitions added

### Session Management Testing ✅
- [ ] Session created on login
- [ ] sessionId stored in database
- [ ] sessionId included in JWT token
- [ ] Periodic auth check passes (GET /api/auth/me)
- [ ] Tab session detection works
- [ ] Multi-tab logout prevents access
- [ ] Session validation on protected routes
- [ ] Token cookie is httpOnly
- [ ] Token cookie is SameSite=lax

### Error Handling ✅
- [ ] 404 errors show gracefully
- [ ] 401 errors redirect to login
- [ ] 500 errors display error message
- [ ] Network errors handled gracefully
- [ ] Form validation errors display
- [ ] Toast notifications appear correctly
- [ ] Error logs captured

### Browser Testing ✅
- [ ] Chrome/Edge (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Mobile browsers (iOS Safari, Chrome Mobile)
- [ ] Responsive design works on all screen sizes
- [ ] Touch interactions work on mobile

### Performance Testing ✅
- [ ] Homepage loads < 3 seconds
- [ ] Dashboard loads < 3 seconds
- [ ] API responses < 500ms
- [ ] No memory leaks detected
- [ ] No performance warnings in console
- [ ] Lighthouse score > 80

---

## 🔐 Security Testing

**Authentication Security**
- [ ] Password hashing works (bcryptjs with 10 rounds)
- [ ] Cannot access API without token
- [ ] Cannot access protected pages without token
- [ ] Expired tokens rejected
- [ ] Invalid tokens rejected
- [ ] Token tampering detected

**Session Security**
- [ ] SessionId validation prevents hijacking
- [ ] Session validation on every request
- [ ] Logout clears sessionId from database
- [ ] httpOnly cookies prevent XSS
- [ ] SameSite prevents CSRF
- [ ] Token cookie clears on logout

**Password Reset Security**
- [ ] OTP is random and secure
- [ ] OTP expires after timeout
- [ ] OTP rate limiting prevents brute force
- [ ] Reset token is single-use
- [ ] Cannot reset without valid OTP
- [ ] Cannot bypass OTP verification

**Data Protection**
- [ ] Passwords never logged or exposed
- [ ] Sensitive data not in URLs
- [ ] HTTPS enforced in production
- [ ] No SQL injection vulnerabilities
- [ ] No XSS vulnerabilities
- [ ] No CSRF vulnerabilities

---

## 🚀 Deployment Steps

### Step 1: Pre-Deployment Verification
```bash
# Run linter
npm run lint

# Build the project
npm run build

# Check build output for errors
```

### Step 2: Environment Configuration
Create environment variables in your hosting platform:
- Vercel: Dashboard → Settings → Environment Variables
- AWS: Parameter Store or Secrets Manager
- Heroku: Config Vars
- Docker: .env file or environment section

**Required Variables:**
```
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/recordhub
JWT_SECRET=your_very_secure_random_string_here_min_32_chars
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_google_client_id
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your_app_specific_password
EMAIL_FROM=noreply@recordhub.com
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
NODE_ENV=production
```

### Step 3: Database Preparation
```bash
# Ensure MongoDB is ready for production
# - Backup existing database
# - Test connection from production environment
# - Verify all indexes are created

# Optional: Pre-populate existing users with sessionId
# This forces re-login for better security
```

### Step 4: Deploy Application
**Vercel Deployment:**
```bash
# Push to GitHub branch
git push origin main

# Vercel auto-deploys on push
# OR manually deploy via Vercel dashboard
```

**Other Platforms:**
```bash
# Build
npm run build

# Deploy built `.next` directory
# Follow platform-specific instructions

# Start server
npm start
```

### Step 5: Post-Deployment Verification
Within 1 hour of deployment:
- [ ] Navigate to production URL
- [ ] Signup/login flows work
- [ ] Dashboard loads without errors
- [ ] API endpoints respond (check Network tab)
- [ ] Profile update works
- [ ] File uploads work
- [ ] Logout clears session
- [ ] Redirects work correctly
- [ ] Check browser console for errors
- [ ] No 4xx or 5xx errors in logs

### Step 6: Production URL Configuration
Update URLs in:
- [ ] Google OAuth console (redirect URIs)
- [ ] Documentation (API endpoints)
- [ ] Client-side config if needed
- [ ] Email links to include production domain

### Step 7: Monitoring Setup

**Logging**
- Enable application logging
- Monitor /api/auth/* endpoints
- Track 401 and 403 errors
- Log failed password reset attempts

**Alerting**
- 401 error rate > 5% in 5 minutes
- 5xx error rate > 1%
- Database connection failures
- Email delivery failures

**Performance**
- API response time < 1 second (avg)
- Homepage load time < 3 seconds
- Dashboard load time < 2 seconds

---

## 🔄 Post-Deployment Checklist (First 24 Hours)

### Monitoring ✅
- [ ] Check error logs for critical errors
- [ ] Verify no database connection issues
- [ ] Monitor email delivery success rate
- [ ] Check API response times
- [ ] Verify file uploads to Cloudinary working
- [ ] Monitor authentication success rate

### User Experience ✅
- [ ] Test signup flow end-to-end
- [ ] Test login flow end-to-end
- [ ] Test password reset flow end-to-end
- [ ] Test profile update
- [ ] Test competition creation
- [ ] Test file uploads
- [ ] Test across browsers

### Security ✅
- [ ] Verify HTTPS working
- [ ] Verify cookies are httpOnly and Secure
- [ ] Verify session validation on API calls
- [ ] Check for any exposed credentials
- [ ] Verify Google OAuth working
- [ ] Verify email verification working

### Performance ✅
- [ ] Check Core Web Vitals
- [ ] Verify image optimization
- [ ] Check JavaScript bundle size
- [ ] Monitor database queries
- [ ] Verify caching headers set

---

## 📊 Post-Deployment Monitoring Metrics

### Key Performance Indicators (KPIs)
- **Authentication Success Rate:** % of successful logins/signups
- **Session Duration:** Average time before logout/expiration
- **API Response Time:** 95th percentile response time
- **Error Rate:** % of failed API requests
- **User Retention:** % of users returning daily/weekly
- **Feature Adoption:** Usage rate of key features

### Error Tracking
- Log and track all 401 (Unauthorized) errors
- Log and track all 403 (Forbidden) errors
- Log and track all 5xx server errors
- Set up alerts for error spikes
- Track failed authentication attempts

### Sample Monitoring Query
```javascript
// Monitor authentication failures
SELECT COUNT(*) as failures
FROM logs
WHERE path LIKE '/api/auth/%'
AND status_code = 401
AND timestamp > NOW() - INTERVAL 1 HOUR
```

### Dashboard Setup
Create a monitoring dashboard with:
- Real-time error count
- API response times
- User authentication metrics
- Database performance
- File upload success rate

---

## 🐛 Troubleshooting Common Issues

### Issue: 401 Errors After Deployment
**Cause:** JWT_SECRET mismatch or old tokens invalid
**Solution:** 
- Verify JWT_SECRET is set correctly
- Users need to login again (expected)
- Clear browser cookies

### Issue: Database Connection Timeouts
**Cause:** Network/firewall issues
**Solution:**
- Verify MONGODB_URI is correct
- Check MongoDB cluster IP whitelist
- Verify credentials
- Test connection manually

### Issue: Google OAuth Not Working
**Cause:** Redirect URIs or credentials mismatch
**Solution:**
- Verify Google OAuth credentials
- Update redirect URIs: `https://yourdomain.com/api/auth/google/callback`
- Verify GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET
- Clear browser cookies

### Issue: Email Not Sending
**Cause:** Email credentials or SMTP config
**Solution:**
- Verify EMAIL_USER and EMAIL_PASSWORD
- Enable "Less secure app access" for Gmail
- Or use app-specific password
- Check email logs for delivery status

### Issue: File Uploads Failing
**Cause:** Cloudinary credentials or config
**Solution:**
- Verify CLOUDINARY_API_KEY and API_SECRET
- Check Cloudinary cloud name
- Verify file format is supported
- Check file size limit

### Issue: High 401 Error Rate
**Cause:** Sessions expiring or token issues
**Solution:**
- Verify session timeout is reasonable
- Check database for null sessionIds
- Verify client-side token storage
- Check for clock skew between servers

---

## 📝 Rollback Procedure

If critical issues arise after deployment:

### Immediate Actions
1. Assess severity of issue
2. Check if issue is environment-specific
3. Review recent changes
4. Check error logs for patterns

### Rollback Steps
```bash
# Identify last working commit
git log --oneline | head -20

# Revert to previous version
git revert <commit-hash>
git push origin main

# Or rollback hosting platform deployment
# (Vercel: Dashboard → Deployments → Rollback)
```

### Post-Rollback
- [ ] Verify previous version works
- [ ] Notify team and users if needed
- [ ] Investigate root cause
- [ ] Fix and test thoroughly before re-deploying
- [ ] Use staged deployment for next attempt

### User Communication
If rollback required:
1. Notify users of temporary service interruption
2. Explain issue in simple terms
3. Provide ETA for resolution
4. Follow up with resolution confirmation

---

## 📚 Related Documentation

- [README.md](../README.md) - Project overview
- [API_REFERENCE.md](./API_REFERENCE.md) - API documentation
- [SESSION_MANAGEMENT_GUIDE.md](./SESSION_MANAGEMENT_GUIDE.md) - Session details
- [IMPLEMENTATION_SUMMARY.md](./IMPLEMENTATION_SUMMARY.md) - Implementation overview

---

## ✅ Final Deployment Sign-Off

Before marking deployment as complete:
- [ ] All checklist items above completed
- [ ] Production URL verified working
- [ ] Team trained on new features
- [ ] Monitoring and alerting configured
- [ ] Support team informed of changes
- [ ] Documentation up to date
- [ ] Backup and recovery plan verified

**Deployment Date:** _______________
**Deployed By:** _______________
**Verified By:** _______________
**Notes:** _______________

---

**Last Updated:** April 17, 2026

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
