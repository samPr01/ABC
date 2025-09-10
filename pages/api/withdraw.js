const { readData, writeData } = require('../../lib/jsonStorage');
const { checkAdminAuth } = require('../../lib/adminAuth');

export default function handler(req, res) {
  // Require admin authentication for PUT requests (admin actions)
  if (req.method === 'PUT' && !checkAdminAuth(req)) {
    return res.status(401).json({
      success: false,
      error: 'Unauthorized - Admin access required'
    });
  }
  const { method } = req;

  try {
    if (method === 'POST') {
      // User submits withdraw request
      const { wallet, amount } = req.body;

      if (!wallet || !amount) {
        return res.status(400).json({
          success: false,
          error: 'Wallet address and amount are required'
        });
      }

      if (typeof amount !== 'number' || amount <= 0) {
        return res.status(400).json({
          success: false,
          error: 'Amount must be a positive number'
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

      const user = data.users[userIndex];

      // Check if user has sufficient balance
      if (user.balance < amount) {
        return res.status(400).json({
          success: false,
          error: 'Insufficient balance',
          currentBalance: user.balance,
          requestedAmount: amount
        });
      }

      // Create withdraw request
      const withdrawRequest = {
        requestId: `withdraw_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        amount: amount,
        status: 'pending',
        createdAt: new Date().toISOString(),
        processedAt: null
      };

      data.users[userIndex].withdrawRequests.push(withdrawRequest);

      const writeSuccess = writeData(data);
      if (!writeSuccess) {
        return res.status(500).json({
          success: false,
          error: 'Failed to save withdraw request'
        });
      }

      return res.status(201).json({
        success: true,
        message: 'Withdraw request submitted successfully',
        request: withdrawRequest,
        userBalance: user.balance
      });

    } else if (method === 'PUT') {
      // Admin approves or rejects withdraw request
      const { wallet, requestId, status } = req.body;

      if (!wallet || !requestId || !status) {
        return res.status(400).json({
          success: false,
          error: 'Wallet address, requestId, and status are required'
        });
      }

      if (!['approved', 'rejected'].includes(status)) {
        return res.status(400).json({
          success: false,
          error: 'Status must be either "approved" or "rejected"'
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

      const user = data.users[userIndex];

      // Find withdraw request
      const requestIndex = user.withdrawRequests.findIndex(req => 
        req.requestId === requestId
      );

      if (requestIndex === -1) {
        return res.status(404).json({
          success: false,
          error: 'Withdraw request not found'
        });
      }

      const withdrawRequest = user.withdrawRequests[requestIndex];

      // Check if request is already processed
      if (withdrawRequest.status !== 'pending') {
        return res.status(400).json({
          success: false,
          error: `Request already ${withdrawRequest.status}`,
          currentStatus: withdrawRequest.status
        });
      }

      // If approving, check balance and deduct amount
      if (status === 'approved') {
        if (user.balance < withdrawRequest.amount) {
          return res.status(400).json({
            success: false,
            error: 'Insufficient balance for approval',
            currentBalance: user.balance,
            requestedAmount: withdrawRequest.amount
          });
        }

        // Deduct amount from user balance
        data.users[userIndex].balance -= withdrawRequest.amount;
      }

      // Update request status
      data.users[userIndex].withdrawRequests[requestIndex].status = status;
      data.users[userIndex].withdrawRequests[requestIndex].processedAt = new Date().toISOString();

      const writeSuccess = writeData(data);
      if (!writeSuccess) {
        return res.status(500).json({
          success: false,
          error: 'Failed to update withdraw request'
        });
      }

      return res.status(200).json({
        success: true,
        message: `Withdraw request ${status} successfully`,
        request: data.users[userIndex].withdrawRequests[requestIndex],
        userBalance: data.users[userIndex].balance
      });

    } else {
      res.setHeader('Allow', ['POST', 'PUT']);
      return res.status(405).json({
        success: false,
        error: `Method ${method} not allowed`
      });
    }

  } catch (error) {
    console.error('Error in /api/withdraw:', error);
    return res.status(500).json({
      success: false,
      error: 'Internal server error',
      details: error.message
    });
  }
}
