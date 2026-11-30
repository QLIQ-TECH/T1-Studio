/**
 * Local preview only: an obvious placeholder, so the layout can be checked
 * before real names are entered in the CMS. Production never shows it.
 */
const PREVIEW_NAME =
  process.env.NODE_ENV === "development" ? "Client Name" : "";

export const resolvePersonName = (personName?: string) =>
  personName?.trim() || PREVIEW_NAME;
