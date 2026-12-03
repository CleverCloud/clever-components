import { DateFormatter } from '../../lib/date/date-formatter.js';
import { MemoryCache } from '../../lib/memory-cache.js';

/**
 * @import { DateDisplay } from './date-display.types.js'
 * @import { DateFormattedPart, DateFormattedParts, Timezone } from '../../lib/date/date.types.js'
 */

/** @type {Array<DateFormattedPart>} */
const DATE_FORMATTED_PARTS = ['date', 'separator', 'time', 'millisecond', 'timezone'];

/** @type {Array<DateDisplay>} */
export const DATE_DISPLAYS = ['none', 'datetime-iso', 'time-iso', 'datetime-short', 'time-short'];

/** @type {Array<Timezone>} */
export const TIMEZONES = ['local', 'UTC'];

/**
 * A date displayer using DateFormatter internally.
 */
export class DateDisplayer {
  /**
   * @param {DateDisplay} display
   * @param {Timezone} timezone
   */
  constructor(display, timezone) {
    /** @type {DateDisplay} */
    this._display = display;

    /** @type {Timezone} */
    this._timezone = timezone;

    /** @type {boolean} */
    this._isDateIncluded = this.display === 'datetime-iso' || this.display === 'datetime-short';

    const isIso = this.display === 'datetime-iso' || this.display === 'time-iso';
    const dateFormat = isIso ? 'datetime-iso' : 'datetime-short';
    this._dateFormatter = new DateFormatter(dateFormat, this.timezone);

    /** @type {MemoryCache<Date|number, DateFormattedParts>} */
    this._cache = new MemoryCache(
      (date) => this._getFormatToParts(date),
      1000,
      (date) => Number(date),
    );
  }

  /**
   * @return {DateDisplay}
   */
  get display() {
    return this._display;
  }

  /**
   * @return {Timezone}
   */
  get timezone() {
    return this._timezone;
  }

  /**
   * @param {Date|number} date - The date to format, or its timestamp in milliseconds
   * @return {string} - The date formatted according to the format specified in constructor.
   */
  format(date) {
    if (this.display === 'none') {
      return '';
    }

    const parts = this.formatToParts(date);

    return DATE_FORMATTED_PARTS.map((part) => parts[part])
      .filter((partValue) => partValue != null)
      .join('');
  }

  /**
   * @param {Date|number} date - The date to format, or its timestamp in milliseconds
   * @param {(part: DateFormattedPart, partValue: string) => R} mapper - The function to apply to each part
   * @return {Array<R>} - The array resulting of the transformation of the given `mapper` on each part
   * @template R
   */
  formatAndMapParts(date, mapper) {
    if (this.display === 'none') {
      return [];
    }

    const parts = this.formatToParts(date);

    return DATE_FORMATTED_PARTS.map((part) => [part, parts[part]])
      .filter(([_, partValue]) => partValue != null)
      .map(([part, partValue]) => mapper(/** @type {DateFormattedPart} */ (part), partValue));
  }

  /**
   * @param {Date|number} date - The date to format, or its timestamp in milliseconds
   * @return {Partial<DateFormattedParts>}
   */
  formatToParts(date) {
    if (this._display === 'none') {
      return {};
    }

    return this._cache.get(date);
  }

  /**
   * @param {Date|number} date - The date to format, or its timestamp in milliseconds
   * @return {DateFormattedParts}
   */
  _getFormatToParts(date) {
    const dateFormattedParts = this._dateFormatter.formatToParts(date);

    if (!this._isDateIncluded) {
      delete dateFormattedParts.date;
      delete dateFormattedParts.separator;
    }

    return dateFormattedParts;
  }
}
