export class PointParser {
  public static parsePoint(str: string): [number, number] {
    const match1: RegExpMatchArray | null = str.match(/POINT\(([-+]?\d*\.\d+|\d+) ([-+]?\d*\.\d+|\d+)\)/);
    if (match1) {
      return [Number(match1[1]), Number(match1[2])];
    }
    const match2: RegExpMatchArray | null = str.match(/Point\(([-+]?\d*\.\d+|\d+) ([-+]?\d*\.\d+|\d+)\)/);
    if (match2) {
      return [Number(match2[1]), Number(match2[2])];
    }
    return [49.74747, 13.37759];
  }
}
