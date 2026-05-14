import PackageTA from '@/app/[shopId]/components/others/Travel Agency/PackageTA';
import dynamic from 'next/dynamic';

// ============================================================================
// CENTRAL WIDGET REGISTRY (Lazy Loaded)
// ============================================================================
export const WidgetMap = {
  Navbar: dynamic(() => import('@/app/[shopId]/components/core/Navbar/Navbar')),
  Footer: dynamic(() => import('@/app/[shopId]/components/core/Footer/Footer')),
  Logo: dynamic(() => import('@/app/[shopId]/components/core/Logo/Logo')),
  LogoV2: dynamic(() => import('@/app/[shopId]/components/core/Logo/LogoV2')),
  logo3: dynamic(() => import('@/app/[shopId]/components/core/Logo/logo3')),
  
  Hero: dynamic(() => import('@/app/[shopId]/components/widgets/Hero/Hero')),
  HeroSuggarDaddy: dynamic(() => import('@/app/[shopId]/components/others/suggardaddy/HeroSuggarDaddy')),
  About: dynamic(() => import('@/app/[shopId]/components/widgets/About/About')),
  Service: dynamic(() => import('@/app/[shopId]/components/widgets/Service/Service')),
  Gallery: dynamic(() => import('@/app/[shopId]/components/widgets/Gallery/Gallery')),
  Contact: dynamic(() => import('@/app/[shopId]/components/widgets/Contact/Contact')),
  Pricing: dynamic(() => import('@/app/[shopId]/components/widgets/Pricing/Pricing')),
  Review: dynamic(() => import('@/app/[shopId]/components/widgets/Review/Review')),
  Team: dynamic(() => import('@/app/[shopId]/components/widgets/Team/Team')),
  ExchequerWidget: dynamic(() => import('@/app/[shopId]/components/others/suggardaddy/ExchequerWidget')),
  BlackrockWidget: dynamic(() => import('@/app/[shopId]/components/others/suggardaddy/BlackrockWidget')),
  GlasthuleWidget: dynamic(() => import('@/app/[shopId]/components/others/suggardaddy/GlasthuleWidget')),
  NavbarSuggar: dynamic(() => import('@/app/[shopId]/components/others/suggardaddy/NavbarSuggar')),
  FooterSuggar: dynamic(() => import('@/app/[shopId]/components/others/suggardaddy/FooterSuggar')),
  FooterPattern: dynamic(() => import('@/app/[shopId]/components/others/Pattern/FooterPattern')),
  HeroPattern: dynamic(() => import('@/app/[shopId]/components/others/Pattern/HeroPattern')),
  NavbarPattern: dynamic(() => import('@/app/[shopId]/components/others/Pattern/NavbarPattern')),
  LogoGents: dynamic(() => import('@/app/[shopId]/components/others/Gents & Rascals/LogoGents')),
  HeroGents: dynamic(() => import('@/app/[shopId]/components/others/Gents & Rascals/HeroGents')),
  HeroTA: dynamic(() => import('@/app/[shopId]/components/others/Travel Agency/HeroTA')),
  ServiceTA: dynamic(() => import('@/app/[shopId]/components/others/Travel Agency/ServiceTA')),
  NavbarTA: dynamic(() => import('@/app/[shopId]/components/others/Travel Agency/NavbarTA')),
  PackageTA: dynamic(() => import('@/app/[shopId]/components/others/Travel Agency/PackageTA')),
  ProcessTimelineTA: dynamic(() => import('@/app/[shopId]/components/others/Travel Agency/ProcessTimelineTA')),
  FaqTA: dynamic(() => import('@/app/[shopId]/components/others/Travel Agency/FaqTA')),
  ContactTA: dynamic(() => import('@/app/[shopId]/components/others/Travel Agency/ContactTA')),
  FooterTA: dynamic(() => import('@/app/[shopId]/components/others/Travel Agency/FooterTA')),
  AboutTA: dynamic(() => import('@/app/[shopId]/components/others/Travel Agency/AboutTA')),
};

export const WidgetSchema = {
  Hero: {
    buttons: [
      { id: "primaryBtn", label: "Primary Button" },
      { id: "secondaryBtn", label: "Secondary Button" }
    ]
  },
  About: {
    buttons: [
      { id: "discoverBtn", label: "Discover More" }
    ]
  },
  Navbar: {
    buttons: [
      { id: "homeBtn", label: "Home" },
      { id: "aboutBtn", label: "About" },
      { id: "ServicesBtn", label: "Services" },
      { id: "TeamBtn", label: "Team" },
      { id: "GalleryBtn", label: "Gallery" },
      { id: "PricingBtn", label: "Pricing" },
      { id: "ReviewsBtn", label: "Reviews" },
      { id: "ContactBtn", label: "Contact" },
      { id: "bookBtn", label: "Book" }
    ]
  },
  Footer: {
    buttons: [
      { id: "ServicesBtn", label: "Services" },
      { id: "GalleryBtn", label: "Gallery" },
      { id: "PricingBtn", label: "Pricing" },
      { id: "bookBtn", label: "Book" }
    ]
  }
};