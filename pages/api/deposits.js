import { readData, writeData } from '../../lib/jsonStorage'

export default function handler(req, res) {
  const { method } = req

  try {
    if (method === 'GET') {
      const { wallet, status } = req.query
      const deposits = readData('deposits.json')
      
      if (wallet) {
        let userDeposits = deposits.filter(
          deposit => deposit.wallet.toLowerCase() === wallet.toLowerCase()
        )
        
        if (status) {
          userDeposits = userDeposits.filter(deposit => deposit.status === status)
        }
        
        return res.status(200).json({ 
          success: true, 
          deposits: userDeposits,
          count: userDeposits.length 
        })
      }
      
      return res.status(200).json({ 
        success: true, 
        deposits,
        count: deposits.length 
      })
    }

    if (method === 'POST') {
      const { wallet, amount, currency, txHash, network } = req.body
      
      if (!wallet || !amount || !currency) {
        return res.status(400).json({ 
          success: false, 
          error: 'Missing required fields: wallet, amount, currency' 
        })
      }

      const deposits = readData('deposits.json')
      const newDeposit = {
        id: `deposit_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        wallet: wallet.toLowerCase(),
        amount: parseFloat(amount),
        currency: currency.toLowerCase(),
        txHash: txHash || '',
        network: network || 'ethereum',
        status: 'pending',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }

      deposits.push(newDeposit)
      writeData('deposits.json', deposits)
      
      return res.status(201).json({ 
        success: true, 
        message: 'Deposit request created successfully',
        deposit: newDeposit 
      })
    }

    if (method === 'PUT') {
      const { id, status, txHash, confirmedAt, adminNotes } = req.body
      
      if (!id) {
        return res.status(400).json({ 
          success: false, 
          error: 'Deposit ID is required' 
        })
      }

      const deposits = readData('deposits.json')
      const depositIndex = deposits.findIndex(deposit => deposit.id === id)
      
      if (depositIndex === -1) {
        return res.status(404).json({ 
          success: false, 
          error: 'Deposit not found' 
        })
      }

      // Update deposit fields
      if (status !== undefined) deposits[depositIndex].status = status
      if (txHash !== undefined) deposits[depositIndex].txHash = txHash
      if (confirmedAt !== undefined) deposits[depositIndex].confirmedAt = confirmedAt
      if (adminNotes !== undefined) deposits[depositIndex].adminNotes = adminNotes
      deposits[depositIndex].updatedAt = new Date().toISOString()

      writeData('deposits.json', deposits)
      
      return res.status(200).json({ 
        success: true, 
        message: 'Deposit updated successfully',
        deposit: deposits[depositIndex] 
      })
    }

    if (method === 'DELETE') {
      const { id } = req.query
      
      if (!id) {
        return res.status(400).json({ 
          success: false, 
          error: 'Deposit ID is required' 
        })
      }

      const deposits = readData('deposits.json')
      const depositIndex = deposits.findIndex(deposit => deposit.id === id)
      
      if (depositIndex === -1) {
        return res.status(404).json({ 
          success: false, 
          error: 'Deposit not found' 
        })
      }

      // Mark as cancelled instead of deleting
      deposits[depositIndex].status = 'cancelled'
      deposits[depositIndex].cancelledAt = new Date().toISOString()
      deposits[depositIndex].updatedAt = new Date().toISOString()
      
      writeData('deposits.json', deposits)
      
      return res.status(200).json({ 
        success: true, 
        message: 'Deposit cancelled successfully',
        deposit: deposits[depositIndex] 
      })
    }

    res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE'])
    return res.status(405).json({ 
      success: false, 
      error: `Method ${method} not allowed` 
    })

  } catch (error) {
    console.error('Error in /api/deposits:', error)
    return res.status(500).json({ 
      success: false, 
      error: 'Internal server error',
      details: error.message 
    })
  }
}
