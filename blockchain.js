const SHA256 = require("crypto-js/sha256");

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
  }
}

class Blockchain {
  constructor() {
    this.chain = [this.createGenesisBlock()];
    this.difficulty = 6;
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
console.log("block mining 2 ..");
bitcoin.addBlock(new Block(2, "26/08/2025", "Bob -> Alice 2 BTC"));
