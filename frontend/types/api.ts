export type HealthResponse = {
  status: "ok";
  version: string;
};

export type ApiErrorBody = {
  detail: string;
};
