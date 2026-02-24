const { ethers } = require("hardhat");

async function main() {
    const [deployer] = await ethers.getSigners();

    console.log("Deploying from:", deployer.address);

    const MyToken = await ethers.getContractFactory("MyToken");

    const price = ethers.parseEther("0.01");
    const baseURI = "ipfs://bafybeievqvvavtlx2ka57ddzqkly2adrpt6u7miagoonzdyg3yw5g3bi2e/";

    const contract = await MyToken.deploy(
        deployer.address,
        price,
        baseURI
    );

    await contract.waitForDeployment();

    console.log("Deployed to:", await contract.getAddress());
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});