// Run with npm run compile && node --test test.js.
const assert = require('node:assert/strict');
const { test } = require('node:test');
const { gitDateBounds, localDateFromKey, localDateKey, monthStartStr, weekStartStr } = require('./out/utils/dates');

function inZone(zone, run) {
    const previous = process.env.TZ;
    try {
        process.env.TZ = zone;
        run();
    } finally {
        if (previous === undefined) delete process.env.TZ;
        else process.env.TZ = previous;
    }
}

test('late Saturday in California is still in January and the previous week', () => {
    inZone('America/Los_Angeles', () => {
        const now = new Date('2026-01-31T23:30:00-08:00');
        assert.equal(localDateKey(now), '2026-01-31');
        assert.equal(localDateFromKey('2026-01-31').getDay(), 6);
        assert.equal(weekStartStr(0, now), '2026-01-25');
        assert.equal(monthStartStr(now), '2026-01');
        assert.deepEqual(gitDateBounds(now), {
            today: '2026-01-31T00:00:00-08:00',
            week: '2026-01-25T00:00:00-08:00',
            month: '2026-01-01T00:00:00-08:00',
            until: '2026-01-31T23:59:59-08:00',
        });
    });
});

test('early Sunday in Nepal starts a new week and month before UTC', () => {
    inZone('Asia/Kathmandu', () => {
        const now = new Date('2026-02-01T00:30:00+05:45');
        assert.equal(localDateKey(now), '2026-02-01');
        assert.equal(weekStartStr(1, now), '2026-01-25');
        assert.equal(monthStartStr(now), '2026-02');
        assert.deepEqual(gitDateBounds(now), {
            today: '2026-02-01T00:00:00+05:45',
            week: '2026-02-01T00:00:00+05:45',
            month: '2026-02-01T00:00:00+05:45',
            until: '2026-02-01T23:59:59+05:45',
        });
    });
});

test('yesterday and both Git boundaries follow daylight saving changes', () => {
    inZone('America/New_York', () => {
        const spring = new Date('2026-03-09T00:30:00-04:00');
        assert.equal(localDateKey(spring, 1), '2026-03-08');
        const fall = new Date('2026-11-01T23:30:00-05:00');
        assert.equal(localDateKey(fall, 1), '2026-10-31');
        assert.equal(gitDateBounds(fall).today, '2026-11-01T00:00:00-04:00');
        assert.equal(gitDateBounds(fall).until, '2026-11-01T23:59:59-05:00');
    });
});
