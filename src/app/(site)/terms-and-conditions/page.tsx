import { ContentPage } from "@/components/ui/ContentPage";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 300;
export const generateMetadata = () => pageMetadata("terms-and-conditions", "/terms-and-conditions");

export default function Page() {
  return <ContentPage slug="terms-and-conditions" eyebrow="Legal" cta={false} />;
}
