# Quick Admin Panel Setup Guide

## 🚀 Getting Started

### 1. Start the Development Server
```bash
npm run dev
```

### 2. Access Admin Panel
- Navigate to: `http://localhost:3003/admin`
- Default password: `admin123`

### 3. Change Password (Recommended)
Edit `.env.local`:
```env
ADMIN_PASSWORD=your_secure_password
```

## 🔐 Login Process
1. Visit `/admin`
2. Enter password in login form
3. Click "Login"
4. Access full admin dashboard

## 📊 Admin Features Available
- **User Management**: View all users and balances
- **Withdrawal Processing**: Approve/reject withdrawal requests
- **Trade Resolution**: Mark trades as won/lost
- **Balance Editor**: Directly modify user balances
- **Secure Logout**: Session management

## 🛡️ Security Features
- Password protection
- Session-based authentication
- Protected API endpoints
- Automatic logout after 24 hours
- Secure HTTP-only cookies

## 🔧 Troubleshooting
- Ensure server is running on port 3003
- Check `.env.local` for correct password
- Clear browser cookies if login issues occur

## 📝 Next Steps
1. Test login functionality
2. Verify all admin features work
3. Change default password for production
4. Review security settings
