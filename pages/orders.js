'use client'

import styles from '../styles/Orders.module.css'
import { useState, useEffect } from 'react'
import { useUser } from '../src/contexts/UserContext'
import Navigation from '../src/components/Navigation'
import { connectWallet, disconnectWallet } from '../lib/wallet'

export default function OrdersPage() {
  const { walletAddress, setWalletAddress } = useUser()
  const [isConnecting, setIsConnecting] = useState(false)
  const [currentTime, setCurrentTime] = useState(new Date())
  const [activeTab, setActiveTab] = useState('active') // 'active', 'history', 'pending'
  const [orders, setOrders] = useState({
    active: [],
    history: [],
    pending: [],
  })

  // Update time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  // ✅ Fetch orders when walletAddress changes
  useEffect(() => {
    if (!walletAddress) return

    const fetchOrders = async () => {
      try {
        const res = await fetch(`/api/trades?wallet=${walletAddress}`)
        if (res.ok) {
          const data = await res.json()
          const trades = data.trades || []
          setOrders({
            active: trades.filter((o) => o.status === 'pending' || o.status === 'active'),
            pending: trades.filter((o) => o.status === 'pending'),
            history: trades.filter((o) =>
              ['completed', 'executed', 'cancelled'].includes(o.status)
            ),
          })
        }
      } catch (err) {
        console.error('Error fetching orders:', err)
      }
    }

    fetchOrders()
  }, [walletAddress])

  // ✅ Connect wallet
  const handleConnect = async () => {
    if (isConnecting) return
    setIsConnecting(true)
    try {
      const address = await connectWallet()
      setWalletAddress(address)
    } catch (error) {
      console.error('Wallet connection failed:', error)
      alert(error.message || 'Connection failed')
    } finally {
      setIsConnecting(false)
    }
  }

  // ✅ Disconnect wallet
  const handleDisconnect = () => {
    disconnectWallet()
    setWalletAddress(null)
    setOrders({ active: [], history: [], pending: [] })
  }

  // ✅ Cancel order (API call)
  const handleCancelOrder = async (orderId) => {
    if (!confirm('Are you sure you want to cancel this order?')) return
    try {
      const res = await fetch(`/api/trades?id=${orderId}`, { method: 'DELETE' })
      if (res.ok) {
        const updated = await res.json()
        setOrders((prev) => ({
          ...prev,
          active: prev.active.filter((o) => o.id !== orderId),
          pending: prev.pending.filter((o) => o.id !== orderId),
          history: [...prev.history, updated.trade],
        }))
        alert('Order cancelled successfully')
      } else {
        alert('Failed to cancel order')
      }
    } catch (err) {
      console.error('Cancel failed:', err)
      alert('Error cancelling order')
    }
  }

  // Helpers
  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
      case 'executed':
        return styles.completed
      case 'pending':
        return styles.pending
      case 'cancelled':
        return styles.cancelled
      default:
        return styles.pending
    }
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const allOrders = [...orders.active, ...orders.pending, ...orders.history]
  const stats = {
    total: allOrders.length,
    completed: allOrders.filter((o) => ['completed', 'executed'].includes(o.status)).length,
    pending: allOrders.filter((o) => o.status === 'pending').length,
    cancelled: allOrders.filter((o) => o.status === 'cancelled').length,
  }

  return (
    <main className={styles.container}>
      <Navigation />

      {/* Header */}
      <section className={styles.ordersOverview}>
        <h2>Orders Overview</h2>
        <div className={styles.statsGrid}>
          <div>Total Orders: {stats.total}</div>
          <div>Completed: {stats.completed}</div>
          <div>Pending: {stats.pending}</div>
          <div>Cancelled: {stats.cancelled}</div>
        </div>
      </section>

      {/* Tabs */}
      <section className={styles.ordersSection}>
        <div className={styles.tabContainer}>
          <button onClick={() => setActiveTab('active')}>
            Active ({orders.active.length})
          </button>
          <button onClick={() => setActiveTab('pending')}>
            Pending ({orders.pending.length})
          </button>
          <button onClick={() => setActiveTab('history')}>
            History ({orders.history.length})
          </button>
        </div>

        {/* Orders Table */}
        <div className={styles.ordersTable}>
          {orders[activeTab].length === 0 ? (
            <p>No {activeTab} orders</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Type</th>
                  <th>Symbol</th>
                  <th>Amount</th>
                  <th>Price</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders[activeTab].map((order) => (
                  <tr key={order.id}>
                    <td>{order.id}</td>
                    <td>{order.type}</td>
                    <td>{order.symbol}</td>
                    <td>{order.amount}</td>
                    <td>${order.price}</td>
                    <td>${order.total}</td>
                    <td className={getStatusColor(order.status)}>
                      {order.status}
                    </td>
                    <td>{formatDate(order.date)}</td>
                    <td>
                      {order.status === 'pending' && (
                        <button onClick={() => handleCancelOrder(order.id)}>
                          Cancel
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </main>
  )
}
