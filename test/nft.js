const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("MyToken", function () {
    let mytoken;
    const baseURI = "ipfs://bafybeievqvvavtlx2ka57ddzqkly2adrpt6u7miagoonzdyg3yw5g3bi2e/";
    const price = "10000000000000000"; //wei
    let owner, buyer1;

    beforeEach(async function () {
        [owner, buyer1] = await ethers.getSigners();

        const MyToken = await ethers.getContractFactory("MyToken");
        mytoken = await MyToken.deploy(
            owner.address,
            price,
            baseURI
        );
    });

    describe("nft buy and mint correctly", function () {
        it("should correct buy nft", async function () {
            const contractBalanceBefore = await ethers.provider.getBalance(await mytoken.getAddress());
            expect(contractBalanceBefore).to.be.eq(0);

            const ethDep = await ethers.parseEther("0.01");
            await mytoken.connect(buyer1).buyNFT({value: ethDep});
            
            const contractBalanceAfter = await ethers.provider.getBalance(await mytoken.getAddress());
            const Userbalance = await mytoken.balanceOf(buyer1.address);
            const tokenOwner = await mytoken.ownerOf(1);

            expect(contractBalanceAfter).to.be.eq(ethDep);
            expect(Userbalance).to.be.eq(1);
            expect(tokenOwner).to.be.eq(buyer1.address);
        });

        it("should emit when buy", async function () {
            const ethDep = await ethers.parseEther("0.01");

            expect(mytoken.connect(buyer1).buyNFT({value: ethDep}))
            .to.emit(mytoken, "Transfer")
            .withArgs(ethers.ZeroAddress, buyer1.address, 1);
        });

        it("should emit when safeMint", async function () {
            expect(mytoken.safeMint(owner.address))
            .to.emit(mytoken, "Transfer")
            .withArgs(ethers.ZeroAddress, owner.address, 1);
        });

        it("should revert when incorrect amount eth", async function() {
            const ethDep = await ethers.parseEther("0.02");
            const ethDep2 = await ethers.parseEther("0.001");

            await expect(mytoken.connect(buyer1).buyNFT({value: ethDep}))
            .to.be.revertedWith("Wrong ETH amount");

            await expect(mytoken.connect(buyer1).buyNFT({value: ethDep2}))
            .to.be.revertedWith("Wrong ETH amount");
        });

        it("should revert when out supply", async function () {
            const ethDep = await ethers.parseEther("0.01");
            for (let i = 0; i < 5; i++) {
                await mytoken.connect(buyer1).buyNFT({value: ethDep});
            }

            await expect(mytoken.connect(buyer1).buyNFT({value: ethDep}))
            .to.be.revertedWith("Sold out");
        });

        it("should correct work maxSupply with safeMint", async function () {
            for (let i = 0; i < 5; i++) {
                await mytoken.safeMint(owner.address);
            }
            
            await expect(mytoken.safeMint(owner.address))
            .to.be.revertedWith("Sold out");
            
            const ethDep = await ethers.parseEther("0.01");
            await expect(mytoken.connect(buyer1).buyNFT({value: ethDep}))
            .to.be.revertedWith("Sold out");
        });
    });

    describe("withdraw logic", function () {
        it("should revert when non owner try withdraw", async function () {
            await expect(mytoken.connect(buyer1).withdraw())
            .to.be.revertedWithCustomError(mytoken, "OwnableUnauthorizedAccount");
        });

        it("should correct withdraw money", async function () {
            const ownerBalanceBefore = await ethers.provider.getBalance(owner.address);
            const ethDep = await ethers.parseEther("0.01");

            await mytoken.connect(buyer1).buyNFT({value: ethDep});

            const tx = await mytoken.withdraw();
            const receipt = await tx.wait();

            const gasCost = receipt.gasUsed * receipt.gasPrice;
            const ownerBalanceAfter = await ethers.provider.getBalance(owner.address);
            const withdrew = (ownerBalanceAfter + gasCost) - ownerBalanceBefore;

            expect(withdrew).to.be.eq(ethDep);
        });

        it("should revert when double withdraw", async function () {
            const ethDep = await ethers.parseEther("0.01");
            await mytoken.connect(buyer1).buyNFT({value: ethDep});

            await mytoken.withdraw();

            await expect(mytoken.withdraw())
            .to.be.revertedWith("zero balance")
        });
    });

    describe("tokenURI and tokenId's", async function () {
        it("tokenURI work correctly", async function () {
            const ethDep = await ethers.parseEther("0.01");
            await mytoken.connect(buyer1).buyNFT({value: ethDep});

            const tokenURI = await mytoken.tokenURI(1);
            expect(tokenURI).to.be.eq("ipfs://bafybeievqvvavtlx2ka57ddzqkly2adrpt6u7miagoonzdyg3yw5g3bi2e/1.json")
        });

        it("tokenId correctly increment", async function () {
            const ethDep = await ethers.parseEther("0.01");

            await mytoken.connect(buyer1).buyNFT({value: ethDep});
            await mytoken.connect(buyer1).buyNFT({value: ethDep});

            expect(await mytoken.ownerOf(1)).to.equal(buyer1.address);
            expect(await mytoken.ownerOf(2)).to.equal(buyer1.address);
        });

         it("tokenId didnt mix", async function () {
            const ethDep = await ethers.parseEther("0.01");
            
            await mytoken.safeMint(owner.address);
            await mytoken.safeMint(owner.address);

            await mytoken.connect(buyer1).buyNFT({value: ethDep});

            expect(await mytoken.ownerOf(1)).to.equal(owner.address);
            expect(await mytoken.ownerOf(2)).to.equal(owner.address);
            expect(await mytoken.ownerOf(3)).to.equal(buyer1.address);
        });

        it("cant get incorrect token id", async function () {
            await expect(mytoken.tokenURI(99))
            .to.be.reverted
        });
    });
});