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

// Details page theke je kono field update korar action.
// PATCH e shudhu ja pathano hoy setai update hoy, baki field awakke thake.
export const updateApplicationAction = async (
  id: string,
  data: Partial<AddApplicationPayload>,
) => {
  return serverMutation<{ success: boolean; error?: string }>(
    `/api/applications/${id}`,
    data,
    "PATCH",
  );
};

export const deleteApplicationAction = async (id: string) => {
  return serverMutation<{ success: boolean; error?: string }>(
    `/api/applications/${id}`,
    undefined,
    "DELETE",
  );
};
