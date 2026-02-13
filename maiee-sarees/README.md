# maiee sarees

a modern, full-featured e-commerce platform for artisanal sarees, built with next.js, react, and supabase. this platform showcases the heritage of indian craftsmanship with a seamless shopping experience.

## overview

maiee sarees is a contemporary e-commerce application designed to celebrate and sell premium handcrafted sarees. the platform combines beautiful ui components, robust backend infrastructure, and interactive features to create an engaging shopping experience for customers interested in traditional and modern saree collections.

## features

### core e-commerce functionality
- product browsing - browse collections, shops, and individual products
- shopping cart - full cart management with persistent storage
- wishlist - save favorite products for later
- user authentication - secure user registration and login via supabase
- checkout - streamlined checkout process
- order tracking - track orders in real-time

### content & storytelling
- brand story - dedicated section for brand heritage and craftsmanship
- collection management - curated collections and categories
- care guide - detailed saree care instructions
- store locator - find and visit physical stores
- stories/blog - share brand narratives and customer stories

### user experience
- responsive design - fully responsive ui for mobile, tablet, and desktop
- dark/light mode - theme switcher for user preference
- interactive components - sliders, carousels, and animations
- newsletter signup - email subscription functionality
- notifications - user alerts and feedback

### administrative
- admin panel - manage products, collections, and content
- dashboard - analytics and management tools

## tech stack

### frontend
- framework: [next.js 15.3.6](https://nextjs.org/) with app router
- language: typescript
- styling: tailwind css with custom configuration
- ui components: radix ui primitives with custom components
- state management: react hooks, context api
- form handling: react hook form with validation
- animations: framer motion, motion dom
- icons: tabler icons, heroicons, lucide react

### backend & database
- authentication: supabase auth with nextauth integration (better auth)
- database: libsql/turso with drizzle orm
- api: next.js api routes

### additional libraries
- carousel: embla carousel with autoplay and auto-scroll
- date handling: date-fns
- validation: zod
- utility: clsx, class-variance-authority
- 3d graphics: three.js with react three fiber (for interactive features)
- particles: tsparticles for visual effects

## project structure

```
src/
├── app/                    # next.js app router pages
│   ├── layout.tsx         # root layout
│   ├── page.tsx           # homepage
│   ├── admin/             # admin panel routes
│   ├── auth/              # authentication pages
│   ├── cart/              # shopping cart
│   ├── checkout/          # checkout flow
│   ├── collections/       # collection browsing
│   ├── product/           # product detail pages
│   ├── shop/              # shop listing
│   └── ...                # other pages
├── components/
│   ├── sections/          # full-page sections
│   │   ├── header.tsx
│   │   ├── footer.tsx
│   │   ├── hero-slider.tsx
│   │   ├── featured-collection.tsx
│   │   └── ...
│   └── ui/                # reusable ui components
│       ├── button.tsx
│       ├── card.tsx
│       ├── form.tsx
│       ├── dialog.tsx
│       └── ...
├── hooks/                 # custom react hooks
│   ├── use-auth.tsx       # authentication hook
│   ├── use-cart.tsx       # cart management
│   ├── use-wishlist.tsx   # wishlist management
│   └── use-mobile.ts      # responsive design hook
├── lib/
│   ├── supabase.ts        # supabase client configuration
│   ├── utils.ts           # utility functions
│   └── hooks/             # custom hooks library
└── visual-edits/          # visual editing components
    ├── component-tagger-loader.js
    └── VisualEditsMessenger.tsx
```

## getting started

### prerequisites
- node.js 18+
- npm, yarn, or pnpm package manager
- supabase account (for backend services)

### installation

1. **clone the repository**
   ```bash
   git clone <repository-url>
   cd maiee-sarees
   ```

2. **install dependencies**
   ```bash
   npm install
   # or
   yarn install
   # or
   pnpm install
   ```

3. **set up environment variables**
   
   create a `.env.local` file in the root directory with the following:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
   ```

4. **run the development server**
   ```bash
   npm run dev
   ```

   open [http://localhost:3000](http://localhost:3000) in your browser.

### available scripts

| script | description |
|--------|-------------|
| `npm run dev` | start development server with turbopack |
| `npm run build` | build for production |
| `npm run start` | start production server |
| `npm run lint` | run eslint checks |

## configuration

### tailwind css
custom tailwind configuration includes:
- extended color palette
- custom spacing and sizing
- typography plugin for rich text styling
- animation utilities

### typescript
- strict mode enabled
- path alias `@/*` points to `src/*`
- target: es2017

### image optimization
- configured for remote images from any https/http source
- next.js automatic image optimization enabled

## development

### code style
- typescript for type safety
- eslint for code quality
- turbopack for fast builds

### component guidelines
- use radix ui components as foundation
- extend with tailwind css styling
- follow the `@/*` path alias pattern
- create reusable components in `src/components/ui/`
- keep page-specific components in `src/components/sections/`

### hooks
- custom hooks are located in `src/hooks/`
- use react hooks for state management
- implement context providers for global state (auth, cart, wishlist)

## key features implementation

### authentication
built with supabase auth and better auth for secure user authentication, registration, and session management.

### cart & wishlist
custom react hooks (`use-cart`, `use-wishlist`) provide client-side state management for shopping features with persistence support.

### product management
products are displayed through dynamic routes with slug-based urls for seo optimization.

### visual editing
component tagger system for visual editing support in the application.

## performance optimizations

- next.js image optimization
- turbopack for faster builds
- code splitting with dynamic imports
- css optimization with tailwind
- font optimization with next/font

## deployment

### deploy on vercel (recommended)

the easiest way to deploy is using vercel:

1. push your code to github
2. import the project in vercel
3. set environment variables in vercel dashboard
4. deploy with a single click

[view deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying)

### other platforms

the app can also be deployed to:
- docker containers
- traditional node.js servers
- serverless platforms (aws lambda, google cloud functions)

## browser support

- chrome (latest)
- firefox (latest)
- safari (latest)
- edge (latest)
- mobile browsers (ios safari, chrome android)

## contributing

1. create a feature branch: `git checkout -b feature/your-feature`
2. make your changes and commit: `git commit -m 'add new feature'`
3. push to the branch: `git push origin feature/your-feature`
4. open a pull request

## license

this project is proprietary and confidential.

## support & contact

for questions, issues, or feedback:
- email: support@maiee-sarees.com
- website: [maiee-sarees.com](https://maiee-sarees.com)
- contact page: available in the application

## troubleshooting

### development server not starting
```bash
# clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
npm run dev
```

### supabase connection issues
- verify environment variables in `.env.local`
- check supabase project is active
- ensure api keys have correct permissions

### build errors
- check node.js version compatibility (18+)
- clear `.next` build cache: `rm -rf .next`
- run `npm install` to ensure dependencies are up to date

## roadmap

- enhanced product filtering and search
- customer reviews and ratings
- advanced inventory management
- mobile app (react native)
- ai-powered product recommendations
- multi-language support
- advanced analytics dashboard


``` 

what would you like me to do next? (examples: add a short project summary badge, add contribution guidelines, or open a branch+pull request with further readme edits)
