import React from 'react'
import WalletConnect from './components/WalletConnect'

export default function App() {
  return (
    <div className="app-root">
      <header className="app-header">
        <h1>React MetaMask Wallet</h1>
        <p className="subtitle">Connect your MetaMask wallet to view your Ethereum balance and network information</p>
      </header>

      <main>
        <WalletConnect />
      </main>

      <footer className="app-footer">
        <p>Built with ❤️ & ethers.js | Secure Web3 Integration</p>
      </footer>
    </div>
  )
}