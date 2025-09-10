export function checkAdminAuth(req) {
  const adminSession = req.cookies?.admin_session;
  
  if (!adminSession) {
    return false;
  }
  
  // Basic session validation (you can enhance this with more security)
  try {
    const decoded = Buffer.from(adminSession, 'base64').toString();
    return decoded.startsWith('admin_');
  } catch (error) {
    return false;
  }
}

export function requireAdminAuth(handler) {
  return async (req, res) => {
    if (!checkAdminAuth(req)) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized - Admin access required'
      });
    }
    
    return handler(req, res);
  };
}
