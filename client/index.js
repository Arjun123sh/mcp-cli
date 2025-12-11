import dotenv from "dotenv";
import readline from "readline/promises";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

dotenv.config();

const DEFAULT_SERVER_URL = process.env.MCP_SERVER_URL || "http://localhost:3000/mcp";

class MCPClient {
  constructor() {
    this.mcp = new Client(
      { name: "terminal-client", version: "1.0.0" },
      {}
    );

    this.mcp.onerror = (err) => console.error("Client Error:", err);
  }

  async connect() {
    const transport = new StreamableHTTPClientTransport(
      new URL(DEFAULT_SERVER_URL)
    );

    await this.mcp.connect(transport);

    console.log("\n✅ Connected to MCP Server\n");

    const toolList = await this.mcp.listTools();
    this.tools = toolList.tools;

    console.log("Available Tools:");
    this.tools.forEach((t, i) => {
      console.log(` ${i + 1}. ${t.name} — ${t.description}`);
    });

    console.log("\n----------------------------\n");
  }

  async callToolByName(name, args = {}) {
    const result = await this.mcp.callTool({ name, arguments: args });
    console.log("\n📌 Tool Response:");
    console.log(result.content[0].text);
    console.log("\n----------------------------\n");
  }
}

//
// MAIN TERMINAL LOOP
//
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

async function main() {
  const client = new MCPClient();
  await client.connect();

  while (true) {
    console.log("Choose an option:");
    console.log("1. Add Two Numbers");
    console.log("2. Create Twitter Post");
    console.log("3. Exit\n");

    const choice = await rl.question("➡ Enter choice: ");

    if (choice === "1") {
      const a = Number(await rl.question("Enter number A: "));
      const b = Number(await rl.question("Enter number B: "));
      await client.callToolByName("addTwoNumbers", { a, b });
    }

    else if (choice === "2") {
      const status = await rl.question("Enter tweet content: ");
      await client.callToolByName("createPost", { status });
    }

    else if (choice === "3") {
      console.log("Exiting...");
      rl.close();
      process.exit(0);
    }

    else {
      console.log("❌ Invalid choice!\n");
    }
  }
}

main();
