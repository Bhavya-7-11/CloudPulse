export const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export const formatDuration = (minutes) => {
  if (minutes == null) return "N/A";

  if (minutes < 60) {
    return `${minutes.toFixed(1)} min`;
  }

  if (minutes < 1440) {
    return `${(minutes / 60).toFixed(1)} hrs`;
  }

  return `${(minutes / 1440).toFixed(1)} days`;
};