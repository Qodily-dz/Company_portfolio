export const MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024;
export const JSON_BODY_LIMIT = "15mb";

export function isValidBase64Payload(value: string) {
  return /^[A-Za-z0-9+/]*={0,2}$/.test(value) && value.length % 4 !== 1;
}
