# Sweethome Ice Cream

<p align="center">
  <img src="public/favicon.svg" alt="Sweethome Icecream Logo" width="120" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-18.3.1-61DAFB?style=for-the-badge&logo=react&logoColor=white" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-5.8.3-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Vite-5.4.18-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/Tailwind%20CSS-3.4.11-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/shadcn%2Fui-latest-000000?style=for-the-badge&logo=shadcnui&logoColor=white" alt="shadcn/ui" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Supabase-2.49.4-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white" alt="Supabase" />
  <img src="https://img.shields.io/badge/TanStack%20Query-5.56.2-FF4154?style=for-the-badge&logo=reactquery&logoColor=white" alt="TanStack Query" />
  <img src="https://img.shields.io/badge/i18next-25.0.1-26A69A?style=for-the-badge&logo=i18next&logoColor=white" alt="i18next" />
  <img src="https://img.shields.io/badge/Framer%20Motion-12.7.4-EF0095?style=for-the-badge&logo=framer&logoColor=white" alt="Framer Motion" />
</p>

<p align="center">
  <img src="https://img.shields.io/github/license/htn/sweethome-icecream-web?style=for-the-badge" alt="License" />
  <img src="https://img.shields.io/github/last-commit/htn/sweethome-icecream-web?style=for-the-badge" alt="Last Commit" />
</p>

<p align="center">
  A modern, responsive e-commerce web application for an artisanal ice cream shop. Built with React, TypeScript, and Tailwind CSS, featuring a delightful orange-themed UI, multi-language support, and seamless shopping experience.
</p>

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [Available Scripts](#available-scripts)
- [Environment Variables](#environment-variables)
- [Menu photos](#menu-photos)
- [Internationalization](#internationalization)
- [Customization](#customization)
- [Deployment](#deployment)
- [Contributing](#contributing)
- [License](#license)

---

## Features

- **Beautiful Landing Page** — Hero section, featured flavors carousel, "How It's Made" story section, and product highlights
- **Interactive Menu** — Browse all ice cream flavors with category filters, price range slider, and quick-add to cart
- **Shopping Cart** — Full cart management with add, remove, update quantity, and clear functionality
- **Checkout Flow** — Payment page with order summary and QR code generation
- **Order Management** — Order history tracking and order success confirmation
- **User Authentication** — Login/Register pages with password change support
- **Multi-language Support** — Fully localized in English and Vietnamese (i18next)
- **Responsive Design** — Mobile-first approach with Tailwind CSS breakpoints
- **Smooth Animations** — Framer Motion animations and Tailwind CSS transitions
- **Modern UI Components** — Built on shadcn/ui with Radix UI primitives
- **Real-time Data** — Supabase integration for data persistence

---

## Tech Stack

| Category | Technology |
|----------|------------|
| **Framework** | React 18 + TypeScript |
| **Build Tool** | Vite |
| **Styling** | Tailwind CSS + shadcn/ui |
| **State Management** | React Context (Cart) + TanStack Query |
| **Routing** | React Router DOM v6 |
| **Backend/Database** | Supabase |
| **Forms & Validation** | React Hook Form + Zod |
| **Animations** | Framer Motion |
| **Icons** | Lucide React |
| **i18n** | i18next + react-i18next |
| **Charts** | Recharts |
| **Carousels** | Embla Carousel |
| **Linting** | ESLint + TypeScript ESLint |

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- [npm](https://www.npmjs.com/) or [Bun](https://bun.sh/)
- A [Supabase](https://supabase.com/) project (for database features)

### Installation

1. Clone the repository:

   ```sh
   git clone https://github.com/htn/sweethome-icecream-web.git
   cd sweethome-icecream-web
   ```

2. Install dependencies:

   ```sh
   npm install
   # or
   bun install
   ```

3. Set up environment variables (see [Environment Variables](#environment-variables)).

4. Start the development server:

   ```sh
   npm run dev
   # or
   bun dev
   ```

5. Open your browser and navigate to `http://localhost:5173`

---

## Project Structure

```
sweethome-icecream-web/
├── public/                  # Static assets (favicon, images)
├── src/
│   ├── components/          # React components
│   │   ├── ui/              # shadcn/ui components (Button, Card, Dialog, etc.)
│   │   ├── icons/           # Custom SVG icon components
│   │   ├── Hero.tsx
│   │   ├── FeaturedFlavors.tsx
│   │   ├── HowItsMade.tsx
│   │   ├── Products.tsx
│   │   ├── CartDialog.tsx
│   │   ├── Navbar.tsx
│   │   ├── Footer.tsx
│   │   ├── FlavorFilters.tsx
│   │   ├── PriceRangeSlider.tsx
│   │   ├── LanguageToggle.tsx
│   │   ├── UserMenu.tsx
│   │   └── About.tsx
│   ├── pages/               # Route-level page components
│   │   ├── Index.tsx        # Home page
│   │   ├── Menu.tsx         # Menu/Shop page
│   │   ├── About.tsx        # About page
│   │   ├── Contact.tsx      # Contact page
│   │   ├── Auth.tsx         # Login/Register
│   │   ├── Payment.tsx      # Checkout/Payment
│   │   ├── OrderSuccess.tsx # Order confirmation
│   │   ├── OrderHistory.tsx # Past orders
│   │   ├── ChangePassword.tsx
│   │   └── NotFound.tsx     # 404 page
│   ├── contexts/            # React Context providers
│   │   └── CartContext.tsx  # Shopping cart state
│   ├── hooks/               # Custom React hooks
│   │   └── useFlavors.ts    # Flavor data fetching
│   ├── i18n/                # Internationalization
│   │   ├── index.ts         # i18n configuration
│   │   └── locales/
│   │       ├── en.json      # English translations
│   │       └── vi.json      # Vietnamese translations
│   ├── lib/                 # Utility functions
│   ├── integrations/        # Third-party service integrations
│   ├── App.tsx              # Root app component with routes
│   ├── main.tsx             # Entry point
│   └── index.css            # Global styles + Tailwind directives
├── supabase/                # Supabase configuration
├── index.html               # HTML entry point
├── vite.config.ts           # Vite configuration
├── tailwind.config.ts       # Tailwind CSS theme customization
├── tsconfig.json            # TypeScript configuration
├── package.json             # Dependencies and scripts
└── README.md                # You are here!
```

---

## Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start the Vite development server with HMR |
| `npm run build` | Build the app for production |
| `npm run build:dev` | Build the app in development mode |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint across the project |

---

## Environment Variables

Create a `.env` file in the root of your project with the following variables:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

> **Note:** The `VITE_` prefix is required for Vite to expose environment variables to the client-side code.

---

## Menu photos

Flavor photos are files in the public `flavors` bucket of the project's Supabase Storage, and `flavors.image_url` holds each photo's address. Visitors can only open a photo by its address: they cannot list, upload, replace or delete files.

To change a photo:

1. Prepare a landscape picture (3:2, about 960×640, WebP, at most 1 MB).
2. In the Supabase dashboard, open **Storage → flavors** and upload it **under a new file name**. Browsers keep a photo for a day, so a file replaced under the same name shows up late.
3. Copy its public URL into `image_url` of that flavor in **Table Editor → flavors**.

If a photo cannot be loaded, the site draws a scoop in the flavor's colours instead (`src/components/FlavorPhoto.tsx`).

The current photos are free for commercial use under the [Pexels license](https://www.pexels.com/license/) or the [Unsplash license](https://unsplash.com/license). They were cropped to 3:2.

| File | Source | Note |
|------|--------|------|
| `banana-caramel.webp` | [Pexels 14075618](https://www.pexels.com/photo/close-up-of-a-dessert-on-a-plate-14075618/) | |
| `blueberry.webp` | [Pexels 36576776](https://www.pexels.com/photo/delicious-blueberry-ice-cream-scoops-on-plate-36576776/) | |
| `chocolate.webp` | [Pexels 38275683](https://www.pexels.com/photo/delicious-chocolate-ice-cream-in-rustic-dish-38275683/) | |
| `coconut.webp` | [Pexels 28735376](https://www.pexels.com/photo/fresh-coconut-ice-cream-served-in-coconut-shell-28735376/) | |
| `cookies-and-cream.webp` | [Pexels 5060452](https://www.pexels.com/photo/close-up-photo-of-cookies-and-cream-flavor-ice-cream-5060452/) | |
| `mango.webp` | [Pexels 5060465](https://www.pexels.com/photo/cups-of-mango-ice-creams-5060465/) | Another shop's logo on the cups was retouched out |
| `matcha.webp` | [Pexels 3186751](https://www.pexels.com/photo/photo-of-green-ice-cream-near-smoothie-3186751/) | |
| `mint.webp` | [Pexels 29851712](https://www.pexels.com/photo/mint-chocolate-chip-ice-cream-in-a-black-bowl-29851712/) | |
| `passion-fruit.webp` | [Pexels 22845431](https://www.pexels.com/photo/hand-of-woman-holding-ice-cream-22845431/) | A yellow scoop; the source does not name the flavor |
| `peach.webp` | [Unsplash 1570197788417](https://images.unsplash.com/photo-1570197788417-0e82375c9371) | Peach-coloured scoops; the source does not name the flavor |
| `pistachio.webp` | [Pexels 39641643](https://www.pexels.com/photo/delicious-pistachio-ice-cream-in-ceramic-bowl-39641643/) | |
| `raspberry.webp` | [Pexels 17628607](https://www.pexels.com/photo/close-up-of-fruit-dessert-17628607/) | |
| `salted-caramel.webp` | [Pexels 9227720](https://www.pexels.com/photo/pouring-caramel-to-ice-cream-9227720/) | |
| `strawberry.webp` | [Pexels 2161649](https://www.pexels.com/photo/close-up-photo-of-strawberry-ice-cream-2161649/) | |
| `tiramisu.webp` | [Pexels 29460805](https://www.pexels.com/photo/delicious-tiramisu-dessert-in-glass-bowl-29460805/) | The dessert, not an ice cream |
| `vanilla.webp` | [Pexels 38500278](https://www.pexels.com/photo/vanilla-ice-cream-scoop-in-glass-dish-on-table-38500278/) | |

---

## Internationalization

This project supports multiple languages out of the box:

- **English** (`en`)
- **Vietnamese** (`vi`) — default

Language files are located in `src/i18n/locales/`. The active language is persisted in `localStorage` and can be toggled via the `LanguageToggle` component in the navbar.

To add a new language:

1. Create a new JSON file in `src/i18n/locales/` (e.g., `ja.json`)
2. Add the translations following the structure of `en.json`
3. Register the new language in `src/i18n/index.ts`

---

## Customization

### Theming

The project uses a custom orange-inspired color palette defined in `tailwind.config.ts`:

| Color | Hex | Usage |
|-------|-----|-------|
| Primary Orange | `#F97316` | Brand color, CTAs |
| Cream | `#FFF5E6` | Background accents |
| Strawberry | `#FFB6C1` | Flavor accent |
| Mint | `#98FF98` | Flavor accent |
| Chocolate | `#7B3F00` | Flavor accent |
| Vanilla | `#F3E5AB` | Flavor accent |

Modify these colors in `tailwind.config.ts` to match your brand identity.

### Logo and hero word

- `public/logo.svg` is the logo with the name, `public/favicon.svg` the mark alone (also shown on the sign-in, menu and about pages). `favicon.ico` and `apple-touch-icon.png` are pictures of the same mark: export them again if the mark changes.
- The logo colours are `sauce` and `cocoa` in `tailwind.config.ts`. The display font is [Coiny](https://fontsource.org/fonts/coiny) (SIL Open Font License), used through the `font-display` class.
- The big word in the hero (`hero.title1`) is drawn by `src/components/SauceWord.tsx` in the colours of the chosen flavor. It only knows the capitals in `src/lib/sauceLetters.ts`: a word with any other letter is shown in the display font, without the sauce.

### 3D models

The hero and the `/mix` page use GLB files from `public/models/`. The code finds each piece by its **object name**:

| File | Objects |
| --- | --- |
| `icecream.glb` | `scoop`, `sauce`, `cone`, `cone_tip`, `cup` (a scoop is about 1 unit in radius) |
| `toppings.glb` | One object per topping, e.g. `kiwi`. Extra parts use `__`, e.g. `cherry__stem` |
| `ingredients.glb` | What floats around the hero for each flavor, e.g. `mint`, `mango_half`, `coffee_bean` |

- **Replace a model:** export a GLB that keeps the same object names, sizes and pivots, with every object at the top level (no parents).
- **Add a topping:** add the object to `toppings.glb`, an entry to `src/lib/iceCream/toppings.ts`, a 160 px thumbnail at `public/images/toppings/<id>.webp`, and a row with the same `id` in the `toppings` table.
- **Change a flavor's colors or what floats around it:** edit `src/lib/iceCream/flavors.ts`. The things it can choose from are listed in `src/lib/iceCream/garnishes.ts`.

Compress a model before committing it. The flags keep the object names intact:

```bash
npx @gltf-transform/cli optimize in.glb out.glb --compress meshopt --texture-compress webp --texture-size 1024 --join false --flatten false --instance false --palette false --simplify false
```

### Ordering a custom mix

This needs `supabase/migrations/20261225073759_mix_orders.sql`, which the live database already has. On a new database, paste it into the Supabase SQL Editor or use `supabase db push`; until then `/mix` links to the menu instead.

- **Prices:** a mix costs the sum of its scoops (`flavors`) and toppings (`toppings`). Change them in the Supabase dashboard.
- **Sold out:** set `is_available` to false on a topping.
- **Orders:** a mix is one `order_items` row. `mix` holds its contents with the names and prices at that time, and `flavor_id` is its bottom scoop.

### shadcn/ui Components

Components are located in `src/components/ui/`. You can customize them directly or regenerate them using the shadcn/ui CLI:

```sh
npx shadcn-ui@latest add button
```

---

## Deployment

### Deploy with Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

### Deploy with Netlify

[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy)

### Manual Build

```sh
npm run build
```

The static files will be generated in the `dist/` directory, ready to be served by any static hosting provider.

---

## Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'feat: add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

---

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

---

<p align="center">
  Made with ❤️ and 🍦
</p>
