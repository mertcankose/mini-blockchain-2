const SHA256 = require("crypto-js/sha256");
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
    return SHA256(this.index + this.previousHash + this.timestamp + this.data + this.nonce).toString();
  }

  mineBlock(difficulty) {
    console.log("mining: ", require("os").cpus().length, " workers..");
    const startTime = Date.now();

    const baseString = this.index + this.previousHash + this.timestamp + this.data;
    const target = Array(difficulty + 1).join("0"); // "0000000"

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
            console.log("block mined: ", this.hash);
            console.log("nonce: ", this.nonce);
            console.log("time: ", endTime - startTime);
            console.log("worker: ", msg.workerId);

            resolve();
            process.exit(0);
          }
        });
      }
    });

    /*
    let startTime = Date.now();
    while (this.hash.substring(0, difficulty) !== Array(difficulty + 1).join("0")) {
      this.nonce++;
      this.hash = this.calculateHash();
      console.log("hash: ", this.hash);
    }

    let endTime = Date.now();

    console.log("Block mined: ", this.hash);
    console.log("Block nonce: ", this.nonce);
    console.log("time: ", endTime - startTime);
    */
  }
}

if (!isMainThread) {
  const { baseString, target, startNonce, workerId } = workerData;
  let nonce = startNonce;

  while (true) {
    const hash = SHA256(baseString + nonce).toString();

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
    this.difficulty = 7;
  }

  createGenesisBlock() {
    return new Block(0, "03/01/2009", "Genesis Block", "0");
  }

  getLatestBlock() {
    return this.chain[this.chain.length - 1];
  }

  addBlock(newBlock) {
    newBlock.previousHash = this.getLatestBlock().hash;
    newBlock.mineBlock(this.difficulty);
    this.chain.push(newBlock);
  }
}

let bitcoin = new Blockchain();

console.log("block mining 1 ..");
bitcoin.addBlock(new Block(1, "25/08/2025", "Tom -> Jerry 4 BTC"));
