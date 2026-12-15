const pad = (n) => String(n).padStart(2, "0");

export const toDayKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const todayKey = () => toDayKey(new Date());

export const parseDayKey = (key) => {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
};

export const addDays = (key, n) => {
  const d = parseDayKey(key);
  d.setDate(d.getDate() + n);
  return toDayKey(d);
};

export const daysBetween = (fromKey, toKey) =>
  Math.round((parseDayKey(toKey) - parseDayKey(fromKey)) / 86400000);

export const formatDay = (key, opts = { weekday: "short", day: "numeric", month: "short" }) =>
  parseDayKey(key).toLocaleDateString(undefined, opts);

export const relativeDayLabel = (key) => {
  const diff = daysBetween(key, todayKey());
  if (diff === 0) return "Today";
  if (diff === 1) return "Yesterday";
  return formatDay(key, { day: "numeric", month: "short", year: "numeric" });
};

export const groupByDate = (items) =>
  items.reduce((groups, item) => {
    const last = groups[groups.length - 1];
    if (last && last.date === item.date) last.items.push(item);
    else groups.push({ date: item.date, items: [item] });
    return groups;
  }, []);
