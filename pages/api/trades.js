import { readData, writeData } from '../../lib/jsonStorage'

export default function handler(req, res) {
  const { method } = req

  try {
    if (method === 'GET') {
      const { wallet, status } = req.query
      const trades = readData('trades.json')
      
      if (wallet) {
        let userTrades = trades.filter(
          trade => trade.wallet.toLowerCase() === wallet.toLowerCase()
        )
        
        if (status) {
          userTrades = userTrades.filter(trade => trade.status === status)
        }
        
        return res.status(200).json({ 
          success: true, 
          trades: userTrades,
          count: userTrades.length 
        })
      }
      
      return res.status(200).json({ 
        success: true, 
        trades,
        count: trades.length 
      })
    }

    if (method === 'POST') {
      const { wallet, type, symbol, amount, price, side } = req.body
      
      if (!wallet || !type || !symbol || !amount || !price) {
        return res.status(400).json({ 
          success: false, 
          error: 'Missing required fields: wallet, type, symbol, amount, price' 
        })
      }

      const trades = readData('trades.json')
      const newTrade = {
        id: `trade_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        wallet: wallet.toLowerCase(),
        type,
        symbol: symbol.toLowerCase(),
        amount: parseFloat(amount),
        price: parseFloat(price),
        total: parseFloat(amount) * parseFloat(price),
        side: side || 'buy',
        status: 'pending',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }

      trades.push(newTrade)
      writeData('trades.json', trades)
      
      return res.status(201).json({ 
        success: true, 
        message: 'Trade created successfully',
        trade: newTrade 
      })
    }

    if (method === 'PUT') {
      const { id, status, executedPrice, executedAt } = req.body
      
      if (!id) {
        return res.status(400).json({ 
          success: false, 
          error: 'Trade ID is required' 
        })
      }

      const trades = readData('trades.json')
      const tradeIndex = trades.findIndex(trade => trade.id === id)
      
      if (tradeIndex === -1) {
        return res.status(404).json({ 
          success: false, 
          error: 'Trade not found' 
        })
      }

      // Update trade fields
      if (status !== undefined) trades[tradeIndex].status = status
      if (executedPrice !== undefined) {
        trades[tradeIndex].executedPrice = parseFloat(executedPrice)
        trades[tradeIndex].executedTotal = trades[tradeIndex].amount * parseFloat(executedPrice)
      }
      if (executedAt !== undefined) trades[tradeIndex].executedAt = executedAt
      trades[tradeIndex].updatedAt = new Date().toISOString()

      writeData('trades.json', trades)
      
      return res.status(200).json({ 
        success: true, 
        message: 'Trade updated successfully',
        trade: trades[tradeIndex] 
      })
    }

    if (method === 'DELETE') {
      const { id } = req.query
      
      if (!id) {
        return res.status(400).json({ 
          success: false, 
          error: 'Trade ID is required' 
        })
      }

      const trades = readData('trades.json')
      const tradeIndex = trades.findIndex(trade => trade.id === id)
      
      if (tradeIndex === -1) {
        return res.status(404).json({ 
          success: false, 
          error: 'Trade not found' 
        })
      }

      // Mark as cancelled instead of deleting
      trades[tradeIndex].status = 'cancelled'
      trades[tradeIndex].cancelledAt = new Date().toISOString()
      trades[tradeIndex].updatedAt = new Date().toISOString()
      
      writeData('trades.json', trades)
      
      return res.status(200).json({ 
        success: true, 
        message: 'Trade cancelled successfully',
        trade: trades[tradeIndex] 
      })
    }

    res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE'])
    return res.status(405).json({ 
      success: false, 
      error: `Method ${method} not allowed` 
    })

  } catch (error) {
    console.error('Error in /api/trades:', error)
    return res.status(500).json({ 
      success: false, 
      error: 'Internal server error',
      details: error.message 
    })
  }
}
