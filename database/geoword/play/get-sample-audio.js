import { geoword } from '../../collections.js';

export default async function getSampleAudio ({ packetName }) {
  const packet = await geoword.packets.findOne({ name: packetName });
  if (!packet) { return null; }

  const sampleAudioFile = await geoword.sampleAudio.findOne({ _id: packet.sample_audio_id });
  if (!sampleAudioFile) { return null; }

  return sampleAudioFile.audio.buffer;
}
