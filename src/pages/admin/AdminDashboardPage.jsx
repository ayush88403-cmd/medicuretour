import { Helmet } from 'react-helmet-async';
import { useParams } from 'react-router-dom';
import AdminLayout from '@/components/admin/AdminLayout';
import MediaLibraryPanel from '@/pages/admin/modules/MediaLibraryPanel';
import {
  HomepageEditorPanel,
  OverviewPanel,
  PageManagerPanel,
  SeoPanel,
  SettingsPanel,
} from '@/pages/admin/modules/ContentSettingsPanels';
import {
  DoctorsAdminPanel,
  HospitalsAdminPanel,
  SpecialitiesAdminPanel,
  TreatmentsAdminPanel,
  WaitingPeriodsAdminPanel,
} from '@/pages/admin/modules/MedicalCatalogPanels';
import {
  DestinationsAdminPanel,
  HotelsAdminPanel,
  PackagesAdminPanel,
} from '@/pages/admin/modules/TravelCatalogPanels';
import {
  BookingsPanel,
  MedicalEnquiriesPanel,
  PatientsPanel,
  PaymentsPanel,
  TravelEnquiriesPanel,
  UsersAdminPanel,
} from '@/pages/admin/modules/OperationsPanels';

const MODULE_COMPONENT_MAP = {
  overview: OverviewPanel,
  pages: PageManagerPanel,
  media: MediaLibraryPanel,
  homepage: HomepageEditorPanel,
  hospitals: HospitalsAdminPanel,
  doctors: DoctorsAdminPanel,
  specialities: SpecialitiesAdminPanel,
  treatments: TreatmentsAdminPanel,
  'waiting-periods': WaitingPeriodsAdminPanel,
  destinations: DestinationsAdminPanel,
  hotels: HotelsAdminPanel,
  packages: PackagesAdminPanel,
  enquiries: MedicalEnquiriesPanel,
  'travel-enquiries': TravelEnquiriesPanel,
  patients: PatientsPanel,
  bookings: BookingsPanel,
  payments: PaymentsPanel,
  users: UsersAdminPanel,
  seo: SeoPanel,
  settings: SettingsPanel,
};

export default function AdminDashboardPage() {
  const { module } = useParams();
  const activeKey = module || 'overview';
  const ActivePanel = MODULE_COMPONENT_MAP[activeKey] || OverviewPanel;

  return (
    <AdminLayout>
      <Helmet>
        <title>Admin CMS — {activeKey} | MedicureTour</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <ActivePanel />
    </AdminLayout>
  );
}
