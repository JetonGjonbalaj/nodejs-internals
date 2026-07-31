import { open } from 'node:fs/promises';

(async () => {
  const fileHandleRead = await open('test.txt', 'r');
  const fileHandleWrite = await open('dest.txt', 'w');

  const readStream = fileHandleRead.createReadStream({ highWaterMark: 16 * 1024 });
  const writeStream = fileHandleWrite.createWriteStream();
  let last;

  readStream.on('data', (chunk) => {
    const numbers = chunk.toString().split(' ');

    if (Number(numbers[0]) + 1 !== Number(numbers[1])) {
      if (last) {
        numbers[0] = last + numbers[0];
      }
    }

    if (Number(numbers[numbers.length - 2]) !== Number(numbers[numbers.length - 1]) + 1) {
      last = numbers.pop();
    }
    
    for (let i = 0; i < numbers.length; i++) {
      if (numbers[i] && Number(numbers[i]) % 2 === 0) {
        if (!writeStream.write(Buffer.from(`${numbers[i]} `))) {
          readStream.pause();
        }
      }
    }
  });

  writeStream.on('drain', () => {
    readStream.resume();
  });

  readStream.on('end', () => {
    fileHandleRead.close();
  });

  writeStream.on('finish', () => {
    fileHandleWrite.close();
  });
})();
