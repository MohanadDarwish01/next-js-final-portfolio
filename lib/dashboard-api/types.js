/**
 * Shared JSDoc types matching API_CONTRACT.md for the Studio Dashboard.
 *
 * @typedef {'super_admin' | 'owner' | 'editor'} UserRole
 * @typedef {'active' | 'suspended' | 'trial'} TenantStatus
 *
 * @typedef {object} DashboardTenant
 * @property {number} id
 * @property {string} slug
 * @property {string} name
 * @property {TenantStatus} status
 *
 * @typedef {object} DashboardUser
 * @property {number} id
 * @property {string} name
 * @property {string} email
 * @property {UserRole} role
 * @property {boolean} isActive
 * @property {string|null} lastLoginAt
 * @property {DashboardTenant|null} tenant
 *
 * @typedef {object} DashboardSession
 * @property {DashboardUser|null} user
 * @property {boolean} isImpersonating
 *
 * @typedef {object} DashboardSeriesPoint
 * @property {string} date
 * @property {number} views
 * @property {number} cvDownloads
 *
 * @typedef {object} DashboardOverview
 * @property {number} projectsTotal
 * @property {number} projectsPublished
 * @property {number} servicesTotal
 * @property {number} newsTotal
 * @property {number} unreadMessages
 * @property {'7d' | '30d' | '90d'} range
 * @property {{ start: string, end: string }} period
 * @property {number} totalViews
 * @property {number} cvDownloads
 * @property {DashboardSeriesPoint[]} series
 * @property {Array<{ source: string, count: number }>} topReferrals
 * @property {Array<{ id: number, action: string, targetType: string|null, targetId: number|null, createdAt: string }>} recentActivity
 */

export {};
