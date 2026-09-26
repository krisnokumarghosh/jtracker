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
