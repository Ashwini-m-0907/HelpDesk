export const STATUSES = ["Open", "In Progress", "Resolved", "Closed"];
export const PRIORITIES = ["Low", "Medium", "High"];
export const dateLabel = value => new Date(value).toLocaleDateString(undefined, {
  month: "short", day: "numeric", year: "numeric",
});
export const statusClass = value => value.toLowerCase().replaceAll(" ", "-");
