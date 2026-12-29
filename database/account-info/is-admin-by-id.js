import { accountInfo } from '../collections.js';

async function isAdminById (userId) {
  if (!userId) { return false; }
  const user = await accountInfo.users.findOne({ _id: userId });
  return user?.admin ?? false;
}

export default isAdminById;
