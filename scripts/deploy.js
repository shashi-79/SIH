const { ethers } = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("Starting deployment...");
  
  // Get deployer account
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);
  console.log("Account balance:", ethers.formatEther(await ethers.provider.getBalance(deployer.address)));

  const network = await ethers.provider.getNetwork();
  console.log("Network:", network.name, "Chain ID:", network.chainId);

  // Deploy Registry contract
  console.log("\n1. Deploying Registry contract...");
  const Registry = await ethers.getContractFactory("Registry");
  const registry = await Registry.deploy();
  await registry.waitForDeployment();
  const registryAddress = await registry.getAddress();
  console.log("Registry deployed to:", registryAddress);

  // Deploy CreditToken contract
  console.log("\n2. Deploying CreditToken contract...");
  const CreditToken = await ethers.getContractFactory("CreditToken");
  const creditToken = await CreditToken.deploy(registryAddress);
  await creditToken.waitForDeployment();
  const creditTokenAddress = await creditToken.getAddress();
  console.log("CreditToken deployed to:", creditTokenAddress);

  // Deploy Manager contract
  console.log("\n3. Deploying Manager contract...");
  const Manager = await ethers.getContractFactory("Manager");
  const manager = await Manager.deploy(registryAddress, creditTokenAddress);
  await manager.waitForDeployment();
  const managerAddress = await manager.getAddress();
  console.log("Manager deployed to:", managerAddress);

  // Grant roles and permissions
  console.log("\n4. Setting up roles and permissions...");
  
  // Grant MANAGER_ROLE to Manager contract in Registry
  const MANAGER_ROLE = ethers.keccak256(ethers.toUtf8Bytes("MANAGER_ROLE"));
  await registry.grantRole(MANAGER_ROLE, managerAddress);
  console.log("Granted MANAGER_ROLE to Manager contract in Registry");

  // Grant MANAGER_ROLE to Manager contract in CreditToken
  await creditToken.grantRole(MANAGER_ROLE, managerAddress);
  console.log("Granted MANAGER_ROLE to Manager contract in CreditToken");

  // Grant deployer admin roles for initial setup
  const AUTH2_ROLE = ethers.keccak256(ethers.toUtf8Bytes("AUTH2_ROLE"));
  const AUTH3_ROLE = ethers.keccak256(ethers.toUtf8Bytes("AUTH3_ROLE"));
  const AUTH4_ROLE = ethers.keccak256(ethers.toUtf8Bytes("AUTH4_ROLE"));

  await registry.grantRole(AUTH2_ROLE, deployer.address);
  await registry.grantRole(AUTH3_ROLE, deployer.address);
  await registry.grantRole(AUTH4_ROLE, deployer.address);

  await creditToken.grantRole(AUTH2_ROLE, deployer.address);
  await creditToken.grantRole(AUTH3_ROLE, deployer.address);
  await creditToken.grantRole(AUTH4_ROLE, deployer.address);

  console.log("Granted AUTH roles to deployer for initial setup");

  // Verify deployments
  console.log("\n5. Verifying deployments...");
  
  try {
    // Test Registry
    const registryVersion = await registry.supportsInterface("0x01ffc9a7"); // ERC165
    console.log("Registry supports ERC165:", registryVersion);

    // Test CreditToken
    const tokenName = await creditToken.name();
    const tokenSymbol = await creditToken.symbol();
    console.log(`CreditToken: ${tokenName} (${tokenSymbol})`);

    // Test Manager
    const managerRegistry = await manager.registry();
    const managerCreditToken = await manager.creditToken();
    console.log("Manager connected to Registry:", managerRegistry === registryAddress);
    console.log("Manager connected to CreditToken:", managerCreditToken === creditTokenAddress);

    console.log("✅ All contracts deployed and verified successfully!");
  } catch (error) {
    console.error("❌ Verification failed:", error);
    throw error;
  }

  // Save deployment addresses
  const deploymentInfo = {
    network: {
      name: network.name,
      chainId: network.chainId.toString(),
    },
    contracts: {
      Registry: registryAddress,
      CreditToken: creditTokenAddress,
      Manager: managerAddress,
    },
    deployer: deployer.address,
    deployedAt: new Date().toISOString(),
    gasUsed: {
      // These would be filled by actual deployment transactions
      Registry: "estimated",
      CreditToken: "estimated", 
      Manager: "estimated",
    }
  };

  const deploymentsDir = path.join(__dirname, "..", "deployments");
  if (!fs.existsSync(deploymentsDir)) {
    fs.mkdirSync(deploymentsDir);
  }

  const deploymentFile = path.join(deploymentsDir, `deployment-${network.chainId}.json`);
  fs.writeFileSync(deploymentFile, JSON.stringify(deploymentInfo, null, 2));
  console.log(`\n📄 Deployment info saved to: ${deploymentFile}`);

  // Generate environment variables
  const envVars = `
# Deployment for ${network.name} (Chain ID: ${network.chainId})
VITE_${network.name.toUpperCase()}_REGISTRY_ADDRESS=${registryAddress}
VITE_${network.name.toUpperCase()}_CREDIT_TOKEN_ADDRESS=${creditTokenAddress}
VITE_${network.name.toUpperCase()}_MANAGER_ADDRESS=${managerAddress}`;

  console.log("\n📋 Environment variables for frontend:");
  console.log(envVars);

  const envFile = path.join(__dirname, "..", `.env.${network.name}`);
  fs.writeFileSync(envFile, envVars.trim());
  console.log(`\n💾 Environment variables saved to: ${envFile}`);

  console.log("\n🎉 Deployment completed successfully!");
  console.log("\nNext steps:");
  console.log("1. Add the environment variables to your .env file");
  console.log("2. Update your frontend configuration");
  console.log("3. Test the contract interactions");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Deployment failed:", error);
    process.exit(1);
  });