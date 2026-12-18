const { startOfUtcDay } = require('./helpers');

describe('startOfUtcDay', () => {
  it('should return midnight UTC for current date', () => {
    const now = new Date();
    const midnight = startOfUtcDay();
    
    // Should be same date as now (same day)
    expect(midnight.getDate()).toBe(now.getDate());
    expect(midnight.getUTCHours()).toBe(0);
    expect(midnight.getUTCMinutes()).toBe(0);
    expect(midnight.getUTCSeconds()).toBe(0);
    expect(midnight.getUTCMilliseconds()).toBe(0);
  });
});