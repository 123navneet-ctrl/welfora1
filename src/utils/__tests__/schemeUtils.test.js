import {
  parseDemoDeadline,
  formatDaysRemaining,
  assessSchemeFit,
} from '../schemeUtils';

describe('schemeUtils unit tests', () => {
  describe('parseDemoDeadline', () => {
    test('parses valid DD MMM YYYY dates', () => {
      const parsed = parseDemoDeadline('15 Jan 2027');
      expect(parsed).toBeInstanceOf(Date);
      expect(parsed.getFullYear()).toBe(2027);
      expect(parsed.getMonth()).toBe(0);
      expect(parsed.getDate()).toBe(15);
    });

    test('returns null for open-ended or invalid deadline strings', () => {
      expect(parseDemoDeadline('Open year-round')).toBeNull();
      expect(parseDemoDeadline('32 Xyz 2026')).toBeNull();
      expect(parseDemoDeadline('')).toBeNull();
    });
  });

  describe('formatDaysRemaining', () => {
    test('formats past, today, tomorrow, and future dates clearly', () => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const yesterday = new Date(today.getTime() - 86400000);
      const tomorrow = new Date(today.getTime() + 86400000);
      const inFiveDays = new Date(today.getTime() + 5 * 86400000);

      expect(formatDaysRemaining(yesterday)).toBe('Past date · verify status');
      expect(formatDaysRemaining(today)).toBe('Today · verify officially');
      expect(formatDaysRemaining(tomorrow)).toBe('1 day left · demo date');
      expect(formatDaysRemaining(inFiveDays)).toBe('5 days left · demo date');
    });
  });

  describe('assessSchemeFit', () => {
    test('scores student higher for Education schemes with All India coverage', () => {
      const scheme = { category: 'Education', state: 'All India' };
      const profile = { occupation: 'Student', income: '200000', state: 'Punjab' };
      const result = assessSchemeFit(scheme, profile);

      expect(result.score).toBe(88);
      expect(result.reasons.length).toBeGreaterThanOrEqual(2);
    });

    test('caps fit score at 98 and provides fallback reason when no rules match', () => {
      const farmerScheme = { category: 'Agriculture', state: 'All India' };
      const farmerProfile = { occupation: 'Farmer', income: '100000', state: 'Punjab' };
      expect(assessSchemeFit(farmerScheme, farmerProfile).score).toBeLessThanOrEqual(98);

      const neutralScheme = { category: 'Healthcare', state: 'Urban areas' };
      const neutralProfile = { occupation: 'Other', income: '800000', state: 'Delhi' };
      const neutralFit = assessSchemeFit(neutralScheme, neutralProfile);
      expect(neutralFit.score).toBe(42);
      expect(neutralFit.reasons[0]).toMatch(/Review the official criteria/i);
    });
  });
});
