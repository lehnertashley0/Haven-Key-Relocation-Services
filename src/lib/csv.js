function cell(value) {
  let text = Array.isArray(value) ? value.join("; ") : String(value ?? "");
  // Clients type some of these values. A leading = + - or @ would run as a formula in Excel.
  if (/^[=+\-@\t\r]/.test(text) && typeof value !== "number") text = `'${text}`;
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** `columns` is a list of [heading, field name or function]. */
export function toCsv(rows, columns) {
  const lines = rows.map((row) =>
    columns.map(([, field]) => cell(typeof field === "function" ? field(row) : row[field])).join(","),
  );
  return [columns.map(([heading]) => cell(heading)).join(","), ...lines].join("\r\n");
}

export function downloadCsv(filename, rows, columns) {
  // The byte order mark makes Excel read accents correctly.
  const blob = new Blob(["\uFEFF", toCsv(rows, columns)], { type: "text/csv;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

export const CLIENT_COLUMNS = [
  ["Name", "customer_name"], ["Email", "customer_email"], ["Phone", "phone"], ["Stage", "stage"],
  ["Specialist", "specialist_name"], ["From city", "current_city"], ["From state", "current_state"],
  ["To city", "destination_city"], ["To state", "destination_state"], ["Move date", "relocation_date"],
  ["Rent or buy", "move_type"], ["Budget", "max_budget"], ["Bedrooms", "bedrooms"],
  ["Bathrooms", "bathrooms"], ["Property type", "property_type"], ["Added", "created_date"],
];

export const INQUIRY_COLUMNS = [
  ["Name", "name"], ["Email", "email"], ["Phone", "phone"], ["Message", "message"],
  ["Status", "status"], ["Received", "created_date"],
];

export const PARTNER_COLUMNS = [
  ["Name", "name"], ["Category", "category"], ["Contact", "contact_name"], ["Email", "email"],
  ["Phone", "phone"], ["Website", "website"], ["Service area", "service_area"],
  ["Preferred", (partner) => (partner.preferred ? "Yes" : "No")], ["Notes", "notes"],
];
