import { FitBaseType, FitEncoder } from 'fit-file-parser/encoder';
import { getFitSubSportId } from 'fit-file-parser/profile';

export function makeActivityFit({ withCalories = true, withSession = true, cycling = false } = {}) {
  const encoder = new FitEncoder();
  const start = FitEncoder.toFitTimestamp(new Date('2025-04-01T02:00:00Z'));
  const field = (number, size, baseType, value) => ({ number, size, baseType, value });
  const product = FitEncoder.string('Synthetic Trail Watch');
  encoder.writeMessage(0, [
    field(0, 1, FitBaseType.Enum, withSession ? 4 : 6),
    field(4, 4, FitBaseType.Uint32, start),
    field(8, product.byteLength, FitBaseType.String, product),
  ]);
  if (withSession) {
    const fields = [
      field(2, 4, FitBaseType.Uint32, start),
      field(5, 1, FitBaseType.Enum, cycling ? 2 : 1),
      field(6, 1, FitBaseType.Enum, getFitSubSportId(cycling ? 'track' : 'trail')),
      field(7, 4, FitBaseType.Uint32, 10_500_000),
      field(8, 4, FitBaseType.Uint32, 10_200_000),
      field(9, 4, FitBaseType.Uint32, 2_450_000),
      field(16, 1, FitBaseType.Uint8, 151),
      field(22, 2, FitBaseType.Uint16, 1100),
    ];
    if (withCalories) fields.push(field(11, 2, FitBaseType.Uint16, 1350));
    encoder.writeMessage(18, fields);
  }
  return encoder.close();
}
