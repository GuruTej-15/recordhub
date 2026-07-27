# 🏆 RecordHub
> 🚀 A full-stack platform to track competitions, showcase achievements, and build a powerful developer portfolio.

## 🌐 Live Demo
👉 https://recordhub.vercel.app/

**RecordHub** is a comprehensive platform for managing competitions, tracking achievements, and showcasing your professional accomplishments. Users can record competitions they've participated in, maintain detailed documentation, and build an impressive portfolio of their accomplishments.

## 🎓 Academic Context
This project was developed as part of B.Tech CSE coursework to demonstrate full-stack development, system design, and real-world deployment.

## 👥 Team Members

1. GuruTej Pratap (12404367)
2. Utsav Raj (12407900)
3. Vijay Kumar (12403914)

## 📋 Features

### Authentication & Security
- 🔐 **JWT-based Authentication** - Secure token-based authentication
- 🔑 **Password Reset** - OTP-based password reset with email verification
- 🌐 **Google OAuth** - One-click login with Google accounts
- ⏱️ **Session Management** - Automatic logout after inactivity with user warnings
- 🛡️ **Secure Sessions** - httpOnly cookies and session validation

### Competition Management
- ➕ **Create Competitions** - Document competitions you've participated in
- ✏️ **Edit Competitions** - Update competition details anytime
- 🗑️ **Delete Competitions** - Remove competitions as needed
- 📊 **View All** - Browse all your competition records
- 📝 **Detailed Documentation** - Problem statement, solution, learning outcomes, tech stack

### User Profiles
- 👤 **Profile Management** - Customize your profile with skills, links, and bio
- 🖼️ **Profile Pictures** - Upload profile images
- 🏅 **Achievement Tracking** - View your achievements and wins
- 📈 **Analytics Dashboard** - Visualize your competitive journey

### Additional Features
- 📊 **Analytics Dashboard** - Track your competition history and statistics
- 🎖️ **Achievements Dashboard** - View all earned badges and recognitions
- ☁️ **Cloud Storage** - Cloudinary integration for file uploads
- 📧 **Email Notifications** - OTP and notification emails via Nodemailer
- 📈 **Performance Monitoring** - Built-in performance tracking

## 🛠️ Tech Stack

- **Frontend:** React, Next.js, Tailwind CSS, React Hot Toast
- **Backend:** Node.js, Next.js API Routes
- **Database:** MongoDB with Mongoose
- **Authentication:** JWT, bcryptjs, Google OAuth
- **Email:** Nodemailer
- **Charting:** Recharts
- **UI:** Tailwind CSS with PostCSS

## 📁 Project Structure

```
recordhub/
├── src/
│   ├── app/
│   │   ├── api/                    # API Routes
│   │   │   ├── auth/              # Authentication endpoints
│   │   │   ├── competitions/       # Competition CRUD
│   │   │   └── uploads/           # File uploads
│   │   ├── auth/                  # Auth pages (login, signup, etc.)
│   │   ├── dashboard/             # User dashboard
│   │   ├── profile/               # User profiles
│   │   ├── analytics/             # Analytics dashboard
│   │   ├── achievements/          # Achievements dashboard
│   │   └── layout.js              # Root layout
│   ├── components/                # Reusable React components
│   ├── hooks/                     # Custom React hooks
│   ├── lib/                       # Utility functions
│   ├── models/                    # MongoDB schemas
│   └── proxy.js                   # Proxy configuration
├── docs/                          # Documentation
├── public/                        # Static assets
└── package.json                   # Dependencies

```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- MongoDB instance (local or cloud)
- Google OAuth credentials
- Cloudinary account (for file uploads)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd recordhub
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Setup environment variables**
   Create `.env.local` file in the root directory:
   ```env
   # Database
   MONGODB_URI=mongodb://localhost:27017/recordhub
   
   # JWT
   JWT_SECRET=your_jwt_secret_key_here
   
   # Google OAuth
   GOOGLE_CLIENT_ID=your_google_client_id
   GOOGLE_CLIENT_SECRET=your_google_client_secret
   NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_google_client_id
   
   # Email
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASSWORD=your_app_password
   EMAIL_FROM=your_email@gmail.com
   
   # Cloudinary
   NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_API_SECRET=your_api_secret
   
   # Node Environment
   NODE_ENV=development
   ```

4. **Run development server**
   ```bash
   npm run dev
   ```

5. **Open browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 📚 Documentation

Complete documentation is available in the `docs/` folder:

- **[API_REFERENCE.md](docs/API_REFERENCE.md)** - Complete API endpoint documentation
- **[SESSION_QUICK_START.md](docs/SESSION_QUICK_START.md)** - Quick guide for session management
- **[SESSION_MANAGEMENT_GUIDE.md](docs/SESSION_MANAGEMENT_GUIDE.md)** - Detailed session implementation
- **[DEPLOYMENT_CHECKLIST.md](docs/DEPLOYMENT_CHECKLIST.md)** - Pre-deployment verification checklist
- **[IMPLEMENTATION_SUMMARY.md](docs/IMPLEMENTATION_SUMMARY.md)** - Complete implementation overview
- **[VISUAL_REFERENCE.md](docs/VISUAL_REFERENCE.md)** - Visual diagrams and flow charts

## 🧪 Testing

### Run Tests
```bash
npm run test
```

### Lint Code
```bash
npm run lint
```

### Build for Production
```bash
npm run build
```

### Start Production Server
```bash
npm start
```

## 🔐 Security Features

✅ **Secure Authentication**
- JWT tokens with 7-day expiration
- httpOnly cookies prevent XSS attacks
- SameSite cookie policy prevents CSRF

✅ **Session Management**
- Automatic logout after 30 minutes of inactivity
- Unique sessionId per login prevents token hijacking
- Server-side session validation on every request

✅ **Password Security**
- bcryptjs hashing (10 rounds)
- OTP-based password reset
- Session ID validation during reset

✅ **Data Protection**
- MongoDB index on email (unique constraint)
- Input validation on all endpoints
- HTTPS in production (Secure cookie flag)

## 📊 API Overview

The platform provides RESTful APIs for:

| Category | Endpoints |
|----------|-----------|
| **Authentication** | `/api/auth/login`, `/api/auth/signup`, `/api/auth/logout`, `/api/auth/me` |
| **Password Reset** | `/api/auth/password-reset/request`, `/api/auth/password-reset/verify-otp`, `/api/auth/password-reset/reset` |
| **OAuth** | `/api/auth/google/start`, `/api/auth/google/callback` |
| **Competitions** | `GET/POST/PUT/DELETE /api/competitions`, `GET /api/competitions/[id]`, `GET /api/competitions/user/[id]` |
| **Uploads** | `POST /api/uploads/cloudinary` |

See [API_REFERENCE.md](docs/API_REFERENCE.md) for detailed endpoint documentation.

## 🐛 Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB is running locally or connection string is correct
- Check `MONGODB_URI` in `.env.local`

### Google OAuth Not Working
- Verify Google Client ID is correct
- Check redirect URI matches Google Console settings
- Ensure `NEXT_PUBLIC_GOOGLE_CLIENT_ID` is set

### Session Expiration Issues
- Clear browser cookies and re-login
- Verify both frontend and backend timeout values match
- Check `lastActivityAt` timestamp is being updated

### Email Not Sending
- Enable "Less secure app access" for Gmail or use App Password
- Verify credentials in `.env.local`
- Check email configuration in `src/lib/email.js`

## 📈 Performance Monitoring

The application includes built-in performance monitoring. Check `src/lib/perf.js` for details.

## 🚀 Deployment

### Deploy to Vercel
1. Push code to GitHub
2. Connect repository to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

See [DEPLOYMENT_CHECKLIST.md](docs/DEPLOYMENT_CHECKLIST.md) for detailed deployment instructions.

## 📝 License

This project is private and confidential.

## 👥 Support

For issues, questions, or feature requests, please contact the development team.

---

**Last Updated:** April 17, 2026
