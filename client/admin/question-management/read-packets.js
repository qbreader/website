import JSZip from 'https://cdn.jsdelivr.net/npm/jszip@3.10.1/+esm';

/**
 * @param {File[]} files - JSON files and zips of JSON files
 * @returns {Promise<{ data: object, packetName: string }[]>} sorted so that "Packet 2" precedes "Packet 10"
 */
export default async function readPackets (files) {
  const jsonFiles = [];
  for (const file of files) {
    if (!file.name.endsWith('.zip')) {
      jsonFiles.push({ name: file.name, text: await file.text() });
      continue;
    }

    for (const entry of Object.values((await JSZip.loadAsync(file)).files)) {
      const name = entry.name.split('/').pop();
      // names starting with a dot include the metadata files that macOS adds to zips
      if (
        entry.dir ||
        name.startsWith('.') ||
        !name.endsWith('.json')
      ) {
        continue;
      }
      jsonFiles.push({ name, text: await entry.async('string') });
    }
  }

  return jsonFiles
    .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }))
    .map(({ name, text }) => {
      try {
        return { data: JSON.parse(text), packetName: name.replace(/\.json$/, '') };
      } catch {
        throw new Error(`${name} is not valid JSON.`);
      }
    });
}
