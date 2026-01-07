# Ethereum Document Registry dApp 📜✍️

A decentralized application (dApp) for **signing, storing, and verifying document proofs** on the Ethereum blockchain.

Built with **Next.js**, **Ethers.js**, **Foundry (Anvil)**, and **Radix UI**.

## 🚀 Features

- **Document Hashing**: Automatically calculates Keccak-256 hash of uploaded files.
- **Digital Signing**: Sign document hashes using your Ethereum wallet (MetaMask / Local Anvil Wallet).
- **Blockchain Storage**: Store the document hash, signature, and timestamp on-chain ensuring immutability.
- **Verification**: Verify if a document is authentic and signed by the claimed owner.
- **History**: View a complete list of all stored documents on the contract.
- **Real-time Notifications**: Toast notifications when new documents are stored on-chain.

## 🛠️ Tech Stack

- **Frontend**: Next.js 16 (React), TypeScript
- **Styling**: Radix UI Themes
- **Blockchain Interaction**: Ethers.js v6
- **Smart Contract**: Solidity (Foundry framework)
- **Local Network**: Anvil

## 📋 Prerequisites

- **Node.js** (v18+)
- **Foundry** (for Anvil and deploying contracts). Install via:
  ```bash
  curl -L https://foundry.paradigm.xyz | bash
  foundryup
  ```

## ⚙️ Setup Instructions

### 1. Smart Contract Setup

Open a terminal in the root directory:

```bash
# Navigate to contract directory
cd docu-sign

# Start local blockchain node
anvil
```

Keep this terminal running. Anvil will listen on `http://localhost:8545`.

In a **new terminal**, deploy the smart contract:

```bash
cd docu-sign

# Deploy script (uses Account 0 from Anvil default wallet)
forge script script/Deploy.s.sol --rpc-url http://localhost:8545 --broadcast --private-key 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80
```

Copy the **Contract Address** from the output (or check `broadcast/Deploy.s.sol/31337/run-latest.json`).

### 2. Frontend Setup

Navigate to the frontend directory:

```bash
cd fe-docu-sign

# Install dependencies
npm install
```

### 3. Environment Configuration

Create or update the `.env` file in `fe-docu-sign/` with the following:

```env
# Address of your deployed contract (update this every time you re-deploy)
NEXT_PUBLIC_CONTRACT_ADDRESS=0x5FbDB2315678afecb367f032d93F642f64180aa3

# Local Anvil RPC URL
NEXT_PUBLIC_RPC_URL=http://localhost:8545

# Chain ID for Anvil
NEXT_PUBLIC_CHAIN_ID=31337

# Mnemonic for default Anvil wallets (optional, used for context)
NEXT_PUBLIC_MNEMONIC="test test test test test test test test test test test junk"
```

### 4. Run Application

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🧪 Usage

1.  **Connect Wallet**: Click the button in the top right. Select "Wallet 0" (it has 10,000 ETH for testing).
2.  **Upload**: Go to "Upload & Sign". Select a file.
3.  **Sign & Store**: Click "Sign Document", then confirm. Once signed, click "Store on Blockchain" and confirm the transaction.
4.  **Verify**: Go to "Verify". Upload the same file. It should show as **VALID**.
5.  **History**: Check the "History" tab to see all stored records.

## 📝 Project Structure

- `docu-sign/`: Solidity Smart Contracts (Foundry project).
    - `src/DocumentRegistry.sol`: Main contract logic.
    - `test/`: Comprehensive Forge tests.
- `fe-docu-sign/`: Next.js Frontend.
    - `src/hooks/useContract.ts`: Logic for contract interaction.
    - `src/context/`: Wallet and Toast contexts.
    - `src/components/`: UI Components (Signer, Verifier, History).

---

*This project is for educational purposes.*
