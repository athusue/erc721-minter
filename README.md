# ERC721 NFT Minter

ERC721 NFT minting contract with fixed price, capped supply, IPFS metadata, and full test coverage.

## Overview

This project implements a minimal yet robust NFT collection contract using OpenZeppelin.
It includes secure minting logic, strict validations, and a fully tested workflow using Hardhat 2.x.

Designed as a real-world base for NFT drops and small collections.

## Features

* Fixed price minting
* Limited max supply
* Owner minting (`safeMint`)
* Secure ETH withdrawal
* IPFS-based metadata (`tokenURI`)
* Sequential token IDs
* Full test coverage (Hardhat 2.x)

## Contract Details

* **Standard:** ERC721
* **Max Supply:** 5 NFTs
* **Mint Price:** Defined in constructor
* **Token ID logic:** Incremental (1 → N)
* **Metadata:** Stored on IPFS

## Functions

### Public

* `buyNFT()`

  * Mints NFT for exact ETH price
  * Reverts if:

    * Incorrect ETH amount
    * Collection sold out

### Owner Only

* `safeMint(address to)`

  * Mint without payment

* `withdraw()`

  * Withdraw full contract balance
  * Protected with `onlyOwner`

### View

* `tokenURI(uint256 tokenId)`

  * Returns:

  ```
  ipfs://<baseURI>/<tokenId>.json
  ```

## Testing (Hardhat 2.x)

The contract is fully covered with unit tests using Hardhat 2.x, Ethers.js, and Chai.

### Covered Scenarios

* Successful NFT minting
* ETH validation (exact price required)
* Max supply enforcement
* Owner-only access control
* Withdraw logic (including gas accounting)
* Token ID correctness and sequencing
* Mixed minting (`buyNFT` + `safeMint`)
* Invalid token queries (reverts)
* Event emission (`Transfer`)

### Run Tests

```bash
npx hardhat test
```

## Example Metadata

```json
{
  "name": "#1",
  "description": "1",
  "image": "ipfs://<CID>/1.png"
}
```

## Tech Stack

* Solidity ^0.8.27
* OpenZeppelin Contracts
* Hardhat 2.x
* Ethers.js
* Chai

## Deployment

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

```
RPC_URL=your_rpc_url
PRIVATE_KEY=your_wallet_private_key
```

### 3. Deploy

```bash
npx hardhat run scripts/deploy.js --network sepolia
```

## Notes

* Contract uses `_safeMint` for security
* Metadata is fully compatible with IPFS-based NFT platforms
* Minimal and extendable architecture
* Suitable as a base for real NFT collections

## Contact

Discord: athusue
Email: athusue@gmail.com
