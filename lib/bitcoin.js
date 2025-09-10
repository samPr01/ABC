// Bitcoin utility functions
export const isValidBTCAddress = (address) => {
  if (!address || typeof address !== 'string') {
    return false
  }
  
  // Basic Bitcoin address validation
  // Legacy addresses (P2PKH): start with 1
  // Script addresses (P2SH): start with 3
  // Bech32 addresses (P2WPKH/P2WSH): start with bc1
  const btcAddressRegex = /^[13][a-km-zA-HJ-NP-Z1-9]{25,34}$|^bc1[a-z0-9]{39,59}$/
  
  return btcAddressRegex.test(address)
}

export const fetchBTCBalance = async (address) => {
  try {
    if (!isValidBTCAddress(address)) {
      throw new Error('Invalid Bitcoin address')
    }

    // For demo purposes, return a mock balance
    // In a real application, you would use a Bitcoin API like BlockCypher, Blockchain.info, etc.
    const mockBalance = Math.random() * 0.1 // Random balance between 0 and 0.1 BTC
    
    return mockBalance
  } catch (error) {
    console.error('Error fetching BTC balance:', error)
    throw error
  }
}

export const getBTCPrice = async () => {
  try {
    // Fetch BTC price from a public API
    const response = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd')
    const data = await response.json()
    
    return data.bitcoin?.usd || 0
  } catch (error) {
    console.error('Error fetching BTC price:', error)
    // Return a fallback price
    return 43250.50
  }
}

export const formatBTCAmount = (amount) => {
  if (typeof amount !== 'number') {
    return '0.00000000'
  }
  
  return amount.toFixed(8)
}

export const convertBTCToUSD = (btcAmount, btcPrice) => {
  if (typeof btcAmount !== 'number' || typeof btcPrice !== 'number') {
    return 0
  }
  
  return btcAmount * btcPrice
}
