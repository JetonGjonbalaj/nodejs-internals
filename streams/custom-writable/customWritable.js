import { Writable } from 'node:stream';
import { open, write, close } from 'fs';

class FileWriteStream extends Writable {
  constructor({ highWaterMark, fileName }) {
    super({ highWaterMark });

    this.fileName = fileName;
    this.fd = null;
    this.chunks = [];
    this.chunkSize = 0;
    this.writes = 0;
  }

  _construct(callback) {
    open(this.fileName, 'w', (err, fd) => {
      if (err)
        return callback(err);

      this.fd = fd;
      callback();
    });
  }

  _write(chunk, encoding, callback) {
    this.chunks.push(chunk);
    this.chunkSize += chunk.length;

    if (this.chunkSize > this.writableHighWaterMark) {
      write(this.fd, Buffer.concat(this.chunks), err => {
        if (err) {
          return callback(err);
        }

        this.chunks = [];
        this.chunkSize = 0;
        this.writes += 1;
        callback();
      });
    } else {
      callback();
    }
  }

  _final(callback) {
    write(this.fd, Buffer.concat(this.chunks), (err) => {
      if (err) {
        return callback(err);
      }

      this.chunks = [];
      this.chunkSize = 0;
      this.writes += 1;
      callback();
    });
  }

  _destroy(error, callback) {
    console.log(`Number of writes: ${this.writes}`);

    if (this.fd) {
      close(this.fd, err => {
        callback(err || error);
      })
    } else {
      callback(error);
    }
  }
}

const myStream = new FileWriteStream({ highWaterMark: 1024, fileName: 'test.txt' });
console.log(myStream.write(Buffer.from("This is some string.")));
console.log(myStream.write(Buffer.from("This is some string.")));

setTimeout(() => {
  console.log(myStream.end(Buffer.from("This is some string.")));
}, 5000)

myStream.on('drain', () => {
  console.log('drain');
});

myStream.on('finish', () => {
  console.log('finished');
})