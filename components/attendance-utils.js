export function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, character => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[character]));
}

export function formatDisplayDate(dateStr) {
    if (!dateStr || dateStr.length < 10) return dateStr || '';
    const [year, month, day] = dateStr.split('-');
    return `${day}/${month}/${year}`;
}

export function parseTime(value) {
    const match = typeof value === 'string' ? value.match(/^(\d{1,2}):(\d{2})/) : null;
    return match ? Number(match[1]) * 60 + Number(match[2]) : null;
}

export function getEarlyLeaveText(diffMinutes) {
    const safeMinutes = Math.max(0, Number(diffMinutes) || 0);
    const hours = Math.floor(safeMinutes / 60);
    const minutes = safeMinutes % 60;
    if (!hours) return `${minutes} phút`;
    if (!minutes) return `${hours} giờ`;
    return `${hours} giờ ${minutes} phút`;
}
