import { Transform } from 'node:stream';
import { open, readFile, writeFile } from 'node:fs/promises';

class Encrypt extends Transform {
  _transform(chunk, encoding, callback) {
    for (let i = 0; i < chunk.length; i++) {
      chunk[i] -= 1;
      if (chunk[i] < 0) {
        chunk[i] = 0xFF;
      }
    }
    this.push(chunk);
  }
}

(async () => {
  const readFileHandle = await open('encrypted.txt', 'r');
  const writeFileHandle = await open('decrypted.txt', 'w');

  const readStream = readFileHandle.createReadStream();
  const writeStream = writeFileHandle.createWriteStream();
  const encrypt = new Encrypt();

  readStream.pipe(encrypt).pipe(writeStream);
})();