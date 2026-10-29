import { Hero } from "@/components/site/home/hero";
import {
  CategoryGridSection,
  ConciergeSection,
  FeatureBannerSection,
  ProductCarouselSection,
} from "@/components/site/home/sections";
import { StandardsSection } from "@/components/site/home/standards";
import type { HomeSection } from "@/lib/validators/home";
import { getHomeSections } from "@/server/queries/content";

export default async function HomePage() {
  const sections = await getHomeSections();
  return (
    <>
      {sections.map((section) => (
        <HomeSectionRenderer key={section.id} section={section} />
      ))}
    </>
  );
}

function HomeSectionRenderer({ section }: { section: HomeSection }) {
  switch (section.type) {
    case "hero":
      return <Hero data={section.data} />;
    case "productCarousel":
      return <ProductCarouselSection data={section.data} />;
    case "categoryGrid":
      return <CategoryGridSection data={section.data} />;
    case "featureBanner":
      return <FeatureBannerSection data={section.data} />;
    case "standards":
      return <StandardsSection data={section.data} />;
    case "concierge":
      return <ConciergeSection data={section.data} />;
  }
}
