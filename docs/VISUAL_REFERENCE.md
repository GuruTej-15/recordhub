# Session Management - Visual Reference Guide

## 🔄 Complete Session Lifecycle

```
┌─────────────────────────────────────────────────────────────────────┐
│                      SESSION LIFECYCLE FLOW                          │
└─────────────────────────────────────────────────────────────────────┘

                              START
                                │
                                ▼
                        ┌──────────────┐
                        │   User Logs  │
                        │   In/Signup  │
                        └──────────────┘
                                │
                ┌───────────────┴───────────────┐
                ▼                               ▼
         ┌──────────────┐            ┌──────────────────┐
         │Generate Hash │            │Generate sessionId│
         │Verify Creds  │            │(crypto.random)   │
         └──────────────┘            └──────────────────┘
                │                               │
                └───────────────┬───────────────┘
                                ▼
                        ┌──────────────────┐
                        │Store in Database │
                        │• sessionId       │
                        │• lastActivityAt  │
                        └──────────────────┘
                                │
                                ▼
                        ┌──────────────────┐
                        │Create JWT Token  │
                        │Include sessionId │
                        └──────────────────┘
                                │
                                ▼
                        ┌──────────────────┐
                        │Set httpOnly       │
                        │Cookie (7 days)   │
                        └──────────────────┘
                                │
                                ▼
                        ┌──────────────────┐
                        │Return to Frontend│
                        │Authenticated ✓   │
                        └──────────────────┘
                                │
                    ┌───────────┴───────────┐
                    ▼                       ▼
           ┌────────────────┐      ┌──────────────────┐
           │ACTIVE SESSION  │      │INACTIVITY MONITOR│
           │(Normal Usage)  │      │(Frontend)        │
           └────────────────┘      └──────────────────┘
                    │                        │
                    │                        ▼
                    │              ┌──────────────────┐
                    │              │Activity Detected?│
                    │              └──────────────────┘
                    │                    YES│  NO
                    │                        │  └──────────┐
                    │         ┌──────────────┴┐            │
                    │         ▼               ▼            │
                    │   ┌──────────┐  ┌───────────────┐    │
                    │   │Reset     │  │Check Time     │    │
                    │   │Timer     │  │(Periodic)     │    │
                    │   └──────────┘  └───────────────┘    │
                    │         │                │            │
                    │         │                ▼            │
                    │         │        ┌───────────────┐    │
                    │         │        │>25 min?       │    │
                    │         │        └───────────────┘    │
                    │         │            YES│  NO         │
                    │         │              │   │          │
                    │         │    ┌─────────┘   │          │
                    │         │    ▼             │          │
                    │         │ ┌────────────┐   │          │
                    │         │ │Show        │   │          │
                    │         │ │Warning     │   │          │
                    │         │ │Toast (5min)│   │          │
                    │         │ └────────────┘   │          │
                    │         │         │        │          │
                    │         │    ┌────┴────┐   │          │
                    │         │    ▼         ▼   ▼          │
                    │         │  USER      NO   30min?      │
                    │         │  CLICKS    ACTION EXCEEDED? │
                    │         │            │    │           │
                    │         │ ┌──────────┘    ▼           │
                    │         │ │         ┌──────────────┐  │
                    │         │ │         │YES: EXPIRE   │  │
                    │         │ │         │SESSION       │  │
                    │         │ │         └──────────────┘  │
                    │         │ │                │           │
                    │         └─┴─────────┬──────┴────┐      │
                    │                     ▼           ▼      │
                    │            ┌──────────────────────┐   │
                    │            │Return 401 Error      │   │
                    │            │Clear Cookie          │   │
                    │            │Redirect to Login     │   │
                    │            └──────────────────────┘   │
                    │                     │                  │
                    └─────────┬───────────┴──────┬──────────┘
                              ▼                   ▼
                        ┌──────────────┐  ┌──────────────────┐
                        │CONTINUE USE  │  │NEW LOGIN REQUIRED│
                        │(Loop)        │  │(Restart Flow)    │
                        └──────────────┘  └──────────────────┘
```

---

## 📊 Activity Tracking Timeline

```
TIMELINE: 30-MINUTE SESSION
═══════════════════════════════════════════════════════════════

TIME    EVENT                              ACTION
─────   ─────────────────────────────────  ──────────────────
00:00   LOGIN                              ✓ sessionId created
                                           ✓ lastActivityAt = now
                                           ✓ JWT token issued
                                           ✓ Cookie set (httpOnly)

00:05   USER CLICKS BUTTON                 ✓ Activity detected
                                           ✓ Timer resets
                                           ✓ Backend called
                                           ✓ lastActivityAt = now

00:10   USER SCROLLS MOUSE                 ✓ Activity detected
        (Frontend only)                    ✓ Timer resets
                                           ✓ No backend call

00:25   NO ACTIVITY FOR 15 MINUTES         ⚠ Warning shown
        (Frontend check)                   ⚠ "5 minutes remaining"
                                           ⚠ User sees "Stay Logged In"

00:27   USER MOVES MOUSE                   ✓ Activity detected
        (Before expiration)                ✓ Timer resets
                                           ✓ Continues session

00:30   (Hypothetical: Still no            ❌ SESSION EXPIRED
        activity from 00:25)               ❌ lastActivityAt > 30 min
                                           ❌ Backend returns 401
                                           ❌ Cookie cleared
                                           ❌ Redirect to login

Legend:
✓  = Success / Session active
⚠  = Warning / Action needed
❌  = Error / Session terminated

Key Points:
• Activity resets timer (no expiration while active)
• Warning shown 5 minutes before expiration
• Backend timeout: 30 minutes inactivity
• Frontend warning: 25 minutes inactivity
• Either manual logout OR timeout logs you out
```

---

## 🔐 Session Validation Flow (Per Request)

```
                         API REQUEST
                         (with token in cookie)
                              │
                              ▼
                    ┌──────────────────────┐
                    │Extract Token from    │
                    │httpOnly Cookie       │
                    └──────────────────────┘
                              │
                              ▼
                    ┌──────────────────────┐
                    │Verify JWT Signature  │
                    │Check Expiry (7 days) │
                    └──────────────────────┘
                              │
                         ┌────┴────┐
                         │Valid?    │
                         ▼         ▼
                       YES        NO
                         │         │
                         │         ▼
                         │    ┌──────────────┐
                         │    │Return 401    │
                         │    │UNAUTHORIZED  │
                         │    └──────────────┘
                         │         │
                         │         ▼
                         │    ┌──────────────┐
                         │    │Clear Cookie  │
                         │    │End Request   │
                         │    └──────────────┘
                         │
                         ▼
                    ┌──────────────────────┐
                    │Decode JWT            │
                    │Extract userId        │
                    │Extract sessionId     │
                    └──────────────────────┘
                         │
                         ▼
                    ┌──────────────────────┐
                    │Fetch User from DB    │
                    │Get sessionId from DB │
                    │Get lastActivityAt    │
                    └──────────────────────┘
                         │
                         ▼
                    ┌──────────────────────┐
                    │Compare sessionIds    │
                    │JWT vs Database       │
                    └──────────────────────┘
                         │
                    ┌────┴────┐
                    │Match?    │
                    ▼         ▼
                   YES       NO
                    │         │
                    │         ▼
                    │    ┌──────────────────┐
                    │    │Return 401        │
                    │    │SESSION MISMATCH  │
                    │    │(Hijacking Alert?)│
                    │    └──────────────────┘
                    │
                    ▼
                ┌──────────────────────┐
                │Check Inactivity      │
                │>30 minutes since     │
                │lastActivityAt?       │
                └──────────────────────┘
                    │
                ┌───┴───┐
                │Expired?│
                ▼       ▼
               YES     NO
                │       │
                ▼       ▼
            ┌───────┐  ┌──────────────────┐
            │Return │  │Update            │
            │401    │  │lastActivityAt    │
            │       │  │= NOW             │
            │INACT- │  │                  │
            │IVITY  │  │Process Request   │
            │       │  │                  │
            │Clear  │  │Return 200 +      │
            │Cookie │  │Data              │
            └───────┘  └──────────────────┘
                │           │
                ▼           ▼
            REQUEST ENDS (Failure or Success)
```

---

## 🎯 Frontend Activity Detection

```
USER INTERACTIONS MONITORED
═════════════════════════════════════════════════════

┌─────────────────────────────────────────────────┐
│ ACTIVITY LISTENERS ATTACHED TO WINDOW            │
├─────────────────────────────────────────────────┤
│                                                  │
│  • mousedown    → User moving/clicking mouse    │
│  • keydown      → User typing on keyboard       │
│  • scroll       → User scrolling page           │
│  • touchstart   → User touching screen          │
│  • click        → User explicitly clicking      │
│                                                  │
└─────────────────────────────────────────────────┘
         │
         └──► Any of these events triggers:
              1. Capture event time
              2. Reset inactivity timer
              3. Clear warning flag
              4. Continue session

PERIODIC CHECK (Every 60 seconds)
───────────────────────────────────
    │
    ├─► Calls GET /api/auth/me
    │
    ├─► Server validates session
    │
    └─► Frontend checks response:
         • 200 → Continue normal
         • 401 → Redirect to login

TIMEOUT CALCULATIONS
────────────────────
Now = Current Time
LastActivity = lastActivityAt from server/frontend

Elapsed = Now - LastActivity

IF Elapsed > 30 minutes:
    → Session EXPIRED ❌

IF Elapsed > 25 minutes:
    → Show WARNING ⚠

IF Elapsed < 25 minutes:
    → Continue normally ✓
```

---

## 🛡️ Security Layers

```
MULTI-LAYER SECURITY ARCHITECTURE
═════════════════════════════════════════════════════════

Layer 1: TOKEN SECURITY
┌──────────────────────────────────────────────┐
│ • JWT signed with SECRET                      │
│ • Expires after 7 days (auto)                 │
│ • httpOnly flag (JS can't access)             │
│ • Secure flag in production (HTTPS only)      │
│ • sameSite=lax (CSRF protection)              │
└──────────────────────────────────────────────┘

Layer 2: SESSION IDENTITY
┌──────────────────────────────────────────────┐
│ • Unique sessionId per login                  │
│ • Generated with crypto.random()              │
│ • Stored in JWT + Database                    │
│ • Server validates match on each request      │
│ • Mismatch = Potential hijacking              │
└──────────────────────────────────────────────┘

Layer 3: ACTIVITY TRACKING
┌──────────────────────────────────────────────┐
│ • Backend: Tracks lastActivityAt timestamp    │
│ • Frontend: Monitors user interactions        │
│ • 30-minute inactivity timeout                │
│ • Automatic session expiration                │
└──────────────────────────────────────────────┘

Layer 4: REQUEST VALIDATION
┌──────────────────────────────────────────────┐
│ • Every API request validated:                │
│   - JWT signature verified                    │
│   - sessionId matches database                │
│   - lastActivityAt not expired                │
│   - User exists in database                   │
└──────────────────────────────────────────────┘

Layer 5: LOGOUT ENFORCEMENT
┌──────────────────────────────────────────────┐
│ • Manual logout clears cookie                 │
│ • Timeout logout clears cookie                │
│ • Database session record preserved           │
│ • New login requires fresh authentication     │
└──────────────────────────────────────────────┘

Attack Prevention:
─────────────────
Attack              Layer(s) Preventing
──────────────────  ──────────────────────────────
Token forgery       Layer 1 (JWT signature)
Session hijacking   Layer 2 (unique sessionId)
Forgotten logout    Layer 3 (inactivity timeout)
XSS attack          Layer 1 (httpOnly flag)
CSRF attack         Layer 1 (sameSite policy)
Older stolen token  Layer 3 (activity check)
Account takeover    Layers 2+3 (re-auth required)
```

---

## 📈 Decision Tree: What Happens Next?

```
                    USER MAKES API REQUEST
                            │
                            ▼
                    ┌────────────────┐
                    │Token in Cookie?│
                    └────────────────┘
                         NO│   YES
                           │    │
                           ▼    ▼
                    ┌──────────────────┐
                    │Return 401        │
                    │UNAUTHORIZED      │
                    └──────────────────┘
                                │
                                ▼
                          REDIRECT TO
                          LOGIN PAGE
                                │
                    ┌──────────────┬──────────────┐
                    │              │              │
                    ▼              ▼              ▼
            VALID JWT?    sessionId    lastActivity
            (7-day)       Match?        Timeout?
            └───YES──┐    └──YES──┐    └──NO──┐
                     │            │           │
                     └────┬────────┴───────────┘
                          │
                          ▼
                  ┌────────────────┐
                  │✓ REQUEST OK    │
                  │✓ SESSION VALID │
                  └────────────────┘
                          │
                   ┌──────┴──────┐
                   ▼             ▼
            UPDATE      PROCESS
            lastActivity REQUEST
            Timestamp    │
               │         ▼
               │      RETURN 200
               │      + DATA
               │         │
               └────┬────┘
                    │
                USER CONTINUES
                WITH VALID
                SESSION
```

---

## 🔍 Troubleshooting Decision Tree

```
                    Problem Encountered
                            │
        ┌───────┬───────────┼───────────┬───────────┐
        ▼       ▼           ▼           ▼           ▼
    Getting   Can't    Unexpected  Session  Profile
    401       Login    Logouts     Mismatch Update
    Errors              ERROR      Errors    Fails
        │       │       │           │       │
        ▼       ▼       ▼           ▼       ▼

CHECK:  Token  Creds  Timeout    sessionId Same
        Valid  Right  Correct    Matching User?
        ?      ?      ?          ?        │
        │      │      │          │        ▼
    │   │      │      │          │     Last
    │   │      │      │          │     Activity
    │   │      │      │          │     Recent?
    │   │      │      │          │      │
    ▼   ▼      ▼      ▼          ▼      ▼
    No  No     No     No         No     No
    │   │      │      │          │      │
    │   ▼      ▼      ▼          ▼      ▼
    │ Invalid Verify Increase   Clear  Reset
    │ Token   Creds Timeout     Cookies Activity
    │   │      │      │          │      │
    └──┴──┐   │      │          │      │
         └────┴──────┴──────────┴──────┘
                    │
                    ▼
            TRY AGAIN →
            VERIFY IT WORKS
```

---

## 📋 Configuration Checklist Matrix

```
SETTING                 LOCATION                DEFAULT
─────────────────────   ─────────────────────   ───────────
INACTIVITY_TIMEOUT_MS   auth.js                 30*60*1000
                        useSessionManager.js    30*60*1000
                                                (MUST MATCH!)

TOKEN_EXPIRY            auth.js                 "7d"

COOKIE_MAX_AGE          auth.js                 604800 (7d)

WARNING_TIME (before    useSessionManager.js    25*60*1000
expiry)

ACTIVITY_CHECK_          useSessionManager.js    60*1000
INTERVAL                                        (1 min)

ACTIVITY_EVENTS         useSessionManager.js    mousedown
MONITORED                                       keydown
                                                scroll
                                                touchstart
                                                click

HTTP_ONLY_FLAG          auth.js (all routes)    true

SECURE_FLAG             auth.js (production)    true

SAME_SITE_POLICY        auth.js (all routes)    "lax"
```

---

## 🎓 Key Concepts Summary

```
┌─────────────────────────────────────────────────────────────┐
│ CONCEPT          │ EXPLANATION                               │
├─────────────────────────────────────────────────────────────┤
│                  │                                           │
│ sessionId        │ Unique ID generated per login            │
│                  │ Prevents token reuse attacks             │
│                  │                                           │
│ lastActivityAt   │ Timestamp of last user action            │
│                  │ Used to determine session expiration     │
│                  │                                           │
│ Inactivity       │ No user interaction for 30 minutes       │
│ Timeout          │ Session automatically expires            │
│                  │                                           │
│ Activity         │ Mouse, keyboard, scroll, touch           │
│ Detection        │ Frontend monitors these and resets timer  │
│                  │                                           │
│ JWT Token        │ Signed token with 7-day expiration       │
│                  │ Contains userId and sessionId             │
│                  │                                           │
│ httpOnly Cookie  │ Browser stores JWT securely              │
│                  │ JavaScript cannot access directly        │
│                  │                                           │
│ Session          │ Backend verifies JWT sessionId           │
│ Validation       │ matches database sessionId               │
│                  │                                           │
│ Grace Period     │ None implemented (but could be added)    │
│                  │ Session expires immediately at 30 min    │
│                  │                                           │
└─────────────────────────────────────────────────────────────┘
```

---

**Use this guide as a reference when:**
- Implementing features that interact with sessions
- Debugging authentication issues
- Training team members
- Designing future enhancements
- Explaining system to stakeholders

For more details, see the other documentation files!
