import React, { Component, Suspense, lazy, useEffect, useState } from 'react';
import { BrandLoader } from './components/common/BrandLoader';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import type { DetailViewMode } from './components/collection/DiamondProductViewer';
import { DIAMOND_COLLECTION_PRODUCTS } from './data/diamondCollection';
import { Home } from './pages/Home';
import { navigateTo, usePathname } from './utils/navigation';

const LazyDiamondCollectionPage = lazy(() =>
  import('./pages/DiamondCollectionPage').then((m) => ({
    default: m.DiamondCollectionPage,
  }))
);

const LazyProductDetailPage = lazy(() =>
  import('./pages/ProductDetailPage').then((m) => ({
    default: m.ProductDetailPage,
  }))
);

class RouteErrorBoundary extends Component<
  { resetKey: string; children: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidUpdate(prevProps: { resetKey: string }) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[60vh] bg-[#FAF5EB] flex flex-col items-center justify-center p-8 text-center">
          <h2 className="font-display text-3xl text-[#490619]">
            Refreshing Showroom View
          </h2>
          <p className="mt-2 text-sm text-[#5A4A46] max-w-md">
            A display transition was interrupted. Click below to reload the current collection cleanly.
          </p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false })}
            className="mt-5 px-6 py-2.5 bg-[#740D2B] text-[#FAF5EB] text-xs uppercase tracking-[0.18em] cursor-pointer hover:bg-[#5E0A22]"
          >
            Continue Viewing
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export const App: React.FC = () => {
  const pathname = usePathname();
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [bootLoading, setBootLoading] = useState(true);

  useEffect(() => {
    const finish = () => setBootLoading(false);
    if (document.readyState === 'complete') {
      const t = window.setTimeout(finish, 320);
      return () => window.clearTimeout(t);
    }
    const maxCap = window.setTimeout(finish, 650);
    window.addEventListener('load', finish, { once: true });
    return () => {
      window.clearTimeout(maxCap);
      window.removeEventListener('load', finish);
    };
  }, []);

  const handleToggleWishlist = (productId: string) => {
    setWishlistIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  const handleScrollToHomeSection = (sectionId: string) => {
    navigateTo('/');
    window.setTimeout(() => {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  };

  const [rawPath, rawSearch = ''] = pathname.split('?');
  const normalized = rawPath.replace(/\/+$/, '') || '/';

  const headerProps = {
    wishlistIds,
    bagIds: [] as string[],
    onSelectCategory: (cat: string) =>
      navigateTo(`/collections/diamond-jewellery?category=${cat}`),
    onSelectProduct: (p: { name: string }) => {
      const matched = DIAMOND_COLLECTION_PRODUCTS.find(
        (cp) => cp.name.toLowerCase() === p.name.toLowerCase()
      );
      navigateTo(`/products/${matched ? matched.slug : DIAMOND_COLLECTION_PRODUCTS[0].slug}`);
    },
    onScrollToSection: handleScrollToHomeSection,
    onToggleWishlistDrawer: () => {},
    onToggleBagDrawer: () => {},
  };

  const footerNode = (
    <Footer
      onScrollToSection={handleScrollToHomeSection}
      onSelectCategory={(cat) =>
        navigateTo(
          cat === 'sets'
            ? '/collections/diamond-jewellery'
            : `/collections/diamond-jewellery?category=${cat}`
        )
      }
    />
  );

  // Route: /collections/diamond-jewellery
  if (normalized === '/collections/diamond-jewellery') {
    const initialCategory = new URLSearchParams(rawSearch).get('category') || 'all';
    return (
      <>
        {bootLoading && <BrandLoader fullscreen />}
        <RouteErrorBoundary resetKey={pathname}>
          <div key="route-collection" className="min-h-screen flex flex-col overflow-x-clip">
            <Header {...headerProps} />
            <main className="flex-1 min-w-0">
              <Suspense fallback={<BrandLoader label="Loading Diamond Collection" />}>
                <LazyDiamondCollectionPage
                  initialCategory={initialCategory}
                  wishlistIds={wishlistIds}
                  onToggleWishlist={handleToggleWishlist}
                />
              </Suspense>
            </main>
            {footerNode}
          </div>
        </RouteErrorBoundary>
      </>
    );
  }

  // Route: /products/:slug
  if (normalized.startsWith('/products/')) {
    const slug = decodeURIComponent(normalized.slice('/products/'.length));
    const searchParams = new URLSearchParams(rawSearch);
    const rawView = searchParams.get('view');
    const initialView: DetailViewMode | undefined =
      rawView === 'gallery'
        ? 'gallery'
        : rawView === 'tryon'
        ? 'tryon'
        : rawView === '360'
        ? '360'
        : rawView === '3d'
        ? '3d'
        : rawView === 'model'
        ? 'model'
        : undefined;

    return (
      <>
        {bootLoading && <BrandLoader fullscreen />}
        <RouteErrorBoundary resetKey={pathname}>
          <div key={`route-product-${slug}`} className="min-h-screen flex flex-col overflow-x-clip">
            <Header {...headerProps} />
            <main className="flex-1 min-w-0">
              <Suspense fallback={<BrandLoader label="Preparing Jewellery Details" />}>
                <LazyProductDetailPage
                  slug={slug}
                  initialView={initialView}
                  wishlistIds={wishlistIds}
                  onToggleWishlist={handleToggleWishlist}
                />
              </Suspense>
            </main>
            {footerNode}
          </div>
        </RouteErrorBoundary>
      </>
    );
  }

  // Existing Homepage
  return (
    <>
      {bootLoading && <BrandLoader fullscreen />}
      <RouteErrorBoundary resetKey={pathname}>
        <Home key="route-home" />
      </RouteErrorBoundary>
    </>
  );
};

export default App;
