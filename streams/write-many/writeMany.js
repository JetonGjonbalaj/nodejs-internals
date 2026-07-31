import { open } from 'node:fs/promises';

(async () => {
  console.time('writeMany');
  const fileHandle = await open('test.txt', 'w');

  const stream = fileHandle.createWriteStream();
  let index = 0;
  const end = 100_000;

  const writeToStream = () => {
    console.log(stream.writableHighWaterMark);
    for (let i = 0; i < stream.writableHighWaterMark && index < end; i++) {
      index += 1;

      if (!stream.write(Buffer.from(`${index} `))) break;
    }

    if (index === end) {
      stream.end();
    }
  }

  writeToStream();

  stream.on('drain', () => {
    console.log('drain');
    writeToStream();
  });

  stream.on('finish', () => {
    console.log('finish');
    fileHandle.close();
    console.timeEnd('writeMany');
  })
})();


