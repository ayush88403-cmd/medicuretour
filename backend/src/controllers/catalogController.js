import {
  Destination,
  Doctor,
  Hospital,
  Speciality,
  TravelPackage,
  Treatment,
  WaitingPeriod,
} from '../models/index.js';

export async function getPublicCatalogBootstrap(_req, res, next) {
  try {
    const [
      specialities,
      treatments,
      hospitals,
      doctors,
      waitingPeriods,
      destinations,
      travelPackages,
    ] = await Promise.all([
      Speciality.find({ published: true }).lean(),
      Treatment.find({ published: true }).lean(),
      Hospital.find({ published: true }).lean(),
      Doctor.find({ published: true }).lean(),
      WaitingPeriod.find({ published: true }).lean(),
      Destination.find({ published: true }).lean(),
      TravelPackage.find({ published: true }).lean(),
    ]);

    res.json({
      medical: { specialities, treatments, hospitals, doctors, waitingPeriods },
      travel: { destinations, travelPackages },
    });
  } catch (err) {
    next(err);
  }
}
