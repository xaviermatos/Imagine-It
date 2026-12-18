import { MediumDefinition, ProductData, MediumShotState } from '../types';

import watchMaster from '../assets/images/demo_watch_master_1793733595832.jpg';
import watchBillboard from '../assets/images/demo_watch_billboard_1793733608979.jpg';
import watchNewspaper from '../assets/images/demo_watch_newspaper_1793733621274.jpg';
import watchSocial from '../assets/images/demo_watch_social_1793733631884.jpg';
import watchSubway from '../assets/images/demo_watch_subway_1793733643737.jpg';
import watchMagazine from '../assets/images/demo_watch_magazine_1793733655519.jpg';
import watchShelter from '../assets/images/demo_watch_shelter_1793733667413.jpg';
import watchStorefront from '../assets/images/demo_watch_storefront_1793733680014.jpg';
import watchAnamorphic from '../assets/images/demo_watch_anamorphic_1793733692451.jpg';

import botanicaMaster from '../assets/images/demo_botanica_master_1793733707172.jpg';
import botanicaBillboard from '../assets/images/demo_botanica_billboard_1793733720132.jpg';
import botanicaSocial from '../assets/images/demo_botanica_social_1793733732542.jpg';
import botanicaNewspaper from '../assets/images/demo_botanica_newspaper_1793733745232.jpg';
import botanicaSubway from '../assets/images/demo_botanica_subway_1793733757650.jpg';

export const DEFAULT_MEDIUMS: MediumDefinition[] = [
  {
    id: 'billboard',
    title: 'Highway & City Billboard',
    badge: 'Massive Out-of-Home',
    category: 'Out-of-Home',
    iconName: 'Tv',
    aspectRatio: '16:9',
    description: 'Towering digital billboard overlooking an urban highway or city skyline.',
    defaultPromptModifier: 'A massive commercial outdoor highway billboard framed against a dramatic sunset skyline with elevated expressway overpasses below. Clean structural steel framework, industrial catwalk, overhead directional spotlight fixtures. Wide angle architectural photograph. Absolutely no people.',
    defaultTagline: 'Redefine Tomorrow. Experience the Shift.',
    vibeOptions: ['Sunset Golden Hour', 'Blue Hour City Skyline', 'Crisp Daylight Overpass', 'Nighttime Neon Glow'],
  },
  {
    id: 'newspaper',
    title: 'Broadsheet Newspaper Print',
    badge: 'Tactile Editorial',
    category: 'Print',
    iconName: 'Newspaper',
    aspectRatio: '4:3',
    description: 'Authentic newsprint broadsheet ad fold with classic ink and paper texture.',
    defaultPromptModifier: 'A high-end broadsheet morning newspaper open on a natural walnut coffee table alongside a ceramic mug. The advertisement is the central centerpiece feature with authentic newsprint paper grain, delicate halftone dot print texture, crisp column typography, and editorial layout. Absolutely no people, no hands.',
    defaultTagline: 'Engineering Meets Elegance. Available Worldwide.',
    vibeOptions: ['Morning Coffee Light', 'Vintage Halftone Monochrome', 'Modern Editorial Clean', 'Warm Sunlight Shadows'],
  },
  {
    id: 'social',
    title: 'Instagram & TikTok Social Post',
    badge: 'Mobile Viral Creative',
    category: 'Digital',
    iconName: 'Smartphone',
    aspectRatio: '1:1',
    description: 'Sleek smartphone aesthetic flatlay with architectural podium and soft shadows.',
    defaultPromptModifier: 'A modern, viral social media aesthetic flatlay product showcase. Placed on an asymmetrical travertine stone pedestal with soft diffused studio morning sunlight. Minimalist aesthetic with subtle botanical monstera leaf shadows cast on the surface. Clean commercial staging. Absolutely no people, no hands.',
    defaultTagline: 'The item everyone is talking about.',
    vibeOptions: ['Warm Studio Daylight', 'Pastel Minimalist', 'Moody Dark Slate', 'Golden Hour Ray'],
  },
  {
    id: 'subway',
    title: 'Subway Station Backlit Ad',
    badge: 'Transit Concourse',
    category: 'Out-of-Home',
    iconName: 'Train',
    aspectRatio: '3:4',
    description: 'Illuminated lightbox poster on glossy ceramic subway platform wall.',
    defaultPromptModifier: 'An illuminated advertising lightbox poster panel flush mounted on the glossy white subway tile wall of a modern underground metro transit station. Polished granite platform floor reflecting soft ambient architectural neon tubes. Clean, empty, symmetrical transit architecture. Absolutely no people.',
    defaultTagline: 'Ahead of Your Journey.',
    vibeOptions: ['Clean Underground Metro', 'Rainy Night Station Glow', 'Warm Fluorescent Ambience', 'Ultra-Modern High-Speed Transit'],
  },
  {
    id: 'magazine',
    title: 'Luxury Magazine Editorial Spread',
    badge: 'High-Fashion Print',
    category: 'Print',
    iconName: 'BookOpen',
    aspectRatio: '3:4',
    description: 'Glossy editorial spread with Swiss layout typography and satin paper sheen.',
    defaultPromptModifier: 'A double-page glossy spread in an upscale international design and lifestyle magazine. Premium satin-finish paper texture with realistic slight page curvature and soft ambient highlight reflection. Elegant minimalist typography and refined Swiss grid layout. Absolutely no people.',
    defaultTagline: 'Form. Function. Pure Obsession.',
    vibeOptions: ['High-Key Studio Clean', 'Monochrome Architectural', 'Warm Editorial Mood', 'Velvet Luxury Shadow'],
  },
  {
    id: 'shelter',
    title: 'Transit Bus Shelter Display',
    badge: 'Urban Street-Level',
    category: 'Out-of-Home',
    iconName: 'MapPin',
    aspectRatio: '9:16',
    description: 'Backlit glass bus shelter on an empty rain-slicked city sidewalk.',
    defaultPromptModifier: 'An illuminated glass transit bus shelter advertising kiosk on an empty metropolitan sidewalk at blue hour dusk. Damp rain-slicked asphalt reflecting soft neon city lights and streetlamps. Polished tempered glass and brushed steel shelter structure. Absolutely no people.',
    defaultTagline: 'Unmatched Precision on Every Street.',
    vibeOptions: ['Rainy Twilight Reflections', 'Sunny Downtown Avenue', 'Foggy Morning Street', 'Cyberpunk Blue Hour'],
  },
  {
    id: 'storefront',
    title: 'Luxury Boutique Storefront Window',
    badge: 'Retail Installation',
    category: 'Retail',
    iconName: 'ShoppingBag',
    aspectRatio: '4:3',
    description: 'High-end flagship boutique display window with dramatic spotlighting.',
    defaultPromptModifier: 'An upscale Fifth Avenue luxury retail boutique window display at night. Pristine plate glass reflections of an empty chic avenue outside. The product is elevated on a floating black mirrored pedestal bathed in focused theatrical overhead pin-spots. Absolutely no people.',
    defaultTagline: 'Exclusively Curated.',
    vibeOptions: ['Dramatic Night Pin-Spot', 'Minimalist Nordic White', 'Warm Velvet Luxury', 'Modern Architectural Glass'],
  },
  {
    id: 'anamorphic',
    title: '3D Anamorphic LED Billboard',
    badge: 'Next-Gen Experiential',
    category: 'Experiential',
    iconName: 'Sparkles',
    aspectRatio: '16:9',
    description: 'Massive wrap-around corner LED screen delivering optical 3D depth.',
    defaultPromptModifier: 'A gigantic corner-wrapping 3D anamorphic curved digital billboard screen on an iconic urban skyscraper at night. The product appears to float out beyond the building facade in realistic 3D optical illusion, illuminating the glass skyscraper facade with ambient color. Absolutely no people.',
    defaultTagline: 'Step Into the Next Dimension.',
    vibeOptions: ['Midnight City Cyberpunk', 'Tokyo Shinjuku Dusk', 'Sleek Metropolis Sunset', 'Rainy Night Reflections'],
  },
];

export interface ShowcaseCampaign {
  id: string;
  name: string;
  taglineBadge: string;
  category: string;
  description: string;
  materialsColors: string;
  keyDetails: string;
  masterImageUrl: string;
  masterPrompt: string;
  mediumShots: Record<string, MediumShotState>;
}

export const SHOWCASE_CAMPAIGNS: ShowcaseCampaign[] = [
  {
    id: 'aurasphere',
    name: 'AuraSphere Luminary Chrono',
    taglineBadge: 'Luxury Timepiece Campaign',
    category: 'Luxury Wearable & Timepiece',
    description: 'A revolutionary smart luxury timepiece featuring an aerospace-grade matte titanium chassis, deep obsidian ceramic bezel, and an ambient emerald luminescence ring.',
    materialsColors: 'Sandblasted grade-5 titanium, deep obsidian ceramic bezel, emerald green luminescence ring, titanium link bracelet.',
    keyDetails: 'Domed sapphire crystal, precision chamfered angular lugs, micro-etched geometric logo on crown, zero screws visible.',
    masterImageUrl: watchMaster,
    masterPrompt: 'Master commercial studio packshot photograph of a luxury titanium wristwatch named AuraSphere Luminary Chrono with deep black ceramic bezel and glowing emerald luminescence ring, isolated on dark matte backdrop, studio three-point lighting, ultra sharp focus, commercial catalog packshot, absolutely no people.',
    mediumShots: {
      billboard: {
        mediumId: 'billboard',
        mediumTitle: 'Highway & City Billboard',
        imageUrl: watchBillboard,
        aspectRatio: '16:9',
        vibe: 'Sunset Golden Hour',
        tagline: 'Redefine Tomorrow. Experience the Shift.',
        status: 'completed',
        modelUsed: 'gemini-3.1-flash-lite-image',
        prompt: 'Massive highway roadside digital billboard towering above an elevated highway overpass at sunset golden hour. The billboard prominently displays an advertisement featuring the exact titanium luxury watch with black ceramic bezel and glowing emerald luminescence ring. No people.',
      },
      newspaper: {
        mediumId: 'newspaper',
        mediumTitle: 'Broadsheet Newspaper Print',
        imageUrl: watchNewspaper,
        aspectRatio: '4:3',
        vibe: 'Morning Coffee Light',
        tagline: 'Precision Redefined. Available Worldwide.',
        status: 'completed',
        modelUsed: 'gemini-3.1-flash-lite-image',
        prompt: 'Real printed tactile broadsheet morning newspaper open on a wooden table next to a cup of black coffee. The newspaper features a prominent full-width advertisement showing the exact luxury watch from the reference image. No people.',
      },
      social: {
        mediumId: 'social',
        mediumTitle: 'Instagram & TikTok Social Post',
        imageUrl: watchSocial,
        aspectRatio: '1:1',
        vibe: 'Warm Studio Daylight',
        tagline: 'The item everyone is talking about.',
        status: 'completed',
        modelUsed: 'gemini-3.1-flash-lite-image',
        prompt: 'Aesthetic viral Instagram flatlay product staging of the exact luxury titanium watch with emerald green luminescence ring on a raw travertine stone pedestal. No people.',
      },
      subway: {
        mediumId: 'subway',
        mediumTitle: 'Subway Station Backlit Ad',
        imageUrl: watchSubway,
        aspectRatio: '3:4',
        vibe: 'Clean Underground Metro',
        tagline: 'Discover the Glow of Titanium.',
        status: 'completed',
        modelUsed: 'gemini-3.1-flash-lite-image',
        prompt: 'Illuminated backlit advertising glass poster lightbox mounted on polished white subway tile wall in modern station. No people.',
      },
      magazine: {
        mediumId: 'magazine',
        mediumTitle: 'Luxury Magazine Editorial Spread',
        imageUrl: watchMagazine,
        aspectRatio: '3:4',
        vibe: 'High-Key Studio Clean',
        tagline: 'Form Meets Obsession.',
        status: 'completed',
        modelUsed: 'gemini-3.1-flash-lite-image',
        prompt: 'A double-page glossy spread in an upscale international design magazine showing the exact watch with Swiss typography. No people.',
      },
      shelter: {
        mediumId: 'shelter',
        mediumTitle: 'Transit Bus Shelter Display',
        imageUrl: watchShelter,
        aspectRatio: '9:16',
        vibe: 'Rainy Twilight Reflections',
        tagline: 'Precision On Every Street.',
        status: 'completed',
        modelUsed: 'gemini-3.1-flash-lite-image',
        prompt: 'An illuminated glass bus transit shelter kiosk on an empty metropolitan sidewalk at blue hour dusk with damp rain reflections. No people.',
      },
      storefront: {
        mediumId: 'storefront',
        mediumTitle: 'Luxury Boutique Storefront Window',
        imageUrl: watchStorefront,
        aspectRatio: '4:3',
        vibe: 'Dramatic Night Pin-Spot',
        tagline: 'AuraSphere Geneve — Exclusively Curated.',
        status: 'completed',
        modelUsed: 'gemini-3.1-flash-lite-image',
        prompt: 'An upscale luxury retail boutique window display at night on a chic avenue showing the exact watch on a mirrored pedestal. No people.',
      },
      anamorphic: {
        mediumId: 'anamorphic',
        mediumTitle: '3D Anamorphic LED Billboard',
        imageUrl: watchAnamorphic,
        aspectRatio: '16:9',
        vibe: 'Tokyo Shinjuku Dusk',
        tagline: 'Step Into the Next Dimension.',
        status: 'completed',
        modelUsed: 'gemini-3.1-flash-lite-image',
        prompt: 'Giant corner-wrapping 3D anamorphic curved digital billboard screen on an iconic skyscraper at night with the watch floating in 3D. No people.',
      },
    },
  },
  {
    id: 'botanica',
    name: 'Botanica Hydro Elixir',
    taglineBadge: 'Organic Beverage Campaign',
    category: 'Wellness Beverage',
    description: 'An adaptogenic botanical sparkling elixir housed in a bespoke fluted glass bottle with an embossed botanical monogram, topped with a brushed brass fluted cap and tactile gold-foil neck band.',
    materialsColors: 'Ultra-clear heavy fluted art-deco glass, amber gold liquid with micro-bubbles, brushed brass metal cap, textured ivory paper label with gold foil hot-stamping.',
    keyDetails: 'Vertical architectural fluting on glass body, hexagonal gold seal stamp, embossed sunburst logo.',
    masterImageUrl: botanicaMaster,
    masterPrompt: 'Commercial studio packshot product photograph of a luxury adaptogenic sparkling beverage in an embossed architectural fluted glass bottle with amber liquid, brushed brass metal fluted cap, and tactile ivory label with gold foil seal. Clean seamless dark studio backdrop, soft studio reflections, no people.',
    mediumShots: {
      billboard: {
        mediumId: 'billboard',
        mediumTitle: 'Highway & City Billboard',
        imageUrl: botanicaBillboard,
        aspectRatio: '16:9',
        vibe: 'Sunset Golden Hour',
        tagline: 'Elevate. Pure Botanical Craft.',
        status: 'completed',
        modelUsed: 'gemini-3.1-flash-lite-image',
        prompt: 'A giant roadside highway billboard towering over a coastal highway at sunny golden hour featuring the exact fluted bottle. No people.',
      },
      social: {
        mediumId: 'social',
        mediumTitle: 'Instagram & TikTok Social Post',
        imageUrl: botanicaSocial,
        aspectRatio: '1:1',
        vibe: 'Warm Studio Daylight',
        tagline: 'Sip the Refreshment. Zero Sugar.',
        status: 'completed',
        modelUsed: 'gemini-3.1-flash-lite-image',
        prompt: 'Aesthetic viral Instagram flatlay product photography of the exact fluted glass bottle with golden amber liquid on terrazzo stone with citrus. No people.',
      },
      newspaper: {
        mediumId: 'newspaper',
        mediumTitle: 'Broadsheet Newspaper Print',
        imageUrl: botanicaNewspaper,
        aspectRatio: '4:3',
        vibe: 'Morning Coffee Light',
        tagline: 'Botanica: The Science of Calm.',
        status: 'completed',
        modelUsed: 'gemini-3.1-flash-lite-image',
        prompt: 'Real morning newspaper print ad on an open newsprint paper lying on a clean bistro table featuring the exact fluted bottle. No people.',
      },
      subway: {
        mediumId: 'subway',
        mediumTitle: 'Subway Station Backlit Ad',
        imageUrl: botanicaSubway,
        aspectRatio: '3:4',
        vibe: 'Clean Underground Metro',
        tagline: 'Hydrate The Mind.',
        status: 'completed',
        modelUsed: 'gemini-3.1-flash-lite-image',
        prompt: 'An illuminated advertising glass poster lightbox mounted on the glossy white subway tile wall featuring the exact fluted bottle. No people.',
      },
    },
  },
];

export const PRESET_PRODUCTS: Omit<ProductData, 'id' | 'createdAt'>[] = [
  {
    name: 'AuraSphere Luminary Chrono',
    category: 'Luxury Wearable & Timepiece',
    description: 'A revolutionary smart luxury timepiece featuring an aerospace-grade matte titanium chassis, deep obsidian ceramic bezel, and an ambient emerald luminescence ring.',
    materialsColors: 'Sandblasted grade-5 titanium, deep obsidian ceramic bezel, emerald green luminescence ring, titanium link bracelet.',
    keyDetails: 'Domed sapphire crystal, precision chamfered angular lugs, micro-etched geometric logo on crown, zero screws visible.',
  },
  {
    name: 'Botanica Hydro Elixir',
    category: 'Wellness Beverage',
    description: 'An adaptogenic botanical sparkling elixir housed in a bespoke fluted glass bottle with an embossed botanical monogram, topped with a brushed brass fluted cap and tactile gold-foil neck band.',
    materialsColors: 'Ultra-clear heavy fluted art-deco glass, amber gold liquid with micro-bubbles, brushed brass metal cap, textured ivory paper label with gold foil hot-stamping.',
    keyDetails: 'Vertical architectural fluting on glass body, hexagonal gold seal stamp, embossed sunburst logo.',
  },
  {
    name: 'VoltX Cyber Earbuds',
    category: 'Personal Audio',
    description: 'Next-generation magnetic modular wireless earbuds in translucent amber acoustic resin with exposed circuit traces, housed in a precision milled anodized gunmetal slide-out charging prism.',
    materialsColors: 'Translucent amber acoustic polycarbonate, gunmetal aerospace aluminum case, brushed copper magnetic contact pins, subtle neon blue internal status core.',
    keyDetails: 'Sharp geometric prismatic form, laser-etched frequency grid, seamless magnetic snap closure, zero parting lines.',
  },
  {
    name: 'Solara Carbon Hoverpack',
    category: 'Outdoor & Commuter Gear',
    description: 'An aerodynamic ergonomic commuter backpack formed from raw matte forged carbon fiber and weatherproof ballistic ripstop, with an integrated curved solar glass canopy and magnetic fidlock buckles.',
    materialsColors: 'Matte forged marbled carbon fiber, stealth matte black ballistic nylon, anodized orange aluminum fidlock latches, reflective tonal charcoal piping.',
    keyDetails: 'Sculptural aerodynamic shell, recessed solar facet panel, bright hazard-orange accent pull tabs, embossed geometric emblem.',
  },
];
