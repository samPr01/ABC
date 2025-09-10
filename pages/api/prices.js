import { readData, writeData } from '../../lib/jsonStorage'

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, error: 'Method not allowed' })
  }

  try {
    // Try to fetch from CoinGecko API
    const response = await fetch(
      'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=50&page=1&sparkline=false&price_change_percentage=24h'
    )

    if (response.ok) {
      const data = await response.json()
      const formattedPrices = data.map(coin => ({
        id: coin.id,
        symbol: coin.symbol,
        name: coin.name,
        current_price: coin.current_price,
        price_change_percentage_24h: coin.price_change_percentage_24h,
        market_cap: coin.market_cap,
        total_volume: coin.total_volume,
        image: coin.image
      }))

      // Cache the data
      writeData('prices.json', formattedPrices)

      return res.status(200).json({
        success: true,
        prices: formattedPrices,
        timestamp: new Date().toISOString()
      })
    }
  } catch (error) {
    console.error('CoinGecko API error:', error)
  }

  // Fallback to cached data or static data
  try {
    const cachedPrices = readData('prices.json')
    if (cachedPrices.length > 0) {
      return res.status(200).json({
        success: true,
        prices: cachedPrices,
        timestamp: new Date().toISOString(),
        fallback: true
      })
    }
  } catch (error) {
    console.error('Cache read error:', error)
  }

  // Final fallback to static data
  const fallbackPrices = [
    {
      id: 'bitcoin',
      symbol: 'btc',
      name: 'Bitcoin',
      current_price: 43250.50,
      price_change_percentage_24h: 2.45,
      market_cap: 847000000000,
      total_volume: 28500000000,
      image: 'https://assets.coingecko.com/coins/images/1/large/bitcoin.png'
    },
    {
      id: 'ethereum',
      symbol: 'eth',
      name: 'Ethereum',
      current_price: 2650.75,
      price_change_percentage_24h: -1.68,
      market_cap: 318000000000,
      total_volume: 15200000000,
      image: 'https://assets.coingecko.com/coins/images/279/large/ethereum.png'
    },
    {
      id: 'solana',
      symbol: 'sol',
      name: 'Solana',
      current_price: 197.01,
      price_change_percentage_24h: 3.24,
      market_cap: 92000000000,
      total_volume: 3200000000,
      image: 'https://assets.coingecko.com/coins/images/4128/large/solana.png'
    }
  ]

  return res.status(200).json({
    success: true,
    prices: fallbackPrices,
    timestamp: new Date().toISOString(),
    fallback: true
  })
}
