import { Duplex } from "node:stream";
import { open, read, write } from 'node:fs';

class DuplexStream extends Duplex {
  constructor({
    writableHighWaterMark,
    readableHighWaterMark,
    writeFileName,
    readFileName
  }) {
    super({ writableHighWaterMark, readableHighWaterMark });

    this.writeFileName = writeFileName;
    this.readFileName = readFileName;
    this.writeFd = null;
    this.readFd = null;
    this.chunks = [];
    this.chunkSize = 0;
    this.writes = 0;
  }

  _construct(callback) {
    open(this.writeFileName, 'w', (err, fd) => {
      if (err) return callback(err);

      this.writeFd = fd;

      open(this.readFileName, 'r', (err, fd) => {
        if (err) return callback(err);

        this.readFd = fd;
        callback();
      });
    });
  }

  _write(chunk, encoding, callback) {
    this.chunks.push(chunk);
    this.chunkSize += chunk.length;

    if (this.chunkSize > this.writableHighWaterMark) {
      write(this.writeFd, Buffer.concat(this.chunks), err => {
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
    write(this.writeFd, Buffer.concat(this.chunks), (err) => {
      if (err) {
        return callback(err);
      }

      this.chunks = [];
      this.chunkSize = 0;
      this.writes += 1;
      callback();
    });
  }

  _read(size) {
    const buff = Buffer.alloc(size);

    read(this.readFd, buff, 0, size, null, (err, bytesRead) => {
      if (err) return this.destroy(err);

      this.push(bytesRead > 0 ? buff.subarray(0, bytesRead) : null);
    });
  }

  _destroy(error, callback) {
    callback(error);
  }
}

const duplex = new DuplexStream({ writableHighWaterMark: 10, readableHighWaterMark: 20, writeFileName: 'write.txt', readFileName: 'read.txt' });

duplex.write(Buffer.from('This is a string 0'));
duplex.write(Buffer.from('This is a string 1'));
duplex.write(Buffer.from('This is a string 2'));
duplex.end(Buffer.from('This is a string 3'));
