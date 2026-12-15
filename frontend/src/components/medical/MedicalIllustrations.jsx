/**
 * Integrates the 28 original MedicureTour SVG vector assets.
 * Pure vector assets (no AI-generated images, no hospital/doctor branding).
 */

import specCardiology from '@/assets/illustrations/specialities/cardiology-cardiac-care.svg';
import specOrthopedics from '@/assets/illustrations/specialities/orthopedics-joint-replacement.svg';
import specNeurology from '@/assets/illustrations/specialities/neurology-neurosurgery.svg';
import specOncology from '@/assets/illustrations/specialities/oncology.svg';
import specGastro from '@/assets/illustrations/specialities/gastroenterology.svg';
import specUrology from '@/assets/illustrations/specialities/urology.svg';
import specNephrology from '@/assets/illustrations/specialities/nephrology.svg';
import specTransplant from '@/assets/illustrations/specialities/organ-transplant.svg';
import specOphthalmology from '@/assets/illustrations/specialities/ophthalmology.svg';
import specCosmetic from '@/assets/illustrations/specialities/cosmetic-plastic-surgery.svg';
import specFertility from '@/assets/illustrations/specialities/fertility-ivf.svg';
import specSpine from '@/assets/illustrations/specialities/spine-care.svg';

import svcAssessment from '@/assets/illustrations/services/specialist-team-assessment.svg';
import svcHospital from '@/assets/illustrations/services/hospital-facilitation.svg';
import svcPreTravel from '@/assets/illustrations/services/pre-travel-planning.svg';
import svcVisa from '@/assets/illustrations/services/medical-visa-assistance.svg';
import svcAirport from '@/assets/illustrations/services/airport-pickup-drop.svg';
import svcAccommodation from '@/assets/illustrations/services/accommodation-assistance.svg';
import svcRecovery from '@/assets/illustrations/services/on-ground-recovery-support.svg';
import svcLocalTravel from '@/assets/illustrations/services/travel-local-coordination.svg';

import treatBypass from '@/assets/illustrations/treatments/coronary-bypass-surgery.svg';
import treatKnee from '@/assets/illustrations/treatments/knee-replacement.svg';
import treatHip from '@/assets/illustrations/treatments/hip-replacement.svg';
import treatSpine from '@/assets/illustrations/treatments/spine-surgery.svg';
import treatCancer from '@/assets/illustrations/treatments/cancer-treatment.svg';
import treatTransplant from '@/assets/illustrations/treatments/organ-transplant.svg';
import treatIvf from '@/assets/illustrations/treatments/ivf-treatment.svg';
import treatCataract from '@/assets/illustrations/treatments/cataract-surgery.svg';

const SERVICE_SVG_MAP = {
  'med-assessment': svcAssessment,
  'med-hospital': svcHospital,
  'med-pretravel': svcPreTravel,
  'med-visa': svcVisa,
  'med-airport': svcAirport,
  'med-stay': svcAccommodation,
  'med-recovery': svcRecovery,
  'med-local': svcLocalTravel,
};

const SPECIALITY_SVG_MAP = {
  'cardiology-cardiac-care': specCardiology,
  'orthopedics-joint-replacement': specOrthopedics,
  'neurology-neurosurgery': specNeurology,
  'oncology-cancer-care': specOncology,
  gastroenterology: specGastro,
  urology: specUrology,
  nephrology: specNephrology,
  'organ-transplant': specTransplant,
  ophthalmology: specOphthalmology,
  'cosmetic-plastic-surgery': specCosmetic,
  'fertility-ivf': specFertility,
  'spine-care': specSpine,
};

const TREATMENT_SVG_MAP = {
  'coronary-bypass-surgery': treatBypass,
  'knee-replacement': treatKnee,
  'hip-replacement': treatHip,
  'spine-surgery': treatSpine,
  'cancer-treatment': treatCancer,
  'organ-transplant-care': treatTransplant,
  'ivf-treatment': treatIvf,
  'cataract-surgery': treatCataract,
};

export function TravelServiceIllustration({ id, alt = '' }) {
  const src = SERVICE_SVG_MAP[id] || svcLocalTravel;
  return <img src={src} alt={alt} loading="lazy" className="med-svg-asset" />;
}

export function SpecialityIllustration({ slug, alt = '' }) {
  const src = SPECIALITY_SVG_MAP[slug] || specCardiology;
  return <img src={src} alt={alt} loading="lazy" className="med-svg-asset" />;
}

export function TreatmentIllustration({ slug, alt = '' }) {
  const src = TREATMENT_SVG_MAP[slug] || treatBypass;
  return <img src={src} alt={alt} loading="lazy" className="med-svg-asset" />;
}
