import { Suspense } from 'react';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import { BlockRenderer } from '@/features/projects/details/components/BlockRenderer';
import { getProjectDetails } from '@/features/projects/details/services/project-details.service';
import { LANG_COOKIE_KEY } from '@/lib/i18n';

export async function generateMetadata({ params }) {
    const { slug } = await params;
    const cookieStore = await cookies();
    const lang = cookieStore.get(LANG_COOKIE_KEY)?.value === 'ar' ? 'ar' : 'en';
    const project = await getProjectDetails(slug, lang);

    if (!project) {
        return {
            title: lang === 'ar' ? 'المشروع غير موجود' : 'Project Not Found',
        };
    }

    const heroBlock = project.blocks?.find((b) => b.type === 'hero');
    const title = project.meta?.title || heroBlock?.content?.title || slug;
    const description = project.meta?.summary || heroBlock?.content?.summary || '';

    return {
        title,
        description,
    };
}

async function ProjectDetailsLoader({ params }) {
    const { slug } = await params;
    const cookieStore = await cookies();
    const lang = cookieStore.get(LANG_COOKIE_KEY)?.value === 'ar' ? 'ar' : 'en';
    const isRtl = lang === 'ar';

    const project = await getProjectDetails(slug, lang);

    if (!project) {
        notFound();
    }

    return (
        <main
            dir={isRtl ? 'rtl' : 'ltr'}
            className="min-h-screen bg-[#0a0c0a] text-white"
        >
            <BlockRenderer blocks={project.blocks} isRtl={isRtl} />
        </main>
    );
}

function ProjectDetailsFallback() {
    return (
        <main className="min-h-screen bg-[#0a0c0a] px-4 pt-32 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-7xl animate-pulse space-y-12">
                <div className="h-96 rounded-3xl bg-white/[0.04]" />
                <div className="h-32 rounded-3xl bg-white/[0.04]" />
            </div>
        </main>
    );
}

export default function ProjectDetailsPage({ params }) {
    return (
        <Suspense fallback={<ProjectDetailsFallback />}>
            <ProjectDetailsLoader params={params} />
        </Suspense>
    );
}
