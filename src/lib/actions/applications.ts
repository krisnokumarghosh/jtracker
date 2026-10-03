"use server";

import { serverMutation } from "../core/server";
import {
  AddApplicationPayload,
  AddApplicationResponse,
} from "../dataInterfase/application";

export const createApplication = async (data: AddApplicationPayload) => {
  return serverMutation<AddApplicationResponse>(
    "/api/applications",
    data,
    "POST",
  );
};

export const deleteApplicationAction = async (id: string) => {
  return serverMutation<{ success: boolean; error?: string }>(
    `/api/applications/${id}`,
    undefined,
    "DELETE",
  );
};
