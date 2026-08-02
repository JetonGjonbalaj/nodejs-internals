import { Transform } from 'node:stream';
import { open, readFile, writeFile } from 'node:fs/promises';

class Encrypt extends Transform {
  constructor({ fileSize }) {
    super();

    this.fileSize = fileSize;
    this.totalEncrypted = 0;
    this.interval = setInterval(() => {
      console.log(`Encrypted: ${(this.totalEncrypted / this.fileSize * 100).toFixed(2)}%`);
    }, 5);
  }

  _transform(chunk, encoding, callback) {
    for (let i = 0; i < chunk.length; i++) {
      chunk[i] = (chunk[i] + 1) % 0xFF;
    }
    this.totalEncrypted += chunk.length;
    
    callback(null, chunk);
  }

  _destroy(error) {
    console.log(`Encrypted: ${(this.totalEncrypted / this.fileSize * 100).toFixed(2)}%`);
    clearInterval(this.interval);
  }
}

(async () => {
  const readFileHandle = await open('read.txt', 'r');
  const writeFileHandle = await open('encrypted.txt', 'w');

  const readStream = readFileHandle.createReadStream({ highWaterMark: 1024 });
  const writeStream = writeFileHandle.createWriteStream();
  const readFileStat = await readFileHandle.stat();
  const encrypt = new Encrypt({ fileSize: readFileStat.size });

  readStream.pipe(encrypt).pipe(writeStream);
})();