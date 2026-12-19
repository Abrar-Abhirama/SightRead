export const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png"] as const;

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

export const ACCEPT_ATTRIBUTE = ACCEPTED_IMAGE_TYPES.join(",");
