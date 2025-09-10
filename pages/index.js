import { useAccount, useDisconnect } from 'wagmi'
import { useWeb3Modal } from '@web3modal/wagmi/react'

export default function HomePage() {
  const { address, isConnected } = useAccount()
  const { disconnect } = useDisconnect()
  const { open } = useWeb3Modal() // ✅ control modal

  const shortenAddress = (addr) =>
    `${addr.slice(0, 6)}...${addr.slice(-4)}`

  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-gray-900 text-white">
      <h1 className="text-4xl font-bold mb-6">WalletBase</h1>

      {!isConnected ? (
        <button
          onClick={() => open()}
          className="px-6 py-3 bg-blue-600 hover:bg-blue-700 rounded-lg"
        >
          Connect Wallet
        </button>
      ) : (
        <div className="text-center">
          <p className="mb-4">✅ Connected</p>
          <p className="font-mono text-green-400">
            {shortenAddress(address)}
          </p>
          <button
            onClick={() => disconnect()}
            className="mt-4 px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg"
          >
            Disconnect
          </button>
        </div>
      )}
    </main>
  )
}
