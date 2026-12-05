const PRAYER_ORDER = [
    'fajr',
    'sunrise',
    'dhuhr',
    'asr',
    'maghrib',
    'isha'
];
function pad2(n) {
    return n < 10 ? `0${n}` : `${n}`;
}
export function formatTime(date, twentyFourHour) {
    const hours = date.getHours();
    const minutes = pad2(date.getMinutes());
    if (twentyFourHour) {
        return `${pad2(hours)}:${minutes}`;
    }
    const period = hours >= 12 ? 'PM' : 'AM';
    const hour12 = hours % 12 === 0 ? 12 : hours % 12;
    return `${hour12}:${minutes} ${period}`;
}
export function formatCountdown(now, target) {
    const nowMs = now.getTime();
    const targetMs = target.getTime();
    let diffMs;
    let prefix;
    if (nowMs < targetMs) {
        diffMs = targetMs - nowMs;
        prefix = '−';
    }
    else {
        diffMs = nowMs - targetMs;
        prefix = '+';
    }
    const hours = Math.floor(diffMs / 3600000);
    const minutes = Math.floor((diffMs % 3600000) / 60000);
    const seconds = Math.floor((diffMs % 60000) / 1000);
    return `${prefix}${hours ? `${hours}h ` : ''}${minutes}m ${pad2(seconds)}s`;
}
export function formatCompactCountdown(now, target) {
    const nowMs = now.getTime();
    const targetMs = target.getTime();
    let diffMs;
    let prefix;
    if (nowMs < targetMs) {
        diffMs = targetMs - nowMs;
        prefix = '−';
    }
    else {
        diffMs = nowMs - targetMs;
        prefix = '+';
    }
    const hours = Math.floor(diffMs / 3600000);
    const minutes = Math.floor((diffMs % 3600000) / 60000);
    const seconds = Math.floor((diffMs % 60000) / 1000);
    return hours > 0
        ? `${prefix}${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}`
        : `${prefix}${pad2(minutes)}:${pad2(seconds)}`;
}
export function getPrayerWindowStatuses(times, now, windowMinutes = 30) {
    const windowMs = windowMinutes * 60000;
    const nowMs = now.getTime();
    return PRAYER_ORDER.map((prayer) => {
        const time = times[prayer];
        const timeMs = time.getTime();
        const isActiveWindow = nowMs >= timeMs - windowMs && nowMs <= timeMs + windowMs;
        return {
            prayer,
            time,
            isActiveWindow,
            countdown: isActiveWindow ? formatCountdown(now, time) : null
        };
    });
}
