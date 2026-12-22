import { ContentPage } from "@/components/ui/ContentPage";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 300;
export const generateMetadata = () => pageMetadata("about", "/about");

export default function Page() {
  return <ContentPage slug="about" eyebrow="About KAINOVATE" />;
}
