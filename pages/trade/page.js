'use client'

import { useEffect, useState } from 'react'
import QRCode from 'qrcode.react'
import styles from './page.module.css'

export default function Dashboard() {
  const [mounted, setMounted] = useState(false)
  const [portfolioValue, setPortfolioValue] = useState(0)
  const [pnl, setPnl] = useState(0)
  const [roi, setRoi] = useState(0)
  const [prices, setPrices] = useState([])
  const [loading, setLoading] = useState(true)

  // Load crypto prices (from CoinGecko directly for MVP)
  useEffect(() => {
    setMounted(true)
    const fetchPrices = async () => {
      try {
        const res = await fetch(
          'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=bitcoin,ethereum,tether'
        )
        const data = await res.json()
        setPrices(data)
      } catch (err) {
        console.error('Error fetching prices:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchPrices()
  }, [])

  // Handle deposit (copy address, show QR)
  const depositAddresses = {
    BTC: process.env.NEXT_PUBLIC_BTC_ADDRESS,
    ETH: process.env.NEXT_PUBLIC_ETH_ADDRESS,
    USDT: process.env.NEXT_PUBLIC_USDT_ADDRESS,
  }

  const handleCopy = (address) => {
    navigator.clipboard.writeText(address)
    alert('Copied: ' + address)
  }

  // Handle withdraw (MVP → just save to localStorage/JSON later)
  const handleWithdraw = (token, address, amount) => {
    if (!token || !address || !amount) {
      alert('All fields required')
      return
    }
    // Save locally (in real backend, save to FS_DATA_DIR JSON)
    const withdrawals = JSON.parse(localStorage.getItem('withdrawals') || '[]')
    withdrawals.push({ token, address, amount, date: new Date() })
    localStorage.setItem('withdrawals', JSON.stringify(withdrawals))
    alert(`Withdrawal request submitted: ${amount} ${token} → ${address}`)
  }

  return (
    <main className={styles.page}>
      <section className={styles.main}>
        <h1>WalletBase Dashboard</h1>

        {/* ✅ Portfolio Section */}
        <div>
          <h3>Total Portfolio Value</h3>
          <p>{mounted ? `$${portfolioValue.toFixed(2)}` : '...'}</p>
          <p>
            P&L:{' '}
            {mounted ? (
              <span style={{ color: pnl >= 0 ? 'green' : 'red' }}>
                {pnl >= 0 ? '+' : ''}
                {pnl.toFixed(2)}
              </span>
            ) : (
              '...'
            )}
          </p>
          <p>ROI: {mounted ? `${roi.toFixed(2)}%` : '...'}</p>
        </div>

        {/* ✅ Deposit Section */}
        <div>
          <h2>Deposit</h2>
          {Object.entries(depositAddresses).map(([token, address]) => (
            <div key={token} style={{ marginBottom: '20px' }}>
              <h4>{token} Address</h4>
              <p>{address}</p>
              <button onClick={() => handleCopy(address)}>Copy</button>
              <QRCode value={address} size={128} />
            </div>
          ))}
        </div>

        {/* ✅ Withdraw Section */}
        <div>
          <h2>Withdraw</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              const token = e.target.token.value
              const addr = e.target.address.value
              const amt = e.target.amount.value
              handleWithdraw(token, addr, amt)
              e.target.reset()
            }}
          >
            <select name="token">
              <option value="BTC">BTC</option>
              <option value="ETH">ETH</option>
              <option value="USDT">USDT</option>
            </select>
            <input name="address" placeholder="Destination address" />
            <input name="amount" type="number" placeholder="Amount" />
            <button type="submit">Request Withdrawal</button>
          </form>
        </div>

        {/* ✅ Market Section */}
        <div>
          <h2>Live Market</h2>
          {loading ? (
            <p>Loading...</p>
          ) : (
            prices.map((coin) => (
              <div key={coin.id}>
                <strong>{coin.name}</strong>: ${coin.current_price.toLocaleString()}{' '}
                ({coin.price_change_percentage_24h.toFixed(2)}%)
              </div>
            ))
          )}
        </div>
      </section>
    </main>
  )
}
