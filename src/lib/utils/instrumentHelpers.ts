import OptionsHelpers from '@/lib/formatters/options';

// Type for option data that's compatible with OptionsHelpers
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type OptionData = any;

/**
 * Extracts instrument names from option pairs
 *
 * @param optionPairs Array of option pairs containing shortOption and longOption
 * @returns Array of unique instrument names
 *
 * @example
 * ```tsx
 * const instrumentNames = getInstrumentNamesFromPairs(optionPairs);
 * // Returns: ['BTC-29MAR24-65000-P', 'BTC-29MAR24-70000-C', ...]
 * ```
 */
export const getInstrumentNamesFromPairs = (
  optionPairs: Array<{ shortOption: OptionData; longOption: OptionData }>,
): string[] => {
  const instrumentNames = new Set<string>();

  optionPairs.forEach((pair) => {
    const shortInstrument = OptionsHelpers.getInstrumentName(pair.shortOption);
    const longInstrument = OptionsHelpers.getInstrumentName(pair.longOption);

    if (shortInstrument) instrumentNames.add(shortInstrument);
    if (longInstrument) instrumentNames.add(longInstrument);
  });

  return Array.from(instrumentNames);
};

/**
 * Extracts instrument names from a single option pair
 *
 * @param optionPair Single option pair containing shortOption and longOption
 * @returns Array of instrument names from the pair
 *
 * @example
 * ```tsx
 * const instrumentNames = getInstrumentNamesFromPair(selectedPair);
 * // Returns: ['BTC-29MAR24-65000-P', 'BTC-29MAR24-70000-C']
 * ```
 */
export const getInstrumentNamesFromPair = (optionPair: {
  shortOption: OptionData;
  longOption: OptionData;
}): string[] => {
  const instrumentNames: string[] = [];

  const shortInstrument = OptionsHelpers.getInstrumentName(optionPair.shortOption);
  const longInstrument = OptionsHelpers.getInstrumentName(optionPair.longOption);

  if (shortInstrument) instrumentNames.push(shortInstrument);
  if (longInstrument) instrumentNames.push(longInstrument);

  return instrumentNames;
};

/**
 * Extracts instrument names from an array of individual options
 *
 * @param options Array of option objects
 * @returns Array of unique instrument names
 *
 * @example
 * ```tsx
 * const instrumentNames = getInstrumentNamesFromOptions([shortOption, longOption]);
 * // Returns: ['BTC-29MAR24-65000-P', 'BTC-29MAR24-70000-C']
 * ```
 */
export const getInstrumentNamesFromOptions = (options: OptionData[]): string[] => {
  const instrumentNames = new Set<string>();

  options.forEach((option) => {
    const instrumentName = OptionsHelpers.getInstrumentName(option);
    if (instrumentName) {
      instrumentNames.add(instrumentName);
    }
  });

  return Array.from(instrumentNames);
};

/**
 * Gets instrument name from a single option
 *
 * @param option Single option object
 * @returns Instrument name or null if not found
 *
 * @example
 * ```tsx
 * const instrumentName = getInstrumentNameFromOption(option);
 * // Returns: 'BTC-29MAR24-65000-P' or null
 * ```
 */
export const getInstrumentNameFromOption = (option: OptionData): string | null => {
  return OptionsHelpers.getInstrumentName(option) || null;
};
