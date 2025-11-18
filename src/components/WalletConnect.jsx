import React, { useEffect, useState, useCallback } from 'react'
import { ethers } from 'ethers'
import TransactionHistory from './TransactionHistory'

export default function WalletConnect() {
  const [provider, setProvider] = useState(null)
  const [account, setAccount] = useState(null)
  const [balance, setBalance] = useState(null)
  const [network, setNetwork] = useState(null)
  const [error, setError] = useState(null)
  const [isLoading, setIsLoading] = useState(false)

  // Check for injected provider
  useEffect(() => {
    if (window.ethereum) {
      const p = new ethers.BrowserProvider(window.ethereum)
      setProvider(p)
    }
  }, [])

  const requestAccount = useCallback(async () => {
    setError(null)
    setIsLoading(true)
    try {
      if (!window.ethereum) throw new Error('MetaMask is not installed')
      // This will prompt MetaMask to connect
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' })
      if (accounts.length > 0) setAccount(ethers.getAddress(accounts[0]))
    } catch (err) {
      setError(err.message || String(err))
    } finally {
      setIsLoading(false)
    }
  }, [])

  const disconnectWallet = useCallback(() => {
    setAccount(null)
    setBalance(null)
    setNetwork(null)
    setError(null)
  }, [])

  const fetchBalance = useCallback(async (accountAddress) => {
    try {
      if (!provider) return
      // Using provider.getBalance which returns BigInt in ethers v6
      const bal = await provider.getBalance(accountAddress)
      // Convert Wei (BigInt) to Ether string
      const ethString = ethers.formatEther(bal)
      setBalance(Number(ethString))
    } catch (err) {
      setError(err.message || String(err))
    }
  }, [provider])

  const fetchNetwork = useCallback(async () => {
    try {
      if (!provider) return
      const net = await provider.getNetwork()
      setNetwork(net)
    } catch (err) {
      // ignore
    }
  }, [provider])

  const copyToClipboard = useCallback((text) => {
    navigator.clipboard.writeText(text).then(() => {
      // Success feedback could be added here
    }).catch(err => {
      console.error('Failed to copy: ', err)
    })
  }, [])

  // When account changes (e.g., after connecting)
  useEffect(() => {
    if (!account) return
    fetchBalance(account)
  }, [account, fetchBalance])

  // When provider is ready, subscribe to events
  useEffect(() => {
    if (!window.ethereum) return

    const handleAccountsChanged = (accounts) => {
      if (accounts.length === 0) {
        setAccount(null)
        setBalance(null)
      } else {
        setAccount(ethers.getAddress(accounts[0]))
      }
    }

    const handleChainChanged = (chainId) => {
      // reload balances/network on chain change
      fetchNetwork()
      if (account) fetchBalance(account)
    }

    window.ethereum.on && window.ethereum.on('accountsChanged', handleAccountsChanged)
    window.ethereum.on && window.ethereum.on('chainChanged', handleChainChanged)

    // cleanup
    return () => {
      window.ethereum.removeListener && window.ethereum.removeListener('accountsChanged', handleAccountsChanged)
      window.ethereum.removeListener && window.ethereum.removeListener('chainChanged', handleChainChanged)
    }
  }, [account, fetchBalance, fetchNetwork])

  // Connect button handler
  const handleConnect = async () => {
    await requestAccount()
    await fetchNetwork()
  }

  // Manual refresh
  const handleRefresh = async () => {
    if (!account) return
    setIsLoading(true)
    try {
      await fetchBalance(account)
      await fetchNetwork()
    } finally {
      setIsLoading(false)
    }
  }

  // Format account address for display
  const formatAddress = (address) => {
    if (!address) return '- - -'
    return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`
  }

  return (
    <div className="wallet-card">
      <div className="wallet-row">
        <div>
          <strong>MetaMask Provider:</strong>
          <span style={{ marginLeft: 8 }}>{window.ethereum ? 'Available' : 'Not found'}</span>
        </div>
      </div>

      <div className="wallet-row">
        {!account ? (
          <button onClick={handleConnect} className="btn" disabled={isLoading}>
            {isLoading ? 'Connecting...' : 'Connect MetaMask'}
          </button>
        ) : (
          <>
            <button onClick={handleRefresh} className="btn secondary" disabled={isLoading}>
              {isLoading ? 'Refreshing...' : 'Refresh'}
            </button>
            <button onClick={disconnectWallet} className="btn secondary">
              Disconnect
            </button>
          </>
        )}
      </div>

      {error && <p className="error">Error: {error}</p>}

      <div className="wallet-info">
        <div className="info-item">
          <label>Account</label>
          <div className="mono">
            {account ? (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>{formatAddress(account)}</span>
                <button
                  onClick={() => copyToClipboard(account)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--text-secondary)',
                    cursor: 'pointer',
                    fontSize: '0.8rem'
                  }}
                  title="Copy to clipboard"
                >
                  📋
                </button>
              </div>
            ) : '- - -'}
          </div>
        </div>

        <div className="info-item">
          <label>Balance (ETH)</label>
          <div className="mono">
            {balance === null ? '- - -' : Number(balance).toFixed(6)}
            {balance !== null && <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginLeft: '4px' }}>ETH</span>}
          </div>
        </div>

        <div className="info-item">
          <label>Network</label>
          <div className="mono">{network ? `${network.name} (${network.chainId})` : '- - -'}</div>
        </div>
      </div>

      <TransactionHistory account={account} provider={provider} />

      <div className="help">
        <p>
          {account
            ? 'Your wallet is connected. You can refresh to update your balance or disconnect at any time.'
            : 'Tip: Open MetaMask, accept the connection prompt. If MetaMask is not installed, install it from the official website and refresh.'}
        </p>
      </div>
    </div>
  )
}