import { PROJECTS_MOCK } from './projects.mock';

export const REVISIONS_MOCK = Object.fromEntries(
  PROJECTS_MOCK.slice(0, 6).map((project) => [
    project.id,
    [
      {
        id: `${project.id}_v2`,
        projectId: project.id,
        versionNumber: 2,
        kind: 'published',
        note: 'Published interactive block updates',
        author: 'Portfolio Owner',
        createdAt: project.publishedAt,
        snapshot: JSON.parse(JSON.stringify(project.publishedRevision)),
      },
      {
        id: `${project.id}_v1`,
        projectId: project.id,
        versionNumber: 1,
        kind: 'snapshot',
        note: 'Initial case study structure',
        author: 'Portfolio Owner',
        createdAt: project.createdAt,
        snapshot: {
          ...JSON.parse(JSON.stringify(project.publishedRevision)),
          blocks: project.publishedRevision.blocks.slice(0, 2),
        },
      },
    ],
  ])
);
