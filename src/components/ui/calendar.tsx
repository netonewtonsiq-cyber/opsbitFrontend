'use client';

import { cn } from '@/lib/utils';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useCallback, useState } from 'react';

export interface CalendarDate {
  date: Date;
  isCurrentMonth: boolean;
  isToday: boolean;
  isSelected: boolean;
  hasEvents?: boolean;
  eventCount?: number;
  disabled?: boolean;
}

export interface CalendarEvent {
  id: string;
  date: Date;
  title: string;
  description?: string;
  color?: 'default' | 'orange' | 'blue' | 'green' | 'red' | 'purple';
}

export interface CalendarProps {
  // Date management
  selectedDate?: Date;
  currentMonth?: Date;
  minDate?: Date;
  maxDate?: Date;

  // Events
  events?: CalendarEvent[];

  // Callbacks
  onDateSelect?: (date: Date) => void;
  onMonthChange?: (month: Date) => void;
  onDateHover?: (date: Date) => void;

  // Customization
  showNavigation?: boolean;
  showWeekdays?: boolean;
  showEventDots?: boolean;
  enableHover?: boolean;
  multiSelect?: boolean;
  selectedDates?: Date[];

  // Styling
  className?: string;
  dateClassName?: (date: CalendarDate) => string;

  // Localization
  locale?: 'pt-BR' | 'en-US';
  weekStartsOn?: 0 | 1; // 0 = Sunday, 1 = Monday

  // Size variants
  size?: 'sm' | 'md' | 'lg';

  // Layout options
  compact?: boolean;
}

const MONTHS_PT = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

const MONTHS_EN = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const WEEKDAYS_PT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const WEEKDAYS_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function Calendar({
  selectedDate,
  currentMonth: controlledMonth,
  minDate,
  maxDate,
  events = [],
  onDateSelect,
  onMonthChange,
  onDateHover,
  showNavigation = true,
  showWeekdays = true,
  showEventDots = true,
  enableHover = true,
  multiSelect = false,
  selectedDates = [],
  className,
  dateClassName,
  locale = 'pt-BR',
  weekStartsOn = 0,
  size = 'md',
  compact = false,
}: CalendarProps) {
  const [internalMonth, setInternalMonth] = useState(controlledMonth || new Date());

  const currentMonth = controlledMonth || internalMonth;
  const months = locale === 'pt-BR' ? MONTHS_PT : MONTHS_EN;
  const weekdays = locale === 'pt-BR' ? WEEKDAYS_PT : WEEKDAYS_EN;

  // Adjust weekdays based on week start
  const adjustedWeekdays = weekStartsOn === 1 ? [...weekdays.slice(1), weekdays[0]] : weekdays;

  // Generate calendar days
  const generateCalendarDays = useCallback((): CalendarDate[] => {
    const firstDay = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);
    const startDate = new Date(firstDay);

    // Adjust start date based on week start preference
    const dayOffset = weekStartsOn === 1 ? (firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1) : firstDay.getDay();

    startDate.setDate(startDate.getDate() - dayOffset);

    const calendarDays: CalendarDate[] = [];
    const currentDate = new Date(startDate);
    const today = new Date();

    for (let i = 0; i < 42; i++) {
      const date = new Date(currentDate);
      const isCurrentMonth = date.getMonth() === currentMonth.getMonth();
      const isToday = date.toDateString() === today.toDateString();

      // Check if date is selected
      let isSelected = false;
      if (multiSelect && selectedDates.length > 0) {
        isSelected = selectedDates.some((d) => d.toDateString() === date.toDateString());
      } else if (selectedDate) {
        isSelected = date.toDateString() === selectedDate.toDateString();
      }

      // Check for events
      const dateEvents = events.filter((event) => event.date.toDateString() === date.toDateString());
      const hasEvents = dateEvents.length > 0;

      // Check if disabled
      const disabled = (minDate && date < minDate) || (maxDate && date > maxDate);

      calendarDays.push({
        date,
        isCurrentMonth,
        isToday,
        isSelected,
        hasEvents,
        eventCount: dateEvents.length,
        disabled,
      });

      currentDate.setDate(currentDate.getDate() + 1);
    }

    return calendarDays;
  }, [currentMonth, selectedDate, selectedDates, events, minDate, maxDate, multiSelect, weekStartsOn]);

  const calendarDays = generateCalendarDays();

  const navigateMonth = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentMonth);
    newDate.setMonth(currentMonth.getMonth() + (direction === 'next' ? 1 : -1));

    if (!controlledMonth) {
      setInternalMonth(newDate);
    }
    onMonthChange?.(newDate);
  };

  const handleDateClick = (calendarDate: CalendarDate) => {
    if (calendarDate.disabled) return;
    onDateSelect?.(calendarDate.date);
  };

  const handleDateHover = (calendarDate: CalendarDate) => {
    if (!enableHover || calendarDate.disabled) return;
    onDateHover?.(calendarDate.date);
  };

  // Size variants
  const sizeClasses = {
    sm: {
      container: 'p-3',
      header: 'mb-3',
      title: 'text-sm',
      weekday: 'text-xs py-1',
      day: compact ? 'w-6 h-4 text-xs' : 'w-6 h-6 text-xs',
      dot: 'w-1 h-1',
    },
    md: {
      container: 'p-4',
      header: 'mb-4',
      title: 'text-base',
      weekday: 'text-xs py-2',
      day: compact ? 'w-8 h-5 text-sm' : 'w-8 h-8 text-sm',
      dot: 'w-1.5 h-1.5',
    },
    lg: {
      container: 'p-6',
      header: 'mb-6',
      title: 'text-lg',
      weekday: 'text-sm py-3',
      day: compact ? 'w-10 h-6 text-base' : 'w-10 h-10 text-base',
      dot: 'w-2 h-2',
    },
  };

  const sizeConfig = sizeClasses[size];

  return (
    <div className={cn('bg-white rounded-2xl', sizeConfig.container, className)}>
      {/* Calendar Header */}
      {showNavigation && (
        <div className={cn('flex items-center justify-between', sizeConfig.header)}>
          <button
            onClick={() => navigateMonth('prev')}
            className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
            aria-label="Previous month"
          >
            <ChevronLeft className="w-5 h-5 text-gray-600" />
          </button>
          <h3 className={cn('font-semibold text-gray-900', sizeConfig.title)}>
            {months[currentMonth.getMonth()]} {currentMonth.getFullYear()}
          </h3>
          <button
            onClick={() => navigateMonth('next')}
            className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
            aria-label="Next month"
          >
            <ChevronRight className="w-5 h-5 text-gray-600" />
          </button>
        </div>
      )}

      {/* Days of week header */}
      {showWeekdays && (
        <div className="grid grid-cols-7 gap-1 mb-2">
          {adjustedWeekdays.map((day) => (
            <div key={day} className={cn('text-center text-gray-500 font-medium', sizeConfig.weekday)}>
              {day}
            </div>
          ))}
        </div>
      )}

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-1">
        {calendarDays.map((calendarDate, index) => {
          const { date, isCurrentMonth, isToday, isSelected, hasEvents, disabled } = calendarDate;

          const defaultClasses = cn(
            'flex items-center justify-center relative rounded-lg transition-colors',
            !compact && 'aspect-square',
            sizeConfig.day,
            // Base styles
            !isCurrentMonth && 'text-gray-300',
            isCurrentMonth && !disabled && 'text-gray-700',
            disabled && 'text-gray-300 cursor-not-allowed',
            // Interactive styles
            !disabled && enableHover && 'hover:bg-gray-100',
            // State styles
            isToday && !isSelected && 'bg-teal-600 text-white font-medium',
            isSelected && 'bg-blue-600 text-white font-medium',
            hasEvents && isCurrentMonth && !isSelected && !isToday && 'bg-orange-100 text-orange-600 font-medium',
          );

          const customClasses = dateClassName?.(calendarDate);
          const finalClasses = customClasses || defaultClasses;

          return (
            <div key={index} className={cn('flex items-center justify-center relative', !compact && 'aspect-square')}>
              <button
                className={finalClasses}
                onClick={() => handleDateClick(calendarDate)}
                onMouseEnter={() => handleDateHover(calendarDate)}
                disabled={disabled}
                aria-label={`Select ${date.toLocaleDateString(locale)}`}
              >
                {date.getDate()}

                {/* Event indicators */}
                {showEventDots && hasEvents && isCurrentMonth && (
                  <div className={cn('absolute -top-1 -right-1 bg-orange-500 rounded-full', sizeConfig.dot)} />
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// Utility functions for calendar operations
export const calendarUtils = {
  isSameDay: (date1: Date, date2: Date): boolean => {
    return date1.toDateString() === date2.toDateString();
  },

  isSameMonth: (date1: Date, date2: Date): boolean => {
    return date1.getFullYear() === date2.getFullYear() && date1.getMonth() === date2.getMonth();
  },

  addDays: (date: Date, days: number): Date => {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
  },

  addMonths: (date: Date, months: number): Date => {
    const result = new Date(date);
    result.setMonth(result.getMonth() + months);
    return result;
  },

  startOfWeek: (date: Date, weekStartsOn: 0 | 1 = 0): Date => {
    const result = new Date(date);
    const day = result.getDay();
    const diff = weekStartsOn === 1 ? (day === 0 ? 6 : day - 1) : day;
    result.setDate(result.getDate() - diff);
    return result;
  },

  endOfWeek: (date: Date, weekStartsOn: 0 | 1 = 0): Date => {
    const result = calendarUtils.startOfWeek(date, weekStartsOn);
    result.setDate(result.getDate() + 6);
    return result;
  },

  getDaysInMonth: (date: Date): number => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  },

  formatDate: (date: Date, locale: 'pt-BR' | 'en-US' = 'pt-BR'): string => {
    return date.toLocaleDateString(locale === 'pt-BR' ? 'pt-BR' : 'en-US');
  },
};
