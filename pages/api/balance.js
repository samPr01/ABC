const { readData, writeData } = require('../../lib/jsonStorage');
const { checkAdminAuth } = require('../../lib/adminAuth');

export default function handler(req, res) {
  // Require admin authentication for balance updates
  if (!checkAdminAuth(req)) {
    return res.status(401).json({
      success: false,
      error: 'Unauthorized - Admin access required'
    });
  }
  const { method } = req;

  try {
    if (method === 'PUT') {
      // Admin updates user balance
      const { wallet, newBalance } = req.body;

      if (!wallet || newBalance === undefined || newBalance === null) {
        return res.status(400).json({
          success: false,
          error: 'Wallet address and newBalance are required'
        });
      }

      if (typeof newBalance !== 'number' || newBalance < 0) {
        return res.status(400).json({
          success: false,
          error: 'newBalance must be a non-negative number'
        });
      }

      const data = readData();
      
      // Find user by wallet address
      const userIndex = data.users.findIndex(user => 
        user.wallet.toLowerCase() === wallet.toLowerCase()
      );

      if (userIndex === -1) {
        return res.status(404).json({
          success: false,
          error: 'User not found'
        });
      }

      const oldBalance = data.users[userIndex].balance;
      data.users[userIndex].balance = newBalance;
      data.users[userIndex].lastBalanceUpdate = new Date().toISOString();

      const writeSuccess = writeData(data);
      if (!writeSuccess) {
        return res.status(500).json({
          success: false,
          error: 'Failed to update balance'
        });
      }

      return res.status(200).json({
        success: true,
        message: 'Balance updated successfully',
        user: data.users[userIndex],
        oldBalance,
        newBalance
      });

    } else {
      res.setHeader('Allow', ['PUT']);
      return res.status(405).json({
        success: false,
        error: `Method ${method} not allowed`
      });
    }

  } catch (error) {
    console.error('Error in /api/balance:', error);
    return res.status(500).json({
      success: false,
      error: 'Internal server error',
      details: error.message
    });
  }
}
