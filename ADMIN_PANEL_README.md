# Admin Panel Documentation

## Overview
The admin panel provides comprehensive management capabilities for the trading platform, including user management, trade resolution, withdrawal processing, and balance adjustments.

## Access Information
- **URL**: `/admin`
- **Default Password**: `admin123`
- **Session Duration**: 24 hours

## Features

### 1. User Management
- View all registered users with wallet addresses and balances
- Track user activity (trades count, withdrawal requests)
- Monitor user registration timestamps

### 2. Withdrawal Management
- Review pending withdrawal requests
- Approve or reject withdrawal requests
- Automatic balance deduction on approval
- Track withdrawal history

### 3. Trade Management
- View all pending trades
- Manually resolve trades as "Won" or "Lost"
- Monitor trade details (asset, amount, direction, duration)
- Track expected returns and actual outcomes

### 4. Balance Editor
- Directly modify user balances
- Select users from dropdown with current balance display
- Instant balance updates with audit trail

## Security Features

### Authentication
- Password-protected access
- Secure session management with HTTP-only cookies
- Automatic session expiration (24 hours)
- Logout functionality

### API Protection
All admin-related API endpoints require authentication:
- `/api/users` (GET) - User data access
- `/api/trades` (GET/PUT) - Trade management
- `/api/balance` (PUT) - Balance modifications
- `/api/withdraw` (PUT) - Withdrawal processing

### Environment Configuration
```env
ADMIN_PASSWORD=your_secure_password_here
```

## Usage Instructions

### Initial Setup
1. Set your admin password in `.env.local`:
   ```
   ADMIN_PASSWORD=your_secure_password
   ```
2. Restart your development server
3. Navigate to `/admin`
4. Enter your password to access the panel

### Managing Users
1. View user list in the "Users" section
2. Check user balances, trade counts, and withdrawal requests
3. Use the Balance Editor to modify user balances when needed

### Processing Withdrawals
1. Review pending requests in "Pending Withdraw Requests"
2. Click "Approve" to process withdrawal (deducts from user balance)
3. Click "Reject" to deny withdrawal request
4. System automatically updates request status and timestamps

### Resolving Trades
1. Monitor active trades in "Pending Trades" section
2. Click "Mark Won" to award expected return to user
3. Click "Mark Lost" to close trade without payout
4. System automatically updates user balance and trade status

### Security Best Practices
- Change default password immediately in production
- Use strong, unique passwords
- Regularly review admin access logs
- Log out when finished with admin tasks
- Monitor for unauthorized access attempts

## API Endpoints

### Authentication
- `POST /api/admin/auth` - Login
- `POST /api/admin/logout` - Logout

### Protected Endpoints
- `GET /api/users` - Fetch all users (admin only)
- `GET /api/trades` - Fetch all trades (admin only)
- `PUT /api/trades` - Resolve trade (admin only)
- `PUT /api/balance` - Update user balance (admin only)
- `PUT /api/withdraw` - Process withdrawal (admin only)

## Technical Implementation

### Session Management
- Uses secure HTTP-only cookies
- Base64 encoded session tokens
- Server-side session validation
- Automatic cleanup on logout

### Database Operations
- JSON file-based storage via `jsonStorage.js`
- Atomic read/write operations
- Data validation and error handling
- Audit trail for all modifications

## Troubleshooting

### Login Issues
- Verify `ADMIN_PASSWORD` in `.env.local`
- Check browser cookies are enabled
- Ensure server is running and accessible

### API Errors
- Check authentication status
- Verify session hasn't expired
- Review server logs for detailed error messages

### Data Issues
- Ensure `data.json` file exists and is writable
- Check file permissions
- Verify JSON structure integrity

## Production Deployment

### Security Checklist
- [ ] Change default admin password
- [ ] Enable HTTPS for secure cookies
- [ ] Set up proper access logging
- [ ] Configure firewall rules
- [ ] Regular security audits
- [ ] Backup admin credentials securely

### Environment Variables
```env
NODE_ENV=production
ADMIN_PASSWORD=your_production_password
```

## Support
For technical issues or feature requests, refer to the main project documentation or contact the development team.
