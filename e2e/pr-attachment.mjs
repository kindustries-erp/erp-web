// Tệp đính kèm cho đề nghị mua garage: gửi duyệt bắt buộc có ít nhất 1 tệp.
export const PR_PNG_FILE = {
  name: "e2e.png",
  mimeType: "image/png",
  buffer: Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=",
    "base64",
  ),
};

export async function attachPrFile(apiUrl, session, requestId) {
  const form = new FormData();
  form.append(
    "files",
    new Blob([PR_PNG_FILE.buffer], { type: "image/png" }),
    PR_PNG_FILE.name,
  );
  const r = await fetch(
    `${apiUrl}/api/v2/procurement-requests-garage/${requestId}/attachments`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${session.token}` },
      body: form,
    },
  );
  if (!r.ok) throw new Error(`attach ${requestId} -> ${r.status}`);
}
