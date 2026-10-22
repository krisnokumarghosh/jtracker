export interface AddApplicationResponse {
  acknowledged: boolean;
  insertedId: string;
}

export interface AddApplicationPayload {
  userId: string;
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
}

export interface Applications extends AddApplicationPayload {
  _id: string;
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
