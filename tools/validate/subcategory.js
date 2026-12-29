import { qbreader } from '../../database/collections.js';
import { SUBCATEGORIES } from '../../shared/categories.js';

export default async function subcategoryValidation () {
  let total = 0;

  for (const [collectionName, collection] of [['Tossup', qbreader.tossups], ['Bonus', qbreader.bonuses]]) {
    for (const q of await collection.find({ subcategory: { $not: { $in: SUBCATEGORIES } } }).toArray()) {
      console.log(`${collectionName} ${q._id} has ${q.category} / ${q.subcategory} subcategory, which is not in the list of valid subcategories.`);
      total++;
    }
  }

  return total;
}
