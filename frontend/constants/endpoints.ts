/** All backend endpoint paths live here. */
export const ENDPOINTS = {
  auth: {
    register: "/api/auth/register",
    login: "/api/auth/login",
    me: "/api/auth/me",
    logout: "/api/auth/logout",
    forgotPassword: "/api/auth/forgot-password",
    resetPassword: "/api/auth/reset-password",
  },
  public: {
    contact: "/api/contact",
  },
  jobs: {
    list: "/api/jobs",
    detail: (id: string) => `/api/jobs/${id}`,
    create: "/api/jobs",
    update: (id: string) => `/api/jobs/${id}`,
    remove: (id: string) => `/api/jobs/${id}`,
    setActive: (id: string) => `/api/jobs/${id}/active`,
  },
  recruiter: {
    dashboard: "/api/recruiter/dashboard",
    jobs: "/api/recruiter/jobs",
    company: "/api/recruiter/company",
    companyLogo: "/api/recruiter/company/logo",
  },
} as const;
