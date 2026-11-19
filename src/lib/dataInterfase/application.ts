export interface ExistingApplicationSummary {
  _id: string;
  companyName: string;
  position: string;
  dateApplied: string;
  status: string;
}

export interface AddApplicationResponse {
  acknowledged?: boolean;
  insertedId?: string;
  existing?: boolean;
  message?: string;
  error?: string;
  isReapplied?: boolean;
  existingApplication?: ExistingApplicationSummary;
}

export interface AddApplicationPayload {
  companyName: string;
  position: string;
  dateApplied: string;
  additionalDate: string | null;
  additionalTime: string | null;
  jobUrl: string;
  engagementWay: string;
  minSalary: number | null;
  maxSalary: number | null;
  currency: string;
  sallaryType: string;
  status: string;
  jobType: string;
  jobNature: string;
  location: string;
  additionalNote: string;
  confirmReapply?: boolean;
}

export interface Applications extends AddApplicationPayload {
  _id: string;
  userId: string;
  appliedAt: Date;
}

export interface FilterOptions {
  statuses: string[];
  jobTypes: string[];
}

export interface GetApplicationResponse {
  success: boolean;
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
  applications: Applications[];
}
