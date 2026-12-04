export const MAX_ATTACHMENTS = 5;
export const MAX_ATTACHMENT_TOTAL_BYTES = 10 * 1024 * 1024;

export type AttachmentInput = {
  filename: string;
  contentBase64: string;
  contentType?: string;
};

export type MailAttachment = {
  filename: string;
  content: Buffer;
  contentType?: string;
};

const BASE64_RE = /^[A-Za-z0-9+/]*={0,2}$/;

/**
 * Validates the attachments of a send_email call and decodes them.
 * Throws an Error with a user-facing message; never includes file content in it.
 */
export function decodeAttachments(inputs: AttachmentInput[] | undefined): MailAttachment[] {
  if (!inputs || inputs.length === 0) return [];
  if (inputs.length > MAX_ATTACHMENTS) {
    throw new Error(`Trop de pièces jointes : ${inputs.length} (maximum ${MAX_ATTACHMENTS}).`);
  }

  let total = 0;
  const decoded = inputs.map((input) => {
    const filename = input.filename.trim();
    if (!filename || /[\/\r\n\0]/.test(filename)) {
      throw new Error("Nom de pièce jointe invalide : ni dossier, ni saut de ligne.");
    }
    const b64 = input.contentBase64.replace(/\s+/g, "");
    if (!b64 || b64.length % 4 !== 0 || !BASE64_RE.test(b64)) {
      throw new Error(`Pièce jointe "${filename}" : contenu base64 invalide.`);
    }
    const content = Buffer.from(b64, "base64");
    total += content.length;
    if (total > MAX_ATTACHMENT_TOTAL_BYTES) {
      throw new Error(
        `Pièces jointes trop lourdes : maximum ${MAX_ATTACHMENT_TOTAL_BYTES / (1024 * 1024)} Mo au total.`
      );
    }
    return { filename, content, contentType: input.contentType };
  });
  return decoded;
}
