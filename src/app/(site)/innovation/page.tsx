import { ContentPage } from "@/components/ui/ContentPage";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 300;
export const generateMetadata = () => pageMetadata("innovation", "/innovation");

export default function Page() {
  return <ContentPage slug="innovation" eyebrow="Innovation" />;
}
