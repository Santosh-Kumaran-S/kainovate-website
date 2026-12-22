import { ContentPage } from "@/components/ui/ContentPage";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 300;
export const generateMetadata = () => pageMetadata("leadership", "/leadership");

export default function Page() {
  return <ContentPage slug="leadership" eyebrow="Leadership" />;
}
