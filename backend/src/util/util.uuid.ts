import * as uuid from 'uuid';

/**
 * Utility class for handling UUID operations between MySQL database and NestJS app.
 */
export class UtilUUID {
  /**
   * Converts a UUID string to a Buffer.
   * @param str UUID string to convert.
   * @returns Buffer representation of the UUID, or null if the string is not a valid UUID.
   */
  static binarify(str: string): Buffer | null {
    if (uuid.validate(str)) {
      return Buffer.from(uuid.parse(str));
    }
    return null;
  }

  /**
   * Converts a Buffer to a UUID string.
   * @param bin Buffer to convert.
   * @returns UUID string representation of the Buffer.
   */
  static stringify(bin: Uint8Array): string {
    return uuid.stringify(bin);
  }

  /**
   * Generates a new UUID and returns it as a Buffer.
   * @returns Buffer containing the generated UUID.
   */
  static generate(): Buffer {
    return Buffer.from(uuid.parse(uuid.v4()));
  }

  /**
   * Compares two Buffers to check if they are equal.
   * @param b1 first Buffer to compare.
   * @param b2 second Buffer to compare.
   * @returns true if the Buffers are equal, false otherwise.
   */
  static equal(b1: Buffer, b2: Buffer): boolean {
    return Buffer.compare(b1, b2) == 0;
  }
}
