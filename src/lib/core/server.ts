export const serverMutation = async <T = unknown>(
  path: string,
  data?: unknown,
  methode: string = "POST",
): Promise<T> => {
  const options: RequestInit = {
    method: methode,
    headers: {
      "Content-Type": "application/json",
    },
  };

  if (data) {
    options.body = JSON.stringify(data);
  }

  const res = await fetch(`${path}`, options);
  return await res.json();
};