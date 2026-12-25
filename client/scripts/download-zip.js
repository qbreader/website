import JSZip from 'https://cdn.jsdelivr.net/npm/jszip@3.10.1/+esm';

/**
 * Downloads a zip of text files.
 * @param {object} params
 * @param {string} params.filename - The name of the zip.
 * @param {{ content: string, name: string }[]} params.files
 */
export default async function downloadZip ({ filename, files }) {
  // JSZip stores UTC, but zip readers expect local time.
  const now = new Date();
  const date = new Date(now.getTime() - now.getTimezoneOffset() * 60 * 1000);

  const zip = new JSZip();
  for (const { content, name } of files) {
    zip.file(name, content, { date });
  }

  const a = document.createElement('a');
  a.href = URL.createObjectURL(await zip.generateAsync({ type: 'blob' }));
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 0);
}
