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
  jobUrl: string;
  engagementWay: string;
  minSalary: number | null;
  maxSalary: number | null;
  currency: string;
  status: string;
  jobType: string;
  jobNature: string;
  location: string;
  additionalNote: string;
}