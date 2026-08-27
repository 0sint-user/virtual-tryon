import { OrientationTransform } from "./OrientationTransform";

export class ExifOrientationReader {
  private static readonly maxScanBytes = 512 * 1024;

  private static readonly orientationTag = 0x0112;

  async read(blob: Blob): Promise<OrientationTransform> {
    try {
      const head = blob.slice(0, Math.min(blob.size, ExifOrientationReader.maxScanBytes));
      const view = new DataView(await head.arrayBuffer());
      return OrientationTransform.fromExifCode(this.scan(view));
    } catch {
      return OrientationTransform.identity();
    }
  }

  private scan(view: DataView): number {
    if (view.byteLength < 4 || view.getUint16(0, false) !== 0xffd8) {
      return 1;
    }

    let offset = 2;
    while (offset + 4 <= view.byteLength) {
      if (view.getUint8(offset) !== 0xff) {
        offset += 1;
        continue;
      }
      const marker = view.getUint8(offset + 1);
      if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
        offset += 2;
        continue;
      }
      if (marker === 0xda || marker === 0xd9) {
        return 1;
      }
      const segmentLength = view.getUint16(offset + 2, false);
      if (segmentLength < 2) {
        return 1;
      }
      if (marker === 0xe1 && this.isExifSegment(view, offset + 4)) {
        return this.readFromTiff(view, offset + 10);
      }
      offset += 2 + segmentLength;
    }
    return 1;
  }

  private isExifSegment(view: DataView, offset: number): boolean {
    if (offset + 6 > view.byteLength) {
      return false;
    }
    return (
      view.getUint8(offset) === 0x45 &&
      view.getUint8(offset + 1) === 0x78 &&
      view.getUint8(offset + 2) === 0x69 &&
      view.getUint8(offset + 3) === 0x66 &&
      view.getUint8(offset + 4) === 0x00
    );
  }

  private readFromTiff(view: DataView, tiffStart: number): number {
    if (tiffStart + 8 > view.byteLength) {
      return 1;
    }
    const byteOrder = view.getUint16(tiffStart, false);
    if (byteOrder !== 0x4949 && byteOrder !== 0x4d4d) {
      return 1;
    }
    const littleEndian = byteOrder === 0x4949;
    const directoryOffset = view.getUint32(tiffStart + 4, littleEndian);
    const directoryStart = tiffStart + directoryOffset;
    if (directoryStart + 2 > view.byteLength) {
      return 1;
    }

    const entries = view.getUint16(directoryStart, littleEndian);
    for (let index = 0; index < entries; index += 1) {
      const entryOffset = directoryStart + 2 + index * 12;
      if (entryOffset + 12 > view.byteLength) {
        return 1;
      }
      if (view.getUint16(entryOffset, littleEndian) === ExifOrientationReader.orientationTag) {
        return view.getUint16(entryOffset + 8, littleEndian);
      }
    }
    return 1;
  }
}
