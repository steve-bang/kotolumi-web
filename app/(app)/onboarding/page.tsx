import { ClientRedirect } from '@/components/navigation/client-redirect';
import { ROUTES } from '@/lib/routes';

/** The welcome screen moved to the public landing page at "/". Old links land there. */
export default function Page() {
  return <ClientRedirect to={ROUTES.root} />;
}
