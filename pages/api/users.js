import { readData, writeData } from '../../lib/jsonStorage'

export default function handler(req, res) {
  const { method } = req

  try {
    if (method === 'GET') {
      const { wallet } = req.query
      const users = readData('users.json')
      
      if (wallet) {
        // Return specific user by wallet
        const user = users.find(u => u.wallet.toLowerCase() === wallet.toLowerCase())
        if (!user) {
          return res.status(404).json({ success: false, error: 'User not found' })
        }
        return res.status(200).json({ success: true, user })
      } else {
        // Return all users
        return res.status(200).json({ success: true, users, count: users.length })
      }
    }

    if (method === 'POST') {
      const { wallet, balance = 0, pnl = 0, roi = 0 } = req.body
      
      if (!wallet) {
        return res.status(400).json({ success: false, error: 'Wallet address is required' })
      }

      const users = readData('users.json')
      
      // Check if user already exists
      const existingUser = users.find(u => u.wallet.toLowerCase() === wallet.toLowerCase())
      if (existingUser) {
        return res.status(200).json({ success: true, message: 'User already exists', user: existingUser })
      }

      // Create new user
      const newUser = {
        id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        wallet: wallet.toLowerCase(),
        balance,
        pnl,
        roi,
        createdAt: new Date().toISOString(),
        lastActivity: new Date().toISOString()
      }

      users.push(newUser)
      writeData('users.json', users)

      return res.status(201).json({ success: true, message: 'User created successfully', user: newUser })
    }

    if (method === 'PUT') {
      const { wallet, balance, pnl, roi } = req.body
      
      if (!wallet) {
        return res.status(400).json({ success: false, error: 'Wallet address is required' })
      }

      const users = readData('users.json')
      const userIndex = users.findIndex(u => u.wallet.toLowerCase() === wallet.toLowerCase())
      
      if (userIndex === -1) {
        return res.status(404).json({ success: false, error: 'User not found' })
      }

      // Update user
      if (balance !== undefined) users[userIndex].balance = balance
      if (pnl !== undefined) users[userIndex].pnl = pnl
      if (roi !== undefined) users[userIndex].roi = roi
      users[userIndex].lastActivity = new Date().toISOString()

      writeData('users.json', users)

      return res.status(200).json({ success: true, message: 'User updated successfully', user: users[userIndex] })
    }

    res.setHeader('Allow', ['GET', 'POST', 'PUT'])
    return res.status(405).json({ success: false, error: `Method ${method} not allowed` })

  } catch (error) {
    console.error('Error in /api/users:', error)
    return res.status(500).json({ success: false, error: 'Internal server error', details: error.message })
  }
}
