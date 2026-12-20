const fs = require('fs');
const path = require('path');

const mkdir = (dir) => { if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true }); };

// 1. Rename src/pages to src/app mapping
mkdir('src/app');

// Define route mappings
const routes = {
  'HomePage.jsx': 'page.jsx',
  'CommissionsHubPage.jsx': 'commissions/page.jsx',
  'PortraitMarketplacePage.jsx': 'commissions/portrait-artists/page.jsx',
  'RequestQuotePage.jsx': 'request-a-quote/page.jsx',
  // 'RequestQuotePage.jsx' also mapped to request-a-quote/[artistSlug] - we'll handle dynamic later if needed
  'PostCommissionPage.jsx': 'post-a-commission/page.jsx',
  'ArtistsDirectoryPage.jsx': 'artists/page.jsx',
  'ArtistProfilePage.jsx': 'artists/[slug]/page.jsx',
  'DashboardPage.jsx': 'dashboard/page.jsx', // Also /account mapped to /dashboard via Next config later maybe
  'ArtistStudioDashboardPage.jsx': 'artist-studio/page.jsx',
  'ShopPage.jsx': 'shop/page.jsx',
  'ProductDetailsPage.jsx': 'shop/[slug]/page.jsx',
  'HowItWorksPage.jsx': 'how-it-works/page.jsx',
  'AboutPage.jsx': 'about/page.jsx',
  'FaqPage.jsx': 'faq/page.jsx',
  'ReviewsPage.jsx': 'reviews/page.jsx',
  'ContactPage.jsx': 'contact/page.jsx',
  'ServiceCityMarketplacePage.jsx': 'commissions/[service]/[city]/page.jsx'
};

const pagesDir = 'src/pages';
const appDir = 'src/app';

// Read all files in src/components and src/pages to fix imports
const fixReactRouterImports = (content) => {
  content = content.replace(/import\s+{([^}]*)}\s+from\s+['"]react-router-dom['"]/g, (match, imports) => {
    let nextImports = [];
    if (imports.includes('Link')) {
      content = content.replace(/<Link\s+to=/g, '<Link href=');
      return `import Link from 'next/link';`; // We might lose other imports if they are mixed, let's just do a blanket replace for Link
    }
    return match;
  });
  
  // replace all Link to= with Link href=
  content = content.replace(/<Link([^>]*?)to=/g, '<Link$1href=');
  // replace react-router-dom Link with next/link
  content = content.replace(/import\s+\{\s*Link(.*?)\}\s+from\s+['"]react-router-dom['"];?/g, "import Link$1 from 'next/link';");
  
  // useLocation -> usePathname
  if (content.includes('useLocation')) {
    content = content.replace(/import\s+\{([^}]*)useLocation([^}]*)\}\s+from\s+['"]react-router-dom['"];?/, '');
    content = `import { usePathname } from 'next/navigation';\n` + content;
    content = content.replace(/const\s+\{\s*pathname\s*\}\s*=\s*useLocation\(\);/g, 'const pathname = usePathname();');
  }

  // useNavigate -> useRouter
  if (content.includes('useNavigate')) {
    content = content.replace(/import\s+\{([^}]*)useNavigate([^}]*)\}\s+from\s+['"]react-router-dom['"];?/, '');
    content = `import { useRouter } from 'next/navigation';\n` + content;
    content = content.replace(/useNavigate\(\)/g, 'useRouter()');
  }

  // useParams
  if (content.includes('useParams')) {
    content = content.replace(/import\s+\{([^}]*)useParams([^}]*)\}\s+from\s+['"]react-router-dom['"];?/, '');
    content = `import { useParams } from 'next/navigation';\n` + content;
  }
  
  // Clean up any empty react-router-dom imports
  content = content.replace(/import\s+\{\s*\}\s+from\s+['"]react-router-dom['"];?\n?/g, '');
  content = content.replace(/import\s+['"]react-router-dom['"];?\n?/g, '');

  // Add "use client" if there are hooks
  if (content.includes('useState') || content.includes('useEffect') || content.includes('useRouter') || content.includes('usePathname') || content.includes('useParams')) {
    if (!content.includes('"use client"') && !content.includes("'use client'")) {
      content = '"use client";\n' + content;
    }
  }

  return content;
};

// Process components
const componentsDir = 'src/components';
const components = fs.readdirSync(componentsDir);
for (const comp of components) {
  if (comp.endsWith('.jsx') || comp.endsWith('.js')) {
    const p = path.join(componentsDir, comp);
    let content = fs.readFileSync(p, 'utf8');
    content = fixReactRouterImports(content);
    fs.writeFileSync(p, content);
  }
}

// Process pages and move them
const pages = fs.readdirSync(pagesDir);
for (const page of pages) {
  if (page.endsWith('.jsx')) {
    const routePath = routes[page];
    if (routePath) {
      const targetDir = path.join(appDir, path.dirname(routePath));
      mkdir(targetDir);
      const targetFile = path.join(appDir, routePath);
      let content = fs.readFileSync(path.join(pagesDir, page), 'utf8');
      content = fixReactRouterImports(content);
      
      // Fix imports for components since pages moved deeper
      // Instead of calculating exact relative depth, just replace "../components" with "@/components" and we will configure next to use @/ alias (default). Or just use relative.
      // Easiest is counting depth:
      const depth = routePath.split('/').length - 1;
      let relativePrefix = '../';
      for (let i = 0; i < depth; i++) relativePrefix += '../';
      if (depth === 0) relativePrefix = '../'; // for app/page.jsx it is same level as src/app, so components is ../components? No, it's ./components if we moved it, wait.
      
      // Actually, if app is in src/app, components is in src/components.
      // app/page.jsx -> ../components
      // app/shop/page.jsx -> ../../components
      content = content.replace(/\.\.\/components/g, relativePrefix + 'components');
      content = content.replace(/\.\.\/data/g, relativePrefix + 'data');
      
      fs.writeFileSync(targetFile, content);
    }
  }
}

console.log("Migration script step 1 completed.");
