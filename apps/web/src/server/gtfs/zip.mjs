import { open } from "node:fs/promises";
import { pipeline } from "node:stream";
import { createInflateRaw } from "node:zlib";

const END_SIGNATURE = 0x06054b50;
const END_SIZE = 22;
const MAX_COMMENT_SIZE = 0xffff;
const ENTRY_SIZE = 46;
const LOCAL_HEADER_SIZE = 30;
const METHOD_DEFLATE = 8;

async function readAt(file, position, length) {
  const buffer = Buffer.alloc(length);
  const { bytesRead } = await file.read(buffer, 0, length, position);
  return buffer.subarray(0, bytesRead);
}

async function findEntry(file, name) {
  const { size } = await file.stat();
  const tailSize = Math.min(size, END_SIZE + MAX_COMMENT_SIZE);
  const tail = await readAt(file, size - tailSize, tailSize);

  let end = tail.length - END_SIZE;
  while (end >= 0 && tail.readUInt32LE(end) !== END_SIGNATURE) end -= 1;
  if (end < 0) throw new Error("Not a ZIP archive.");

  const directory = await readAt(
    file,
    tail.readUInt32LE(end + 16),
    tail.readUInt32LE(end + 12),
  );

  for (let at = 0; at < directory.length; ) {
    const nameEnd = at + ENTRY_SIZE + directory.readUInt16LE(at + 28);

    if (directory.toString("utf8", at + ENTRY_SIZE, nameEnd) === name) {
      return {
        method: directory.readUInt16LE(at + 10),
        compressedSize: directory.readUInt32LE(at + 20),
        headerOffset: directory.readUInt32LE(at + 42),
      };
    }

    at =
      nameEnd + directory.readUInt16LE(at + 30) + directory.readUInt16LE(at + 32);
  }

  throw new Error(`"${name}" is missing from the ZIP archive.`);
}

// Streams one deflated file out of a ZIP without unpacking the archive to disk.
export async function openZipEntry(zipPath, name) {
  const file = await open(zipPath);

  try {
    const { method, compressedSize, headerOffset } = await findEntry(file, name);
    if (method !== METHOD_DEFLATE) {
      throw new Error(`"${name}" uses unsupported ZIP method ${method}.`);
    }

    const header = await readAt(file, headerOffset, LOCAL_HEADER_SIZE);
    const start =
      headerOffset +
      LOCAL_HEADER_SIZE +
      header.readUInt16LE(26) +
      header.readUInt16LE(28);

    // The read stream closes the file handle when it ends or fails, and
    // pipeline forwards its errors to the returned stream.
    return pipeline(
      file.createReadStream({ start, end: start + compressedSize - 1 }),
      createInflateRaw(),
      () => {},
    );
  } catch (cause) {
    await file.close();
    throw cause;
  }
}
