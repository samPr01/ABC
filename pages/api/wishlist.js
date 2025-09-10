import { readData, writeData } from '../../lib/jsonStorage'

export default function handler(req, res) {
  const { method } = req

  try {
    if (method === 'GET') {
      const { wallet } = req.query
      const wishlist = readData('wishlist.json')
      
      if (wallet) {
        const userWishlist = wishlist.filter(item => 
          item.wallet.toLowerCase() === wallet.toLowerCase()
        )
        return res.status(200).json({ 
          success: true, 
          wishlist: userWishlist,
          count: userWishlist.length 
        })
      }
      
      return res.status(200).json({ 
        success: true, 
        wishlist,
        count: wishlist.length 
      })
    }

    if (method === 'POST') {
      const { wallet, symbol, name, price, image } = req.body
      
      if (!wallet || !symbol) {
        return res.status(400).json({ 
          success: false, 
          error: 'Wallet address and symbol are required' 
        })
      }

      const wishlist = readData('wishlist.json')
      
      // Check if item already exists in user's wishlist
      const existingItem = wishlist.find(item => 
        item.wallet.toLowerCase() === wallet.toLowerCase() && 
        item.symbol.toLowerCase() === symbol.toLowerCase()
      )
      
      if (existingItem) {
        return res.status(200).json({ 
          success: true, 
          message: 'Item already in wishlist',
          item: existingItem 
        })
      }

      const newItem = {
        id: `wishlist_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        wallet: wallet.toLowerCase(),
        symbol: symbol.toLowerCase(),
        name: name || symbol.toUpperCase(),
        price: price || 0,
        image: image || '',
        addedAt: new Date().toISOString()
      }

      wishlist.push(newItem)
      writeData('wishlist.json', wishlist)

      return res.status(201).json({ 
        success: true, 
        message: 'Item added to wishlist',
        item: newItem 
      })
    }

    if (method === 'DELETE') {
      const { wallet, symbol, id } = req.body
      
      if (!wallet || (!symbol && !id)) {
        return res.status(400).json({ 
          success: false, 
          error: 'Wallet address and (symbol or id) are required' 
        })
      }

      const wishlist = readData('wishlist.json')
      let itemIndex = -1
      
      if (id) {
        itemIndex = wishlist.findIndex(item => 
          item.id === id && item.wallet.toLowerCase() === wallet.toLowerCase()
        )
      } else {
        itemIndex = wishlist.findIndex(item => 
          item.wallet.toLowerCase() === wallet.toLowerCase() && 
          item.symbol.toLowerCase() === symbol.toLowerCase()
        )
      }
      
      if (itemIndex === -1) {
        return res.status(404).json({ 
          success: false, 
          error: 'Item not found in wishlist' 
        })
      }

      const removedItem = wishlist.splice(itemIndex, 1)[0]
      writeData('wishlist.json', wishlist)

      return res.status(200).json({ 
        success: true, 
        message: 'Item removed from wishlist',
        item: removedItem 
      })
    }

    if (method === 'PUT') {
      const { wallet, id, symbol, name, price, image } = req.body
      
      if (!wallet || !id) {
        return res.status(400).json({ 
          success: false, 
          error: 'Wallet address and item id are required' 
        })
      }

      const wishlist = readData('wishlist.json')
      const itemIndex = wishlist.findIndex(item => 
        item.id === id && item.wallet.toLowerCase() === wallet.toLowerCase()
      )
      
      if (itemIndex === -1) {
        return res.status(404).json({ 
          success: false, 
          error: 'Item not found in wishlist' 
        })
      }

      // Update fields if provided
      if (symbol !== undefined) wishlist[itemIndex].symbol = symbol.toLowerCase()
      if (name !== undefined) wishlist[itemIndex].name = name
      if (price !== undefined) wishlist[itemIndex].price = price
      if (image !== undefined) wishlist[itemIndex].image = image
      wishlist[itemIndex].updatedAt = new Date().toISOString()

      writeData('wishlist.json', wishlist)

      return res.status(200).json({ 
        success: true, 
        message: 'Wishlist item updated',
        item: wishlist[itemIndex] 
      })
    }

    res.setHeader('Allow', ['GET', 'POST', 'DELETE', 'PUT'])
    return res.status(405).json({ 
      success: false, 
      error: `Method ${method} not allowed` 
    })

  } catch (error) {
    console.error('Error in /api/wishlist:', error)
    return res.status(500).json({ 
      success: false, 
      error: 'Internal server error',
      details: error.message 
    })
  }
}
