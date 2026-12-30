import getDivisionChoice from '../../../../database/geoword/play/get-division-choice.js';

export default async function useDivisionChoice (req, res, next) {
  const division = await getDivisionChoice(req.query.packetName, res.locals.userId);

  if (!division) {
    return res.status(400).send('Choose a division first');
  }

  res.locals.division = division;
  next();
}
