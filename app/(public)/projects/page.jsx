import { Suspense } from 'react';
import { cookies } from 'next/headers';
import { LANG_COOKIE_KEY } from '@/lib/i18n';
import { getProjectsContent } from '@/features/projects/api/projects.service';
import ProjectsPage from '@/features/projects/components/ProjectsPage';

async function ProjectsContentLoader({ searchParams }) {
    const cookieStore = await cookies();
    const params = await searchParams;
    const lang = cookieStore.get(LANG_COOKIE_KEY)?.value === 'ar' ? 'ar' : 'en';

    const projectsData = await getProjectsContent(lang, {
        category: params?.category,
        q: params?.q,
        year: params?.year,
        live: params?.live === '1',
        sort: params?.sort,
        page: params?.page,
    });

    return <ProjectsPage data={projectsData} isRtl={lang === 'ar'} />;
}

export default function ProjectsRoute({ searchParams }) {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen bg-[#0a0c0a] pt-24 text-center text-sm text-zinc-500">
                    Loading projects...
                </div>
            }
        >
            <ProjectsContentLoader searchParams={searchParams} />
        </Suspense>
    );
}
