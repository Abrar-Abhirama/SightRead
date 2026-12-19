export type HealthResponse = {
  status: "ok";
  version: string;
};

export type ApiErrorBody = {
  error: {
    code: string;
    message: string;
  };
};
