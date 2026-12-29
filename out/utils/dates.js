"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.localDateKey = localDateKey;
exports.localDateFromKey = localDateFromKey;
exports.weekStartStr = weekStartStr;
exports.monthStartStr = monthStartStr;
exports.gitDateBounds = gitDateBounds;
const pad = (value) => String(value).padStart(2, '0');
/** Use calendar days, including when yesterday was 23 or 25 hours long. */
function localDateKey(date, daysAgo = 0) {
    const day = new Date(date);
    day.setDate(day.getDate() - daysAgo);
    const year = String(day.getFullYear()).padStart(4, '0');
    return `${year}-${pad(day.getMonth() + 1)}-${pad(day.getDate())}`;
}
/** A bare YYYY-MM-DD string would be parsed as UTC. */
function localDateFromKey(key) {
    return new Date(`${key}T00:00:00`);
}
function weekStartStr(weeksAgo = 0, now = new Date()) {
    return localDateKey(now, now.getDay() + weeksAgo * 7);
}
function monthStartStr(now = new Date()) {
    return localDateKey(now).slice(0, 7);
}
function gitTimestamp(date) {
    // Each boundary has its own offset when the range crosses a DST transition.
    const offset = -date.getTimezoneOffset();
    const sign = offset < 0 ? '-' : '+';
    const hours = pad(Math.floor(Math.abs(offset) / 60));
    const minutes = pad(Math.abs(offset) % 60);
    const time = [date.getHours(), date.getMinutes(), date.getSeconds()].map(pad).join(':');
    return `${localDateKey(date)}T${time}${sign}${hours}:${minutes}`;
}
function gitDateBounds(now = new Date()) {
    const today = localDateKey(now);
    return {
        today: gitTimestamp(localDateFromKey(today)),
        week: gitTimestamp(localDateFromKey(weekStartStr(0, now))),
        month: gitTimestamp(localDateFromKey(`${monthStartStr(now)}-01`)),
        until: gitTimestamp(new Date(`${today}T23:59:59`)),
    };
}
