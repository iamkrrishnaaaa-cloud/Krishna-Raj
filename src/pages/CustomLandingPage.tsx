import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { CustomSectionRenderer } from '../components/builder/CustomSectionRenderer';

export function CustomLandingPage() {
  const { slug } = useParams<{ slug: string }>();
  const { siteContent, developerToken, cmsPreviewMode } = useAppContext();

  const pages = siteContent.customPages || [];
  const page = pages.find((p) => p.slug === slug);

  const canView = Boolean(page && (page.isPublished || (developerToken && cmsPreviewMode)));

  useDocumentTitle(
    canView && page ? page.seoTitle || page.title : 'Page Not Found',
    canView && page ? page.seoDescription : undefined
  );

  if (!canView || !page) {
    return (
      <main className="min-h-[65vh] bg-[#F8F7FF] py-16">
        <div className="mx-auto max-w-xl px-4 text-center space-y-4">
          <div className="glass-surface p-8 space-y-3">
            <h1 className="font-display text-2xl font-bold text-[#21165C]">Page Not Found</h1>
            <p className="text-sm text-[#666579]">
              This custom landing page does not exist or has not been published yet.
            </p>
            <Link
              to="/"
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-purple-gradient px-5 py-2 text-sm font-semibold text-white"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Home</span>
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="bg-white min-h-[70vh]">
      {!page.isPublished && developerToken && cmsPreviewMode && (
        <div className="bg-amber-100 border-b border-amber-300 px-4 py-2 text-center text-xs font-semibold text-amber-900">
          Draft Preview: "{page.title}" is currently unpublished and visible only in Developer Preview Mode.
        </div>
      )}

      {page.sections.length === 0 ? (
        <section className="py-16">
          <div className="mx-auto max-w-4xl px-4 text-center space-y-3">
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#21165C]">
              {page.title}
            </h1>
            <p className="text-sm text-[#666579]">
              No content blocks have been added to this page yet. Add sections from the Developer Website Builder.
            </p>
          </div>
        </section>
      ) : (
        page.sections.map((section) => (
          <CustomSectionRenderer key={section.id} section={section} />
        ))
      )}
    </main>
  );
}
