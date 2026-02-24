// SPDX-License-Identifier: MIT
// Compatible with OpenZeppelin Contracts ^5.5.0
pragma solidity ^0.8.27;

import {ERC721} from "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Strings.sol";

contract MyToken is ERC721, Ownable {
    using Strings for uint256;
    string private baseURI;
    uint256 private price;
    uint256 private maxsupply;
    uint256 private totalsupply;

    constructor(address initialOwner, uint256 _price, string memory _baseURI_)
        ERC721("MyToken", "MTK")
        Ownable(initialOwner)
    {
        price = _price;
        maxsupply = 5;
        baseURI = _baseURI_;
    }

    function buyNFT() external payable {
        require(msg.value == price, "Wrong ETH amount");
        require(totalsupply < maxsupply, "Sold out");

        uint256 tokenId = totalsupply + 1;
        totalsupply ++;

        _safeMint(msg.sender, tokenId);
    }

    function withdraw() external onlyOwner {
        uint256 bal = address(this).balance;
        require(bal > 0, "zero balance");

        (bool success, ) = msg.sender.call{value: bal}("");
        require(success, "transfer failed");
    }

    function safeMint(address to)
        public
        onlyOwner
    {    
        require(totalsupply < maxsupply, "Sold out");
        uint256 tokenId = totalsupply + 1;
        totalsupply ++;
        _safeMint(to, tokenId);
    }

    function _baseURI() internal view override returns (string memory) {
        return baseURI;
    }

    function changePrice(uint256 _price) external {
        price = _price;
    }

    function tokenURI(uint256 tokenId) public view override returns (string memory)
    {
        _requireOwned(tokenId);

        string memory base = _baseURI();

        return bytes(base).length > 0
            ? string.concat(base, tokenId.toString(), ".json")
            : "";
    }
    // The following functions are overrides required by Solidity.

}
