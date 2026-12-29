import { accountInfo, qbreader } from '../../collections.js';
import { unformatString } from '../../../shared/string-utils.js';

import { ObjectId } from 'mongodb';

/**
 * Upload a packet without deleting existing `_id` references.
 * Creates new packets _as needed_.
 * @param {object} params
 * @param {{ bonuses: object[], tossups: object[] }} params.data - the contents of the packet
 * @param {string} params.packetName
 * @param {number} params.packetNumber
 * @param {boolean} [params.preserveCategory=false] - whether to keep the category of existing questions. Defaults to `false`.
 * @param {string} params.setName - the name of a set that already exists
 * @param {boolean} [params.shiftPacketNumbers=false] - whether to shift the packet numbers of existing packets. Defaults to `false`.
 * @param {boolean} [params.zeroIndexQuestions=false] - whether question numbering starts at 0 or 1. Defaults to 1.
 * @returns {Promise<{ bonusesNotInUpload: number, packetAlreadyExists: boolean, tossupsNotInUpload: number }>} the number of existing questions that the upload did not overwrite, and whether the packet existed before
 */
export default async function upsertPacket ({ data, packetName, packetNumber, preserveCategory = false, setName, shiftPacketNumbers = false, zeroIndexQuestions = false }) {
  const tossupBulk = qbreader.tossups.initializeUnorderedBulkOp();
  const bonusBulk = qbreader.bonuses.initializeUnorderedBulkOp();
  const perTossupDataBulk = accountInfo.perTossupData.initializeUnorderedBulkOp();
  const perBonusDataBulk = accountInfo.perBonusData.initializeUnorderedBulkOp();

  let packetAlreadyExists = false;

  const set = await qbreader.sets.findOne({ name: setName });
  const packet = await qbreader.packets.findOne({ 'set._id': set._id, number: packetNumber });

  if (shiftPacketNumbers) {
    await qbreader.packets.dropIndex('set.name_1_number_1');
    await qbreader.tossups.updateMany({ 'set._id': set._id, 'packet.number': { $gte: packetNumber } }, { $inc: { 'packet.number': 1 } });
    await qbreader.bonuses.updateMany({ 'set._id': set._id, 'packet.number': { $gte: packetNumber } }, { $inc: { 'packet.number': 1 } });
    await qbreader.packets.updateMany({ 'set._id': set._id, number: { $gte: packetNumber } }, { $inc: { number: 1 } });
  } else if (packet) {
    packetAlreadyExists = true;
  }

  const packetId = packetAlreadyExists ? packet._id : new ObjectId();

  if (packetAlreadyExists) {
    await qbreader.packets.updateOne({ _id: packetId }, { $set: { name: packetName } });
    await qbreader.tossups.updateMany({ 'packet._id': packetId }, { $set: { 'packet.name': packetName } });
    await qbreader.bonuses.updateMany({ 'packet._id': packetId }, { $set: { 'packet.name': packetName } });
  } else {
    await qbreader.packets.insertOne({ _id: packetId, name: packetName, number: packetNumber, set: { _id: set._id, name: setName } });
  }

  const tossupCount = await qbreader.tossups.countDocuments({ 'packet._id': packetId });

  for (const [index, tossup] of data.tossups.entries()) {
    const number = zeroIndexQuestions ? index : index + 1;

    tossup.question = tossup.question.replace(/ {2,}/g, ' ');
    tossup.question_sanitized = unformatString(tossup.question_sanitized.replace(/ {2,}/g, ' '));
    tossup.answer = tossup.answer.replace(/ {2,}/g, ' ');
    tossup.answer_sanitized = unformatString(tossup.answer_sanitized.replace(/ {2,}/g, ' '));

    const updateDoc = {
      $set: {
        question: tossup.question,
        question_sanitized: tossup.question_sanitized,
        answer: tossup.answer,
        answer_sanitized: tossup.answer_sanitized,
        updatedAt: new Date(),
        category: tossup.category,
        subcategory: tossup.subcategory
      },
      $unset: {
        reports: ''
      }
    };

    if (tossup.alternate_subcategory) {
      updateDoc.$set.alternate_subcategory = tossup.alternate_subcategory;
    } else {
      updateDoc.$unset.alternate_subcategory = '';
    }

    if (index < tossupCount && packetAlreadyExists) {
      if (preserveCategory) {
        delete updateDoc.$set.category;
        delete updateDoc.$set.subcategory;
        delete updateDoc.$set.alternate_subcategory;
        delete updateDoc.$unset.alternate_subcategory;
      }
      updateDoc.$set['packet.name'] = packetName;
      const statsUpdateDoc = { $set: { difficulty: set.difficulty } };
      if (!preserveCategory) {
        statsUpdateDoc.$set.category = tossup.category;
        statsUpdateDoc.$set.subcategory = tossup.subcategory;
        if (tossup.alternate_subcategory) {
          statsUpdateDoc.$set.alternate_subcategory = tossup.alternate_subcategory;
        } else {
          statsUpdateDoc.$unset = { alternate_subcategory: tossup.alternate_subcategory };
        }
      }
      const { _id } = await qbreader.tossups.findOneAndUpdate({ 'packet._id': packetId, number }, updateDoc);
      await accountInfo.perTossupData.updateOne({ _id }, statsUpdateDoc);
    } else {
      const tossupId = new ObjectId();
      tossupBulk.insert({
        ...updateDoc.$set,
        _id: tossupId,
        number,
        difficulty: set.difficulty,
        packet: {
          _id: packetId,
          name: packetName,
          number: packetNumber
        },
        set: {
          _id: set._id,
          name: setName,
          year: set.year,
          standard: set.standard
        }
      });
      perTossupDataBulk.insert({
        _id: tossupId,
        category: tossup.category,
        data: [],
        difficulty: set.difficulty,
        set_id: set._id,
        subcategory: tossup.subcategory,
        ...(tossup.alternate_subcategory && { alternate_subcategory: tossup.alternate_subcategory })
      });
    }
  }

  const bonusCount = await qbreader.bonuses.countDocuments({ 'packet._id': packetId });

  for (const [index, bonus] of data.bonuses.entries()) {
    const number = zeroIndexQuestions ? index : index + 1;

    bonus.leadin = bonus.leadin.replace(/ {2,}/g, ' ');
    bonus.leadin_sanitized = unformatString(bonus.leadin_sanitized.replace(/ {2,}/g, ' '));

    for (let i = 0; i < bonus.parts.length; i++) {
      bonus.parts[i] = bonus.parts[i].replace(/ {2,}/g, ' ');
      bonus.parts_sanitized[i] = unformatString(bonus.parts_sanitized[i].replace(/ {2,}/g, ' '));
    }

    for (let i = 0; i < bonus.answers.length; i++) {
      bonus.answers[i] = bonus.answers[i].replace(/ {2,}/g, ' ');
      bonus.answers_sanitized[i] = unformatString(bonus.answers_sanitized[i].replace(/ {2,}/g, ' '));
    }

    const updateDoc = {
      $set: {
        leadin: bonus.leadin,
        leadin_sanitized: bonus.leadin_sanitized,
        parts: bonus.parts,
        parts_sanitized: bonus.parts_sanitized,
        answers: bonus.answers,
        answers_sanitized: bonus.answers_sanitized,
        updatedAt: new Date(),
        category: bonus.category,
        subcategory: bonus.subcategory
      },
      $unset: {
        reports: ''
      }
    };

    if (bonus.alternate_subcategory) {
      updateDoc.$set.alternate_subcategory = bonus.alternate_subcategory;
    } else {
      updateDoc.$unset.alternate_subcategory = '';
    }

    if (bonus.values) {
      updateDoc.$set.values = bonus.values;
    }

    if (bonus.difficultyModifiers) {
      updateDoc.$set.difficultyModifiers = bonus.difficultyModifiers;
    }

    if (index < bonusCount && packetAlreadyExists) {
      if (preserveCategory) {
        delete updateDoc.$set.category;
        delete updateDoc.$set.subcategory;
        delete updateDoc.$set.alternate_subcategory;
        delete updateDoc.$unset.alternate_subcategory;
      }
      updateDoc.$set['packet.name'] = packetName;
      const statsUpdateDoc = { $set: { difficulty: set.difficulty } };
      if (!preserveCategory) {
        statsUpdateDoc.$set.category = bonus.category;
        statsUpdateDoc.$set.subcategory = bonus.subcategory;
        if (bonus.alternate_subcategory) {
          statsUpdateDoc.$set.alternate_subcategory = bonus.alternate_subcategory;
        } else {
          statsUpdateDoc.$unset = { alternate_subcategory: bonus.alternate_subcategory };
        }
      }
      const { _id } = await qbreader.bonuses.findOneAndUpdate({ 'packet._id': packetId, number }, updateDoc);
      await accountInfo.perBonusData.updateOne({ _id }, statsUpdateDoc);
    } else {
      const bonusId = new ObjectId();
      bonusBulk.insert({
        ...updateDoc.$set,
        _id: bonusId,
        number,
        difficulty: set.difficulty,
        packet: {
          _id: packetId,
          name: packetName,
          number: packetNumber
        },
        set: {
          _id: set._id,
          name: setName,
          year: set.year,
          standard: set.standard
        }
      });
      perBonusDataBulk.insert({
        _id: bonusId,
        category: bonus.category,
        data: [],
        difficulty: set.difficulty,
        set_id: set._id,
        subcategory: bonus.subcategory,
        ...(bonus.alternate_subcategory && { alternate_subcategory: bonus.alternate_subcategory })
      });
    }
  }

  if (tossupBulk.length > 0) {
    await tossupBulk.execute();
  }

  if (bonusBulk.length > 0) {
    await bonusBulk.execute();
  }

  if (perTossupDataBulk.length > 0) {
    await perTossupDataBulk.execute();
  }

  if (perBonusDataBulk.length > 0) {
    await perBonusDataBulk.execute();
  }

  if (shiftPacketNumbers) {
    await qbreader.packets.createIndex({ 'set.name': 1, number: 1 }, { unique: true });
  }

  return {
    bonusesNotInUpload: Math.max(0, bonusCount - data.bonuses.length),
    packetAlreadyExists,
    tossupsNotInUpload: Math.max(0, tossupCount - data.tossups.length)
  };
}
