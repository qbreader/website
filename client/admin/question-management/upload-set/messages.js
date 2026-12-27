export function getPreviewMessage ({ numPackets, setName }) {
  if (numPackets === 0) { return `${setName} is a new set and will be created.`; }
  return `${setName} already has ${numPackets} packets. Uploading overwrites questions with the same packet and question numbers.`;
}

export function getSuccessMessage ({ bonusesNotInUpload, numPackets, setName, tossupsNotInUpload }) {
  const message = `Uploaded ${numPackets} packets to ${setName}.`;
  const leftovers = bonusesNotInUpload + tossupsNotInUpload;
  if (leftovers === 0) { return message; }
  return `${message} ${leftovers} existing questions were not in the upload and were left alone.`;
}
