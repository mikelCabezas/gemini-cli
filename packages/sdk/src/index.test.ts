import assert from "node:assert";
import { AntiGravitySDK } from "./index";

async function testSDK() {
  console.log("Testing AntiGravitySDK...");
  const sdk = new AntiGravitySDK({ githubToken: "fake_token" });

  const result = await sdk.executeRemoteCommand({
    repo: "owner/my-repo",
    command: "run build"
  });

  assert.strictEqual(result.success, true);
  assert.strictEqual(result.action, "run build");
  assert.ok(result.output.includes("my-repo"));
  console.log("AntiGravitySDK test passed successfully!");
}

testSDK().catch((err) => {
  console.error("Test failed:", err);
  process.exit(1);
});
