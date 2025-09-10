import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Script from 'next/script';
import dynamic from 'next/dynamic';

const TradingViewWidget = dynamic(() => import('../../components/TradingViewWidget'), {
  ssr: false
});

export default function TradePage() {
  const router = useRouter();
  const { symbol } = router.query;
  
  const [user, setUser] = useState(null);
  const [userTrades, setUserTrades] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [balance, setBalance] = useState(0);
  
  // Trade form state
  const [amount, setAmount] = useState('');
  const [duration, setDuration] = useState(60);
  const [userWallet, setUserWallet] = useState('');

  // Duration options for dropdown
  const durationOptions = [
    { value: 60, label: '60s' },
    { value: 120, label: '120s' },
    { value: 180, label: '180s' },
    { value: 300, label: '300s' }
  ];

  useEffect(() => {
    if (symbol) {
      // Get wallet from localStorage or prompt user
      const wallet = localStorage.getItem('userWallet');
      if (wallet) {
        setUserWallet(wallet);
      } else {
        // Prompt for wallet if not found
        const inputWallet = prompt('Please enter your wallet address:');
        if (inputWallet) {
          localStorage.setItem('userWallet', inputWallet);
          setUserWallet(inputWallet);
        }
      }
    }
  }, [symbol]);

  useEffect(() => {
    if (userWallet) {
      fetchUserData(userWallet).then((data) => {
        if (data?.user) {
          setBalance(data.user.balance);
        }
      });
    }
  }, [userWallet]);

  const fetchUserData = async (wallet) => {
    setLoading(true);
    try {
      // Fetch user data
      const res = await fetch(`/api/users?wallet=${wallet}`);
      if (!res.ok) throw new Error("Failed to fetch user data");
      const userData = await res.json();
      setUser(userData.user);
      
      // Fetch user trades
      const tradesResponse = await fetch(`/api/trades?wallet=${wallet}`);
      if (tradesResponse.ok) {
        const tradesData = await tradesResponse.json();
        setUserTrades(tradesData.trades || []);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      setMessage('Error loading data');
    } finally {
      setLoading(false);
    }
  };

  const handleTrade = async (direction) => {
    if (!amount || !userWallet) {
      setMessage('Please enter amount and wallet');
      return;
    }

    if (!user || parseFloat(amount) > user.balance) {
      setMessage('Insufficient balance');
      return;
    }

    try {
      setLoading(true);
      setMessage('');
      
      const response = await fetch('/api/trades', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          wallet: userWallet,
          asset: symbol,
          amount: parseFloat(amount),
          direction,
          duration: duration,
          expectedReturn: parseFloat(amount) * 1.8 // 80% return
        })
      });

      if (response.ok) {
        setMessage(`Trade placed successfully! Direction: ${direction}`);
        setAmount('');
        // Refresh data
        await fetchUserData(userWallet);
      } else {
        const errorData = await response.json();
        setMessage(errorData.error || 'Failed to place trade');
      }
    } catch (error) {
      console.error('Error placing trade:', error);
      setMessage('Error placing trade');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  const formatWallet = (wallet) => {
    return `${wallet.slice(0, 6)}...${wallet.slice(-4)}`;
  };

  const activeTrades = userTrades.filter(trade => trade.status === 'pending');
  const pastTrades = userTrades.filter(trade => trade.status !== 'pending');

  if (!symbol) {
    return <div className="min-h-screen bg-gray-900 flex items-center justify-center">
      <div className="text-white">Loading...</div>
    </div>;
  }

  return (
    <>
      <Head>
        <title>Trade {symbol.toUpperCase()} - Wallet Trading</title>
      </Head>
      <Script src="https://s3.tradingview.com/tv.js" strategy="beforeInteractive" />
      
      <div className="min-h-screen bg-gray-900 text-white">
        {/* Header */}
        <div className="bg-gray-800 border-b border-gray-700 px-6 py-4">
          <div className="max-w-7xl mx-auto flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => router.back()}
                className="text-gray-400 hover:text-white transition-colors"
              >
                ← Back
              </button>
              <h1 className="text-2xl font-bold">Trade {symbol.toUpperCase()}</h1>
            </div>
            <div className="flex items-center space-x-4">
              {user && (
                <>
                  <div className="text-sm text-gray-400">
                    Wallet: {formatWallet(user.wallet)}
                  </div>
                  <div className="text-lg font-semibold text-green-400">
                    Balance: ${user.balance.toFixed(2)}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {message && (
          <div className={`mx-6 mt-4 p-4 rounded-md ${
            message.includes('Error') || message.includes('Insufficient') 
              ? 'bg-red-900 text-red-200 border border-red-700' 
              : 'bg-green-900 text-green-200 border border-green-700'
          }`}>
            {message}
          </div>
        )}

        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Chart Section */}
            <div className="lg:col-span-2">
              <div className="bg-gray-800 rounded-lg p-6">
                <h2 className="text-xl font-semibold mb-4">{symbol.toUpperCase()} Chart</h2>
                <TradingViewWidget symbol={symbol} />
              </div>
            </div>

            {/* Trade Form */}
            <div className="lg:col-span-1">
              <div className="bg-gray-800 rounded-lg p-6">
                <h2 className="text-xl font-semibold mb-4">Place Trade</h2>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Amount ($)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0.01"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Enter amount"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Trade Duration
                    </label>
                    <select
                      value={duration}
                      onChange={(e) => setDuration(Number(e.target.value))}
                      className="w-full p-2 rounded bg-gray-700 text-white"
                    >
                      <option value={60}>60s</option>
                      <option value={120}>120s</option>
                      <option value={180}>180s</option>
                      <option value={300}>300s</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-4">
                    <button
                      onClick={() => handleTrade('up')}
                      disabled={loading || !user}
                      className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-4 rounded-md disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      ↗ UP
                    </button>
                    <button
                      onClick={() => handleTrade('down')}
                      disabled={loading || !user}
                      className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-3 px-4 rounded-md disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      ↘ DOWN
                    </button>
                  </div>

                  {amount && (
                    <div className="mt-4 p-3 bg-gray-700 rounded-md text-sm">
                      <div className="flex justify-between">
                        <span>Investment:</span>
                        <span>${parseFloat(amount || 0).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Potential Return:</span>
                        <span className="text-green-400">
                          ${(parseFloat(amount || 0) * 1.8).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Active Trades */}
          <div className="mt-8 bg-gray-800 rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-4">Active Trades ({activeTrades.length})</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-700">
                    <th className="text-left py-3 px-4">Asset</th>
                    <th className="text-left py-3 px-4">Amount</th>
                    <th className="text-left py-3 px-4">Direction</th>
                    <th className="text-left py-3 px-4">Duration</th>
                    <th className="text-left py-3 px-4">Expected Return</th>
                    <th className="text-left py-3 px-4">Created</th>
                    <th className="text-left py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {activeTrades.map((trade) => (
                    <tr key={trade.tradeId} className="border-b border-gray-700">
                      <td className="py-3 px-4 font-semibold">{trade.asset}</td>
                      <td className="py-3 px-4">${trade.amount.toFixed(2)}</td>
                      <td className="py-3 px-4">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          trade.direction === 'up' 
                            ? 'bg-green-900 text-green-200' 
                            : 'bg-red-900 text-red-200'
                        }`}>
                          {trade.direction.toUpperCase()}
                        </span>
                      </td>
                      <td className="py-3 px-4">{trade.duration}s</td>
                      <td className="py-3 px-4 text-green-400">${trade.expectedReturn.toFixed(2)}</td>
                      <td className="py-3 px-4 text-gray-400">{formatDate(trade.createdAt)}</td>
                      <td className="py-3 px-4">
                        <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-yellow-900 text-yellow-200">
                          PENDING
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {activeTrades.length === 0 && (
                <div className="text-center py-8 text-gray-400">
                  No active trades
                </div>
              )}
            </div>
          </div>

          {/* Past Trades */}
          <div className="mt-8 bg-gray-800 rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-4">Trade History ({pastTrades.length})</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-700">
                    <th className="text-left py-3 px-4">Asset</th>
                    <th className="text-left py-3 px-4">Amount</th>
                    <th className="text-left py-3 px-4">Direction</th>
                    <th className="text-left py-3 px-4">Duration</th>
                    <th className="text-left py-3 px-4">Return</th>
                    <th className="text-left py-3 px-4">Created</th>
                    <th className="text-left py-3 px-4">Resolved</th>
                    <th className="text-left py-3 px-4">Result</th>
                  </tr>
                </thead>
                <tbody>
                  {pastTrades.map((trade) => (
                    <tr key={trade.tradeId} className="border-b border-gray-700">
                      <td className="py-3 px-4 font-semibold">{trade.asset}</td>
                      <td className="py-3 px-4">${trade.amount.toFixed(2)}</td>
                      <td className="py-3 px-4">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          trade.direction === 'up' 
                            ? 'bg-green-900 text-green-200' 
                            : 'bg-red-900 text-red-200'
                        }`}>
                          {trade.direction.toUpperCase()}
                        </span>
                      </td>
                      <td className="py-3 px-4">{trade.duration}s</td>
                      <td className="py-3 px-4">
                        {trade.status === 'won' ? (
                          <span className="text-green-400">+${trade.expectedReturn.toFixed(2)}</span>
                        ) : (
                          <span className="text-red-400">-${trade.amount.toFixed(2)}</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-gray-400">{formatDate(trade.createdAt)}</td>
                      <td className="py-3 px-4 text-gray-400">
                        {trade.resolvedAt ? formatDate(trade.resolvedAt) : 'N/A'}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          trade.status === 'won' 
                            ? 'bg-green-900 text-green-200' 
                            : 'bg-red-900 text-red-200'
                        }`}>
                          {trade.status.toUpperCase()}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {pastTrades.length === 0 && (
                <div className="text-center py-8 text-gray-400">
                  No trade history
                </div>
              )}
            </div>
          </div>
        </div>

        {loading && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-gray-800 p-6 rounded-lg">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-400 mx-auto"></div>
              <p className="mt-2 text-gray-300">Processing...</p>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

