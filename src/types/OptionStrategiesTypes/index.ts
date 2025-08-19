export interface IOptionStrategiesTypes {
  _id?: string;
  name: string;
  slug?: string | (typeof OptionStrategiesTypesEnum)[keyof typeof OptionStrategiesTypesEnum];
  icon?: string;
  shortDescription?: string;
  longDescription?: string;
  isLaunchingSoon?: boolean;
  isActive?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export const OptionStrategiesTypesEnum = {
  TRAVA_ALTA: 'TRAVA_ALTA',
  TRAVA_BAIXA: 'TRAVA_BAIXA',
  TRAVA_HORIZONTAL: 'TRAVA_HORIZONTAL',
  TRAVA_DIAGONAL: 'TRAVA_DIAGONAL',

  BORBOLETA: 'BORBOLETA',
  IRON_BORBOLETA: 'IRON_BORBOLETA',
  CONDOR: 'CONDOR',
  IRON_CONDOR: 'IRON_CONDOR',

  STRADDLE: 'STRADDLE',
  LONG_STRADDLE: 'LONG_STRADDLE',
  SHORT_STRADDLE: 'SHORT_STRADDLE',

  STRANGLE: 'STRANGLE',
  LONG_STRANGLE: 'LONG_STRANGLE',
  SHORT_STRANGLE: 'SHORT_STRANGLE',

  CALENDAR_SPREAD: 'CALENDAR_SPREAD',
  DIAGONAL_SPREAD: 'DIAGONAL_SPREAD',

  COVERED_CALL: 'COVERED_CALL',
  PROTECTIVE_PUT: 'PROTECTIVE_PUT',
  COLLAR: 'COLLAR',
  FENCE: 'FENCE',

  SYNTHETIC_LONG: 'SYNTHETIC_LONG',
  SYNTHETIC_SHORT: 'SYNTHETIC_SHORT',

  RATIO_SPREAD: 'RATIO_SPREAD',
  BACKSPREAD: 'BACKSPREAD',

  SEAGULL: 'SEAGULL',
  JADE_LIZARD: 'JADE_LIZARD',

  STRAP: 'STRAP',
  STRIP: 'STRIP',

  BOX_SPREAD: 'BOX_SPREAD',
};
