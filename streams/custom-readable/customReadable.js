import { Readable } from 'node:stream';
import { open, read, close } from 'node:fs';

class FileReadStream extends Readable {
  constructor({ highWaterMark, fileName }) {
    super({ highWaterMark });

    this.fileName = fileName;
    this.fd = null;
  }

  _construct(callback) {
    open(this.fileName, 'r', (err, fd) => {
      if (err) callback(err);

      this.fd = fd;
      callback();
    });
  }

  _read(size) {
    console.log('_read', size);
    const buff = Buffer.alloc(size);

    read(this.fd, buff, 0, size, null, (err, bytesRead) => {
      if (err) return this.destroy(err);

      this.push(bytesRead > 0 ? buff.subarray(0, bytesRead) : null);
    });
  }

  _destroy(error, callback) {
    if (this.fd) {
      console.log('closing fd')
      return close(this.fd, err => callback(err || error));
    }

    callback(error);
  }
}

const stream = new FileReadStream({ fileName: 'test.txt', highWaterMark: 9 });

stream.on('data', chunk => {
  console.log(chunk);
});

stream.on('end', () => {
  console.log('stream is done reading');
});
