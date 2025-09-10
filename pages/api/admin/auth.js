import { serialize } from 'cookie';

export default function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method not allowed' });
  }

  const { password } = req.body;
  
  // Get admin password from environment variable or use default
  const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';
  
  if (!password) {
    return res.status(400).json({ 
      success: false, 
      error: 'Password is required' 
    });
  }

  if (password === ADMIN_PASSWORD) {
    // Create secure session cookie
    const sessionToken = Buffer.from(`admin_${Date.now()}_${Math.random()}`).toString('base64');
    
    // Set cookie with session token (expires in 24 hours)
    const cookie = serialize('admin_session', sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 24 * 60 * 60, // 24 hours
      path: '/'
    });

    res.setHeader('Set-Cookie', cookie);
    
    return res.status(200).json({
      success: true,
      message: 'Authentication successful'
    });
  } else {
    return res.status(401).json({
      success: false,
      error: 'Invalid password'
    });
  }
}
