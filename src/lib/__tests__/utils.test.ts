import { describe, it, expect } from 'vitest';
import { formatPrice } from '../utils';

describe('utils', () => {
  describe('formatPrice', () => {
    it('should format monthly prices correctly', () => {
      expect(formatPrice(9, 'monthly')).toBe('$9/mo');
      expect(formatPrice(12, 'monthly')).toBe('$12/mo');
      expect(formatPrice(15, 'monthly')).toBe('$15/mo');
    });

    it('should format yearly prices correctly', () => {
      expect(formatPrice(90, 'yearly')).toBe('$90/yr');
      expect(formatPrice(120, 'yearly')).toBe('$120/yr');
      expect(formatPrice(150, 'yearly')).toBe('$150/yr');
    });

    it('should handle zero prices', () => {
      expect(formatPrice(0, 'monthly')).toBe('$0/mo');
      expect(formatPrice(0, 'yearly')).toBe('$0/yr');
    });

    it('should handle large prices', () => {
      expect(formatPrice(999, 'monthly')).toBe('$999/mo');
      expect(formatPrice(1200, 'yearly')).toBe('$1200/yr');
    });

    it('should handle decimal prices', () => {
      expect(formatPrice(9.99, 'monthly')).toBe('$9.99/mo');
      expect(formatPrice(99.5, 'yearly')).toBe('$99.5/yr');
    });
  });
});
