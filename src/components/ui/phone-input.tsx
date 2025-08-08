import { Button } from '@/components/ui/button';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import countryCodes from '@/constants/country-codes';
import { Check, ChevronDown } from 'lucide-react';
import { forwardRef, useState } from 'react';

interface PhoneInputProps {
  value?: string;
  onChange?: (value: string) => void;
  countryCode?: string;
  onCountryCodeChange?: (countryCode: string) => void;
  placeholder?: string;
  className?: string;
  error?: boolean;
  disabled?: boolean;
  id?: string;
}

// Phone mask function
const formatPhoneNumber = (value: string): string => {
  // Remove all non-digits
  const digits = value.replace(/\D/g, '');

  // Apply Brazilian phone format: (XX) XXXXX-XXXX or (XX) XXXX-XXXX
  if (digits.length <= 2) {
    return digits;
  } else if (digits.length <= 3) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  } else if (digits.length <= 7) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}`;
  } else if (digits.length <= 11) {
    const hasNinthDigit = digits.length === 11;
    if (hasNinthDigit) {
      return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7, 11)}`;
    } else {
      return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6, 10)}`;
    }
  } else {
    // Limit to 11 digits max
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7, 11)}`;
  }
};

export const PhoneInput = forwardRef<HTMLInputElement, PhoneInputProps>(
  (
    {
      value = '',
      onChange,
      countryCode = '+55',
      onCountryCodeChange,
      placeholder = 'Seu telefone',
      className = '',
      error = false,
      disabled = false,
      id,
      ...props
    },
    ref,
  ) => {
    const [countryCodeOpen, setCountryCodeOpen] = useState(false);

    const selectedCountry = countryCodes.find((country) => country.code === countryCode) || countryCodes[0];

    const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const formattedPhone = formatPhoneNumber(e.target.value);
      onChange?.(formattedPhone);
    };

    const handleCountryCodeChange = (newCountryCode: string) => {
      onCountryCodeChange?.(newCountryCode);
      setCountryCodeOpen(false);
    };

    return (
      <div
        className={`flex rounded-full bg-white border overflow-hidden ${
          error ? 'border-red-500' : 'border-gray-200 lg:border-input focus-within:border-gray-400'
        } ${className}`}
      >
        {/* Country Code Select */}
        <div className="bg-gray-50 border-r border-gray-200">
          <Popover open={countryCodeOpen} onOpenChange={setCountryCodeOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                role="combobox"
                aria-expanded={countryCodeOpen}
                disabled={disabled}
                className="h-14 lg:h-12 border-0 bg-transparent rounded-none px-4 lg:px-3 hover:bg-gray-100 transition-colors justify-between"
              >
                <div className="flex items-center gap-2">
                  <span className="text-lg">{selectedCountry.flag}</span>
                  <span className="text-gray-700 text-sm font-medium">{selectedCountry.code}</span>
                </div>
                <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[300px] p-0" align="start">
              <Command>
                <CommandInput placeholder="Buscar país..." />
                <CommandList>
                  <CommandEmpty>Nenhum país encontrado.</CommandEmpty>
                  <CommandGroup>
                    {countryCodes.map((country) => (
                      <CommandItem
                        key={country.code}
                        value={`${country.country} ${country.code}`}
                        onSelect={() => handleCountryCodeChange(country.code)}
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-lg">{country.flag}</span>
                          <span className="text-sm font-medium text-gray-700">{country.code}</span>
                          <span className="text-sm text-gray-500">{country.country}</span>
                        </div>
                        <Check
                          className={`ml-auto h-4 w-4 ${countryCode === country.code ? 'opacity-100' : 'opacity-0'}`}
                        />
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
        </div>

        {/* Phone Input */}
        <Input
          ref={ref}
          id={id}
          type="tel"
          placeholder={placeholder}
          value={value}
          onChange={handlePhoneChange}
          disabled={disabled}
          className="flex-1 border-0 rounded-none bg-transparent focus:ring-0 focus:outline-none h-14 lg:h-12"
          {...props}
        />
      </div>
    );
  },
);

PhoneInput.displayName = 'PhoneInput';

// Validation function for phone numbers
export const validatePhone = (phone: string): string | true => {
  if (!phone.trim()) return 'Telefone é obrigatório';

  // Remove all non-digits to check length
  const digits = phone.replace(/\D/g, '');

  // Brazilian phone numbers should have 10 or 11 digits
  if (digits.length < 10 || digits.length > 11) {
    return 'Telefone deve ter 10 ou 11 dígitos';
  }

  // Check if the format is correct
  const phoneRegex = /^\(\d{2}\)\s\d{4,5}-\d{4}$/;
  if (!phoneRegex.test(phone)) return 'Telefone inválido';

  return true;
};

export { formatPhoneNumber };
