import { ContentPage } from "@/components/ui/ContentPage";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 300;
export const generateMetadata = () => pageMetadata("privacy-policy", "/privacy-policy");

export default function Page() {
  return <ContentPage slug="privacy-policy" eyebrow="Legal" cta={false} />;
}
