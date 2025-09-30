import hre from "hardhat";
import fs from "fs";

async function main() {
  console.log("Starting deployment...");

  // Get the deployer account
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);

  // Deploy Registry contract
  console.log("\n1. Deploying Registry...");
  const Registry = await hre.ethers.getContractFactory("Registry");
  const registry = await Registry.deploy();
  await registry.waitForDeployment();
  const registryAddress = await registry.getAddress();
  console.log("Registry deployed to:", registryAddress);

  // Deploy CreditToken contract
  console.log("\n2. Deploying CreditToken...");
  const CreditToken = await hre.ethers.getContractFactory("CreditToken");
  const creditToken = await CreditToken.deploy(registryAddress);
  await creditToken.waitForDeployment();
  const creditTokenAddress = await creditToken.getAddress();
  console.log("CreditToken deployed to:", creditTokenAddress);

  // Deploy Manager contract
  console.log("\n3. Deploying Manager...");
  const Manager = await hre.ethers.getContractFactory("Manager");
  const manager = await Manager.deploy(registryAddress, creditTokenAddress);
  await manager.waitForDeployment();
  const managerAddress = await manager.getAddress();
  console.log("Manager deployed to:", managerAddress);

  // Setup roles
  console.log("\n4. Setting up roles...");
  
  // Grant AUTH roles to deployer for testing
  const AUTH0_ROLE = await registry.AUTH0_ROLE();
  const AUTH1_ROLE = await registry.AUTH1_ROLE();
  const AUTH2_ROLE = await registry.AUTH2_ROLE();
  const AUTH3_ROLE = await registry.AUTH3_ROLE();
  const AUTH4_ROLE = await registry.AUTH4_ROLE();
  const MANAGER_ROLE = await registry.MANAGER_ROLE();

  // Grant roles on Registry
  await registry.grantRole(AUTH0_ROLE, deployer.address);
  await registry.grantRole(AUTH1_ROLE, deployer.address);
  await registry.grantRole(AUTH2_ROLE, deployer.address);
  console.log("Granted AUTH0, AUTH1, AUTH2 roles on Registry");

  // Grant roles on CreditToken
  await creditToken.grantRole(AUTH2_ROLE, deployer.address);
  await creditToken.grantRole(AUTH3_ROLE, deployer.address);
  await creditToken.grantRole(AUTH4_ROLE, deployer.address);
  console.log("Granted AUTH2, AUTH3, AUTH4 roles on CreditToken");

  // Grant roles on Manager
  await manager.grantRole(AUTH0_ROLE, deployer.address);
  await manager.grantRole(AUTH1_ROLE, deployer.address);
  await manager.grantRole(AUTH2_ROLE, deployer.address);
  await manager.grantRole(AUTH3_ROLE, deployer.address);
  await manager.grantRole(AUTH4_ROLE, deployer.address);
  console.log("Granted all AUTH roles on Manager");

  // Grant cross-contract permissions - Manager needs AUTH roles to call functions
  await registry.grantRole(MANAGER_ROLE, managerAddress);
  await registry.grantRole(AUTH0_ROLE, managerAddress);
  await registry.grantRole(AUTH1_ROLE, managerAddress);
  await registry.grantRole(AUTH2_ROLE, managerAddress);
  
  await creditToken.grantRole(MANAGER_ROLE, managerAddress);
  await creditToken.grantRole(AUTH2_ROLE, managerAddress);
  await creditToken.grantRole(AUTH3_ROLE, managerAddress);
  await creditToken.grantRole(AUTH4_ROLE, managerAddress);
  
  // Grant DEFAULT_ADMIN_ROLE to Manager for cross-contract role management
  const DEFAULT_ADMIN_ROLE = await registry.DEFAULT_ADMIN_ROLE();
  await registry.grantRole(DEFAULT_ADMIN_ROLE, managerAddress);
  await creditToken.grantRole(DEFAULT_ADMIN_ROLE, managerAddress);
  console.log("Granted Manager, AUTH, and ADMIN roles to Manager contract");

  console.log("\n5. Deployment completed!");
  console.log("====================================");
  console.log("Registry:", registryAddress);
  console.log("CreditToken:", creditTokenAddress);
  console.log("Manager:", managerAddress);
  console.log("====================================");

  // Save deployment addresses
  const deploymentInfo = {
    network: hre.network.name,
    chainId: hre.network.config.chainId,
    contracts: {
      Registry: registryAddress,
      CreditToken: creditTokenAddress,
      Manager: managerAddress
    },
    deployer: deployer.address,
    timestamp: new Date().toISOString()
  };

  fs.writeFileSync("deployment.json", JSON.stringify(deploymentInfo, null, 2));
  console.log("Deployment info saved to deployment.json");

  // Verify contracts if on a public network
  if (hre.network.name !== "hardhat" && hre.network.name !== "localhost") {
    console.log("\n6. Waiting for block confirmations...");
    await registry.deploymentTransaction().wait(5);
    await creditToken.deploymentTransaction().wait(5);
    await manager.deploymentTransaction().wait(5);

    console.log("Verifying contracts...");
    try {
      await hre.run("verify:verify", {
        address: registryAddress,
        constructorArguments: [],
      });
      await hre.run("verify:verify", {
        address: creditTokenAddress,
        constructorArguments: [registryAddress],
      });
      await hre.run("verify:verify", {
        address: managerAddress,
        constructorArguments: [registryAddress, creditTokenAddress],
      });
      console.log("Contracts verified successfully");
    } catch (error) {
      console.error("Verification failed:", error);
    }
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });