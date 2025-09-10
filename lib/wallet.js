import { ethers } from 'ethers'

let provider = null
let signer = null

export const getProvider = () => {
  if (typeof window !== 'undefined' && window.ethereum) {
    if (!provider) {
      provider = new ethers.BrowserProvider(window.ethereum)
    }
    return provider
  }
  return null
}

export const getSigner = async () => {
  const currentProvider = getProvider()
  if (currentProvider && !signer) {
    signer = await currentProvider.getSigner()
  }
  return signer
}

export const connectWallet = async () => {
  if (typeof window === 'undefined' || !window.ethereum) {
    throw new Error('MetaMask is not installed. Please install MetaMask browser extension.')
  }

  try {
    // Request account access
    const accounts = await window.ethereum.request({
      method: 'eth_requestAccounts'
    })

    if (accounts.length === 0) {
      throw new Error('No accounts found. Please unlock MetaMask.')
    }

    // Get the provider and signer
    provider = new ethers.BrowserProvider(window.ethereum)
    signer = await provider.getSigner()
    
    const address = await signer.getAddress()
    
    // Validate the address
    if (!ethers.isAddress(address)) {
      throw new Error('Invalid wallet address received')
    }

    return ethers.getAddress(address) // Return checksum address
  } catch (error) {
    console.error('Wallet connection error:', error)
    
    if (error.code === 4001) {
      throw new Error('User rejected the connection request')
    } else if (error.code === -32002) {
      throw new Error('Connection request already pending. Please check MetaMask.')
    } else {
      throw new Error(error.message || 'Failed to connect wallet')
    }
  }
}

export const disconnectWallet = () => {
  provider = null
  signer = null
  
  // Clear any stored wallet data
  if (typeof window !== 'undefined') {
    localStorage.removeItem('walletbase_userId')
    localStorage.removeItem('walletbase_walletAddress')
  }
}

export const getBalance = async (address) => {
  try {
    const currentProvider = getProvider()
    if (!currentProvider) {
      throw new Error('No provider available')
    }

    const balance = await currentProvider.getBalance(address)
    return ethers.formatEther(balance)
  } catch (error) {
    console.error('Error fetching balance:', error)
    throw error
  }
}

export const isWalletConnected = () => {
  return provider !== null && signer !== null
}

export const getCurrentAccount = async () => {
  try {
    if (typeof window === 'undefined' || !window.ethereum) {
      return null
    }

    const accounts = await window.ethereum.request({
      method: 'eth_accounts'
    })

    return accounts.length > 0 ? accounts[0] : null
  } catch (error) {
    console.error('Error getting current account:', error)
    return null
  }
}

// Listen for account changes
if (typeof window !== 'undefined' && window.ethereum) {
  window.ethereum.on('accountsChanged', (accounts) => {
    if (accounts.length === 0) {
      disconnectWallet()
    } else {
      // Account changed, might need to update the app state
      console.log('Account changed to:', accounts[0])
    }
  })

  window.ethereum.on('chainChanged', (chainId) => {
    // Handle chain changes
    console.log('Chain changed to:', chainId)
    // Might want to reload the page or update the provider
    window.location.reload()
  })
}
