const hre = require("hardhat");
const { ethers } = require("hardhat");

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying MultiSigX with account:", deployer.address);
  console.log("Account balance:", ethers.formatEther(await ethers.provider.getBalance(deployer.address)), "ETH");

  // Deploy with deployer as sole owner, threshold = 1
  const MultiSigX = await ethers.getContractFactory("MultiSigX");
  const multisig = await MultiSigX.deploy([deployer.address], 1);
  await multisig.waitForDeployment();

  const address = await multisig.getAddress();
  console.log("\n✅ MultiSigX deployed to:", address);

  // Fund the safe with 0.001 ETH
  const fundTx = await deployer.sendTransaction({
    to: address,
    value: ethers.parseEther("0.001"),
  });
  await fundTx.wait();
  console.log("✅ Funded with 0.001 ETH");

  // Pre-submit tx #0: plain ETH transfer of 0.0001 ETH to a dummy address
  const dummyAddr = "0x000000000000000000000000000000000000dEaD";
  const tx0 = await multisig.submitTransaction(
    dummyAddr,
    ethers.parseEther("0.0001"),
    "0x",
    "Send 0.0001 ETH to team"
  );
  await tx0.wait();
  console.log("✅ Pre-submitted tx #0: ETH transfer to", dummyAddr);

  // Pre-submit tx #1: self-call to changeThreshold(1)
  const iface = MultiSigX.interface;
  const calldata = iface.encodeFunctionData("changeThreshold", [1]);
  const tx1 = await multisig.submitTransaction(
    address,
    0,
    calldata,
    "Keep threshold at 1"
  );
  await tx1.wait();
  console.log("✅ Pre-submitted tx #1: changeThreshold(1) self-call");

  // Print safe info
  const info = await multisig.getSafeInfo();
  console.log("\n── Safe Info ─────────────────────────────────────────");
  console.log("  Address  :", address);
  console.log("  Owners   :", info._owners);
  console.log("  Threshold:", info._threshold.toString(), "of", info._owners.length);
  console.log("  Balance  :", ethers.formatEther(info._balance), "ETH");
  console.log("  Tx Count :", info._txCount.toString());
  console.log("──────────────────────────────────────────────────────");
  console.log("\nAdd to your .env.local:");
  console.log(`NEXT_PUBLIC_MULTISIG_ADDRESS=${address}`);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
