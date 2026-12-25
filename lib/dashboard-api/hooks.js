'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { dashboardClient } from './client';

export const dashboardKeys = {
  me: ['dashboard', 'me'],
  overview: (range) => ['dashboard', 'overview', range],
  settings: ['dashboard', 'settings'],
  projects: ['dashboard', 'projects'],
  project: (id) => ['dashboard', 'projects', String(id)],
  projectCategories: ['dashboard', 'project-categories'],
  services: ['dashboard', 'services'],
  serviceForm: (serviceId) => ['dashboard', 'service-form', String(serviceId)],
  submissions: (params) => ['dashboard', 'submissions', params],
  messages: (params) => ['dashboard', 'messages', params],
  about: ['dashboard', 'about'],
  reviews: ['dashboard', 'reviews'],
  newsCategories: ['dashboard', 'news-categories'],
  newsPosts: ['dashboard', 'news-posts'],
  navigation: (location = 'all') => ['dashboard', 'navigation', location],
  socials: ['dashboard', 'socials'],
  hero: ['dashboard', 'hero'],
  stats: ['dashboard', 'stats'],
  superAdminStats: ['dashboard', 'super-admin', 'stats'],
  superAdminTenants: ['dashboard', 'super-admin', 'tenants'],
  superAdminAuditLogs: (params) => ['dashboard', 'super-admin', 'audit-logs', params],
};

export function useDashboardMe(initialData = undefined) {
  return useQuery({
    queryKey: dashboardKeys.me,
    queryFn: () => dashboardClient.auth.me(),
    initialData,
    staleTime: 60_000,
    retry: false,
  });
}

export function useDashboardOverview(range = '30d', enabled = true) {
  return useQuery({
    queryKey: dashboardKeys.overview(range),
    queryFn: () => dashboardClient.get('/admin/dashboard', { params: { range } }),
    enabled,
    staleTime: 30_000,
  });
}

export function useSiteSettings(enabled = true) {
  return useQuery({
    queryKey: dashboardKeys.settings,
    queryFn: () => dashboardClient.get('/admin/settings'),
    enabled,
    staleTime: 30_000,
  });
}

export function useUpdateSiteSettings() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload) => dashboardClient.put('/admin/settings', payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: dashboardKeys.settings });
      queryClient.invalidateQueries({ queryKey: ['dashboard', 'overview'] });
    },
  });
}

export function useUploadSiteMedia() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ collection, file }) => {
      const formData = new FormData();
      formData.append('file', file);
      return dashboardClient.post(`/admin/settings/media/${collection}`, formData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: dashboardKeys.settings });
      queryClient.invalidateQueries({ queryKey: ['dashboard', 'overview'] });
    },
  });
}

export function useAdminProjects(enabled = true) {
  return useQuery({
    queryKey: dashboardKeys.projects,
    queryFn: () => dashboardClient.get('/admin/projects'),
    enabled,
    staleTime: 15_000,
  });
}

export function useAdminProject(id, enabled = true) {
  return useQuery({
    queryKey: dashboardKeys.project(id),
    queryFn: () => dashboardClient.get(`/admin/projects/${id}`),
    enabled: Boolean(id) && id !== 'new' && enabled,
    staleTime: 15_000,
  });
}

export function useAdminProjectCategories(enabled = true) {
  return useQuery({
    queryKey: dashboardKeys.projectCategories,
    queryFn: () => dashboardClient.get('/admin/project-categories'),
    enabled,
    staleTime: 60_000,
  });
}

export function useCreateProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload) => dashboardClient.post('/admin/projects', payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: dashboardKeys.projects });
      queryClient.invalidateQueries({ queryKey: ['dashboard', 'overview'] });
    },
  });
}

export function useUpdateProject(id) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload) => {
      if (payload instanceof FormData) {
        payload.append('_method', 'PUT');
        return dashboardClient.post(`/admin/projects/${id}`, payload);
      }
      return dashboardClient.put(`/admin/projects/${id}`, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: dashboardKeys.projects });
      queryClient.invalidateQueries({ queryKey: dashboardKeys.project(id) });
      queryClient.invalidateQueries({ queryKey: ['dashboard', 'overview'] });
    },
  });
}

export function useDeleteProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) => dashboardClient.del(`/admin/projects/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: dashboardKeys.projects });
      queryClient.invalidateQueries({ queryKey: ['dashboard', 'overview'] });
    },
  });
}

export function useToggleProjectFeatured() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) =>
      dashboardClient.patch(`/admin/projects/${id}/toggle-featured`),
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: dashboardKeys.projects });
      queryClient.invalidateQueries({ queryKey: dashboardKeys.project(id) });
      queryClient.invalidateQueries({ queryKey: ['dashboard', 'overview'] });
    },
  });
}

export function useReorderProjects() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (ids) =>
      dashboardClient.patch('/admin/projects/reorder', { ids }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: dashboardKeys.projects });
    },
  });
}

export function useUploadProjectGallery(projectId) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (files) => {
      const formData = new FormData();
      Array.from(files).forEach((file) => formData.append('files[]', file));
      return dashboardClient.post(`/admin/projects/${projectId}/gallery`, formData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: dashboardKeys.project(projectId) });
      queryClient.invalidateQueries({ queryKey: dashboardKeys.projects });
    },
  });
}

export function useDeleteProjectMedia(projectId) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (mediaId) =>
      dashboardClient.del(`/admin/projects/${projectId}/media/${mediaId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: dashboardKeys.project(projectId) });
      queryClient.invalidateQueries({ queryKey: dashboardKeys.projects });
    },
  });
}

export function useReorderProjectMedia(projectId) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (ids) =>
      dashboardClient.patch(`/admin/projects/${projectId}/media/reorder`, { ids }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: dashboardKeys.project(projectId) });
      queryClient.invalidateQueries({ queryKey: dashboardKeys.projects });
    },
  });
}

export function useAdminServices(enabled = true) {
  return useQuery({
    queryKey: dashboardKeys.services,
    queryFn: () => dashboardClient.get('/admin/services'),
    enabled,
    staleTime: 30_000,
  });
}

export function useCreateService() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload) => dashboardClient.post('/admin/services', payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: dashboardKeys.services });
      queryClient.invalidateQueries({ queryKey: ['dashboard', 'overview'] });
    },
  });
}

export function useUpdateService() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }) =>
      dashboardClient.put(`/admin/services/${id}`, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: dashboardKeys.services });
      queryClient.invalidateQueries({ queryKey: ['dashboard', 'overview'] });
    },
  });
}

export function useDeleteService() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) => dashboardClient.del(`/admin/services/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: dashboardKeys.services });
      queryClient.invalidateQueries({ queryKey: ['dashboard', 'overview'] });
    },
  });
}

export function useServiceForm(serviceId, enabled = true) {
  return useQuery({
    queryKey: dashboardKeys.serviceForm(serviceId),
    queryFn: () => dashboardClient.get(`/admin/services/${serviceId}/form`),
    enabled: Boolean(serviceId) && enabled,
    staleTime: 15_000,
  });
}

export function useUpsertServiceForm(serviceId) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload) =>
      dashboardClient.put(`/admin/services/${serviceId}/form`, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: dashboardKeys.serviceForm(serviceId),
      });
    },
  });
}

export function useAdminSubmissions(params = {}, enabled = true) {
  return useQuery({
    queryKey: dashboardKeys.submissions(params),
    queryFn: () => dashboardClient.get('/admin/submissions', { params }),
    enabled,
    staleTime: 15_000,
  });
}

export function useUpdateSubmission() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }) =>
      dashboardClient.patch(`/admin/submissions/${id}`, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dashboard', 'submissions'] });
    },
  });
}

export function useDeleteSubmission() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) => dashboardClient.del(`/admin/submissions/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dashboard', 'submissions'] });
    },
  });
}

// --- Pulse / News ---
export function useAdminNewsCategories(enabled = true) {
  return useQuery({
    queryKey: dashboardKeys.newsCategories,
    queryFn: () => dashboardClient.get('/admin/news-categories'),
    enabled,
    staleTime: 30_000,
  });
}

export function useCreateNewsCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => dashboardClient.post('/admin/news-categories', payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: dashboardKeys.newsCategories }),
  });
}

export function useUpdateNewsCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }) =>
      dashboardClient.put(`/admin/news-categories/${id}`, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: dashboardKeys.newsCategories }),
  });
}

export function useDeleteNewsCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id) => dashboardClient.del(`/admin/news-categories/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: dashboardKeys.newsCategories }),
  });
}

export function useReorderNewsCategories() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (ids) => dashboardClient.post('/admin/news-categories/reorder', { ids }),
    onSuccess: () => qc.invalidateQueries({ queryKey: dashboardKeys.newsCategories }),
  });
}

export function useAdminNews(enabled = true) {
  return useQuery({
    queryKey: dashboardKeys.newsPosts,
    queryFn: () => dashboardClient.get('/admin/news'),
    enabled,
    staleTime: 15_000,
  });
}

export function useCreateNewsPost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => dashboardClient.post('/admin/news', payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: dashboardKeys.newsPosts });
      qc.invalidateQueries({ queryKey: ['dashboard', 'overview'] });
    },
  });
}

export function useUpdateNewsPost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }) => {
      if (payload instanceof FormData) {
        payload.append('_method', 'PUT');
        return dashboardClient.post(`/admin/news/${id}`, payload);
      }
      return dashboardClient.put(`/admin/news/${id}`, payload);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: dashboardKeys.newsPosts });
      qc.invalidateQueries({ queryKey: ['dashboard', 'overview'] });
    },
  });
}

export function useDeleteNewsPost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id) => dashboardClient.del(`/admin/news/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: dashboardKeys.newsPosts });
      qc.invalidateQueries({ queryKey: ['dashboard', 'overview'] });
    },
  });
}

export function useToggleNewsPublish() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id) => dashboardClient.patch(`/admin/news/${id}/publish`),
    onSuccess: () => qc.invalidateQueries({ queryKey: dashboardKeys.newsPosts }),
  });
}

// --- Navigation Items ---
export function useAdminNavigation(location = null, enabled = true) {
  return useQuery({
    queryKey: dashboardKeys.navigation(location || 'all'),
    queryFn: () =>
      dashboardClient.get('/admin/navigation', {
        params: location ? { location } : undefined,
      }),
    enabled,
    staleTime: 15_000,
  });
}

export function useCreateNavigationItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => dashboardClient.post('/admin/navigation', payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['dashboard', 'navigation'] }),
  });
}

export function useUpdateNavigationItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }) =>
      dashboardClient.put(`/admin/navigation/${id}`, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['dashboard', 'navigation'] }),
  });
}

export function useDeleteNavigationItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id) => dashboardClient.del(`/admin/navigation/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['dashboard', 'navigation'] }),
  });
}

export function useReorderNavigation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (ids) => dashboardClient.post('/admin/navigation/reorder', { ids }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['dashboard', 'navigation'] }),
  });
}

// --- Social Links ---
export function useAdminSocials(enabled = true) {
  return useQuery({
    queryKey: dashboardKeys.socials,
    queryFn: () => dashboardClient.get('/admin/socials'),
    enabled,
    staleTime: 15_000,
  });
}

export function useCreateSocialLink() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => dashboardClient.post('/admin/socials', payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: dashboardKeys.socials }),
  });
}

export function useUpdateSocialLink() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }) => dashboardClient.put(`/admin/socials/${id}`, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: dashboardKeys.socials }),
  });
}

export function useDeleteSocialLink() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id) => dashboardClient.del(`/admin/socials/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: dashboardKeys.socials }),
  });
}

export function useReorderSocials() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (ids) => dashboardClient.post('/admin/socials/reorder', { ids }),
    onSuccess: () => qc.invalidateQueries({ queryKey: dashboardKeys.socials }),
  });
}

// --- Hero & Stats ---
export function useAdminHero(enabled = true) {
  return useQuery({
    queryKey: dashboardKeys.hero,
    queryFn: () => dashboardClient.get('/admin/hero'),
    enabled,
    staleTime: 15_000,
  });
}

export function useUpdateHero() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => dashboardClient.put('/admin/hero', payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: dashboardKeys.hero }),
  });
}

export function useAdminStats(enabled = true) {
  return useQuery({
    queryKey: dashboardKeys.stats,
    queryFn: () => dashboardClient.get('/admin/stats'),
    enabled,
    staleTime: 15_000,
  });
}

export function useCreateStatItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => dashboardClient.post('/admin/stats', payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: dashboardKeys.stats }),
  });
}

export function useUpdateStatItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }) => dashboardClient.put(`/admin/stats/${id}`, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: dashboardKeys.stats }),
  });
}

export function useDeleteStatItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id) => dashboardClient.del(`/admin/stats/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: dashboardKeys.stats }),
  });
}

export function useReorderStats() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (ids) => dashboardClient.post('/admin/stats/reorder', { ids }),
    onSuccess: () => qc.invalidateQueries({ queryKey: dashboardKeys.stats }),
  });
}

export function useSuperAdminStats(enabled = true) {
  return useQuery({
    queryKey: dashboardKeys.superAdminStats,
    queryFn: () => dashboardClient.get('/super-admin/stats'),
    enabled,
    staleTime: 30_000,
  });
}

export function useSuperAdminTenants(enabled = true) {
  return useQuery({
    queryKey: dashboardKeys.superAdminTenants,
    queryFn: () => dashboardClient.get('/super-admin/tenants'),
    enabled,
    staleTime: 15_000,
  });
}

export function useCreateTenant() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload) => dashboardClient.post('/super-admin/tenants', payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: dashboardKeys.superAdminTenants });
      queryClient.invalidateQueries({ queryKey: dashboardKeys.superAdminStats });
    },
  });
}

export function useUpdateTenantStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }) =>
      dashboardClient.patch(`/super-admin/tenants/${id}/status`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: dashboardKeys.superAdminTenants });
      queryClient.invalidateQueries({ queryKey: dashboardKeys.superAdminStats });
      queryClient.invalidateQueries({ queryKey: ['dashboard', 'super-admin', 'audit-logs'] });
    },
  });
}

export function useImpersonateTenant() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (tenantId) =>
      dashboardClient.post(`/super-admin/tenants/${tenantId}/impersonate`),
    onSuccess: () => {
      queryClient.clear();
    },
  });
}

export function useSuperAdminAuditLogs(params = {}, enabled = true) {
  return useQuery({
    queryKey: dashboardKeys.superAdminAuditLogs(params),
    queryFn: () => dashboardClient.get('/super-admin/audit-logs', { params }),
    enabled,
    staleTime: 15_000,
  });
}

export function useLoginMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (credentials) => dashboardClient.auth.login(credentials),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: dashboardKeys.me });
    },
  });
}

export function useLogoutMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => dashboardClient.auth.logout(),
    onSuccess: () => {
      queryClient.clear();
    },
  });
}

export function useStopImpersonationMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => dashboardClient.auth.stopImpersonation(),
    onSuccess: () => {
      queryClient.clear();
    },
  });
}

// ── Contact Messages (Inquiries) ──────────────────────────────────────────────
export function useAdminMessages(params = {}, enabled = true) {
  return useQuery({
    queryKey: dashboardKeys.messages(params),
    queryFn: () => dashboardClient.get('/admin/messages', { params }),
    enabled,
    staleTime: 15_000,
  });
}

export function useUpdateMessageStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }) =>
      dashboardClient.patch(`/admin/messages/${id}`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dashboard', 'messages'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard', 'overview'] });
    },
  });
}

export function useReplyMessage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, reply_note }) =>
      dashboardClient.post(`/admin/messages/${id}/reply`, { reply_note }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dashboard', 'messages'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard', 'overview'] });
    },
  });
}

export function useDeleteMessage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) => dashboardClient.delete(`/admin/messages/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dashboard', 'messages'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard', 'overview'] });
    },
  });
}

// ── About Profile ─────────────────────────────────────────────────────────────
export function useAdminAbout(enabled = true) {
  return useQuery({
    queryKey: dashboardKeys.about,
    queryFn: () => dashboardClient.get('/admin/about'),
    enabled,
    staleTime: 30_000,
  });
}

export function useUpdateAdminAbout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload) => dashboardClient.put('/admin/about', payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: dashboardKeys.about });
      queryClient.invalidateQueries({ queryKey: ['dashboard', 'overview'] });
    },
  });
}

// ── Reviews ───────────────────────────────────────────────────────────────────
export function useAdminReviews(enabled = true) {
  return useQuery({
    queryKey: dashboardKeys.reviews,
    queryFn: () => dashboardClient.get('/admin/reviews'),
    enabled,
    staleTime: 15_000,
  });
}

export function useCreateReview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload) => dashboardClient.post('/admin/reviews', payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: dashboardKeys.reviews });
    },
  });
}

export function useUpdateReview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }) =>
      dashboardClient.put(`/admin/reviews/${id}`, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: dashboardKeys.reviews });
    },
  });
}

export function useDeleteReview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) => dashboardClient.delete(`/admin/reviews/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: dashboardKeys.reviews });
    },
  });
}

export function useReorderReviews() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (ids) => dashboardClient.patch('/admin/reviews/reorder', { ids }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: dashboardKeys.reviews });
    },
  });
}
