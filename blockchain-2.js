const crypto = require("crypto");
const { Worker, isMainThread, parentPort, workerData } = require("worker_threads");

class Block {
  constructor(index, timestamp, data, previousHash) {
    this.index = index;
    this.timestamp = timestamp;
    this.data = data;
    this.previousHash = previousHash;
    this.hash = this.calculateHash();
    this.nonce = 0;
  }

  calculateHash() {
    return crypto
      .createHash("sha256")
      .update(this.index + this.previousHash + this.timestamp + this.data + this.nonce)
      .digest("hex");
  }

  async mineBlockParallel(difficulty) {
    console.log("Parallel mining with", require("os").cpus().length, "workers...");
    const startTime = Date.now();

    const baseString = this.index + this.previousHash + this.timestamp + this.data;
    const target = Array(difficulty + 1).join("0");

    return new Promise((resolve) => {
      const numWorkers = require("os").cpus().length;
      let found = false;

      for (let i = 0; i < numWorkers; i++) {
        const worker = new Worker(__filename, {
          workerData: {
            baseString,
            target,
            startNonce: i * 1000000,
            workerId: i,
          },
        });

        worker.on("message", (msg) => {
          if (!found && msg.found) {
            found = true;
            this.nonce = msg.nonce;
            this.hash = msg.hash;

            const endTime = Date.now();
            console.log("Block mined:", this.hash);
            console.log("Block nonce:", this.nonce);
            console.log("Time:", endTime - startTime, "ms");
            console.log("Found by worker:", msg.workerId);

            resolve();
            process.exit(0);
          }
        });
      }
    });
  }
}

// Worker thread kodu - BU KISIM GEREKLİ!
if (!isMainThread) {
  const { baseString, target, startNonce, workerId } = workerData;
  let nonce = startNonce;

  while (true) {
    const hash = crypto
      .createHash("sha256")
      .update(baseString + nonce)
      .digest("hex");

    if (hash.substring(0, target.length) === target) {
      parentPort.postMessage({ found: true, nonce, hash, workerId });
      break;
    }

    nonce++;
  }
}

class Blockchain {
  constructor() {
    this.chain = [this.createGenesisBlock()];
    this.difficulty = 5;
  }

  createGenesisBlock() {
    return new Block(0, "03/01/2009", "Genesis Block", "0");
  }

  getLatestBlock() {
    return this.chain[this.chain.length - 1];
  }

  async addBlock(newBlock) {
    newBlock.previousHash = this.getLatestBlock().hash;
    await newBlock.mineBlockParallel(this.difficulty);
    this.chain.push(newBlock);
  }
}

// Main execution
if (isMainThread) {
  const bitcoin = new Blockchain();

  console.log("Mining block...");
  bitcoin.addBlock(new Block(1, "25/08/2025", "Alice -> Bob 4 BTC"));
}
