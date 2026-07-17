const MONTH_LABELS = [
  "",
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export function formatMonthlySales(monthlySales) {
  if (!Array.isArray(monthlySales) || monthlySales.length === 0) return [];

  return [...monthlySales]
    .sort((a, b) => {
      const yearA = a?._id?.year ?? 0;
      const yearB = b?._id?.year ?? 0;
      if (yearA !== yearB) return yearA - yearB;
      return (a?._id?.month ?? 0) - (b?._id?.month ?? 0);
    })
    .map((item) => {
      const year = item?._id?.year;
      const month = item?._id?.month;
      const monthLabel = MONTH_LABELS[month] || "?";
      const yearLabel = year ? String(year).slice(-2) : "";

      return {
        label: `${monthLabel} '${yearLabel}`,
        revenue: Number(item?.revenue || 0),
        orders: Number(item?.orders || 0),
      };
    });
}
