import { useEffect } from 'react';
import { useAppContext } from '../context/AppContext';

interface SEOOptions {
  breadcrumbs?: { name: string; path: string }[];
  faqItems?: { question: string; answer: string }[];
}

export function useDocumentTitle(title: string, description?: string, options?: SEOOptions) {
  const { siteContent } = useAppContext();

  useEffect(() => {
    const routePath = window.location.pathname || '/';
    const seoOverride = siteContent.seoPages?.[routePath];
    const resolvedTitle = seoOverride?.title?.trim() || title;
    const resolvedDescription = seoOverride?.description?.trim() || description;

    const fullTitle = resolvedTitle.includes('Property Group Buying')
      ? resolvedTitle
      : `${resolvedTitle} | Property Group Buying`;
    document.title = fullTitle;

    const currentUrl = window.location.origin + routePath;

    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) {
      canonical.setAttribute('href', currentUrl);
    } else {
      const link = document.createElement('link');
      link.setAttribute('rel', 'canonical');
      link.setAttribute('href', currentUrl);
      document.head.appendChild(link);
    }

    const ogUrl = document.querySelector('meta[property="og:url"]');
    if (ogUrl) {
      ogUrl.setAttribute('content', currentUrl);
    } else {
      const meta = document.createElement('meta');
      meta.setAttribute('property', 'og:url');
      meta.setAttribute('content', currentUrl);
      document.head.appendChild(meta);
    }

    if (resolvedDescription) {
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) metaDesc.setAttribute('content', resolvedDescription);

      const ogTitle = document.querySelector('meta[property="og:title"]');
      if (ogTitle) ogTitle.setAttribute('content', fullTitle);

      const ogDesc = document.querySelector('meta[property="og:description"]');
      if (ogDesc) ogDesc.setAttribute('content', resolvedDescription);

      const twTitle = document.querySelector('meta[name="twitter:title"]');
      if (twTitle) twTitle.setAttribute('content', fullTitle);

      const twDesc = document.querySelector('meta[name="twitter:description"]');
      if (twDesc) twDesc.setAttribute('content', resolvedDescription);
    }

    const scriptId = 'dynamic-route-jsonld';
    const existingScript = document.getElementById(scriptId);
    if (existingScript) existingScript.remove();

    const graph: Record<string, unknown>[] = [];
    if (options?.breadcrumbs && options.breadcrumbs.length > 0) {
      graph.push({
        '@type': 'BreadcrumbList',
        itemListElement: options.breadcrumbs.map((crumb, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: crumb.name,
          item: `${window.location.origin}${crumb.path}`,
        })),
      });
    }

    if (options?.faqItems && options.faqItems.length > 0) {
      graph.push({
        '@type': 'FAQPage',
        mainEntity: options.faqItems.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.answer,
          },
        })),
      });
    }

    if (graph.length > 0) {
      const script = document.createElement('script');
      script.id = scriptId;
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': graph,
      });
      document.head.appendChild(script);
    }

    return () => {
      const stale = document.getElementById(scriptId);
      if (stale) stale.remove();
    };
  }, [title, description, options]);
}
