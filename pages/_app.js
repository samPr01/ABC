import '../styles/globals.css'
import { createConfig, http, WagmiProvider } from 'wagmi'
import { mainnet } from 'wagmi/chains'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createWeb3Modal } from '@web3modal/wagmi/react'
import { UserProvider } from '../src/contexts/UserContext'
import Navigation from '../src/components/Navigation'

// ✅ wagmi config
const config = createConfig({
  chains: [mainnet],
  transports: {
    [mainnet.id]: http(),
  },
})

// ✅ react-query client
const queryClient = new QueryClient()

// ✅ setup Web3Modal
createWeb3Modal({
  wagmiConfig: config,
  projectId: process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID, // put this in .env.local
  themeMode: 'dark',
  themeVariables: {
    '--w3m-accent': '#3b82f6', // Tailwind blue-500
  },
})

function MyApp({ Component, pageProps }) {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <UserProvider>
          <Navigation />
          <Component {...pageProps} />
        </UserProvider>
      </QueryClientProvider>
    </WagmiProvider>
  )
}

export default MyApp
