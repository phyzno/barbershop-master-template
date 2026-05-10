import dynamic from 'next/dynamic';

// ============================================================================
// CENTRAL WIDGET REGISTRY (Lazy Loaded)
// ============================================================================
export const WidgetMap = {
  Navbar: dynamic(() => import('@/app/[shopId]/components/core/Navbar/Navbar')),
  Footer: dynamic(() => import('@/app/[shopId]/components/core/Footer/Footer')),
  Logo: dynamic(() => import('@/app/[shopId]/components/core/Logo/Logo')),
  LogoV2: dynamic(() => import('@/app/[shopId]/components/core/Logo/LogoV2')),
  
  Hero: dynamic(() => import('@/app/[shopId]/components/widgets/Hero/Hero')),
  HeroSuggarDaddy: dynamic(() => import('@/app/[shopId]/components/widgets/Hero/HeroSuggarDaddy')),
  About: dynamic(() => import('@/app/[shopId]/components/widgets/About/About')),
  Service: dynamic(() => import('@/app/[shopId]/components/widgets/Service/Service')),
  Gallery: dynamic(() => import('@/app/[shopId]/components/widgets/Gallery/Gallery')),
  Contact: dynamic(() => import('@/app/[shopId]/components/widgets/Contact/Contact')),
  Pricing: dynamic(() => import('@/app/[shopId]/components/widgets/Pricing/Pricing')),
  Review: dynamic(() => import('@/app/[shopId]/components/widgets/Review/Review')),
  Team: dynamic(() => import('@/app/[shopId]/components/widgets/Team/Team')),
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