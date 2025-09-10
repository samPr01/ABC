// WalletConnect Configuration
// You can get a free project ID from https://cloud.walletconnect.com/

// Get the current domain for metadata
const getCurrentDomain = () => {
  if (typeof window !== 'undefined') {
    return window.location.origin;
  }
  return 'https://wewallet.vercel.app'; // fallback
};

export const WALLETCONNECT_CONFIG = {
  // ✅ Project ID must be a string
  // Replace this with your ENV variable for safety
  projectId: process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID || "97af52d36ec7505166c1402752126353",

  // ✅ Custom metadata
  metadata: {
    name: "WalletBase",
    description: "Decentralized Trading Platform",
    url: getCurrentDomain(),
    icons: [`${getCurrentDomain()}/favicon.ico`],
  },

  // ✅ Chains (Ethereum Mainnet here)
  chains: [1],

  // ✅ RPC Map (reliable public RPC)
  rpcMap: {
    1: "https://ethereum.publicnode.com",
  },
};

// ✅ Helper function to get WalletConnect configuration
export const getWalletConnectConfig = () => ({
  projectId: WALLETCONNECT_CONFIG.projectId,
  metadata: WALLETCONNECT_CONFIG.metadata,
  chains: WALLETCONNECT_CONFIG.chains,
  rpcMap: WALLETCONNECT_CONFIG.rpcMap,
});
