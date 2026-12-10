type LoginPayload = {
  email: string;
  password: string;
};

async function login(form_data: FormData): Promise<LoginResponse> {
  const method = "POST";
  const headers = { "Content-Type": "application/json" };
  const url = `/login`;
  const payload = Object.fromEntries(form_data) as LoginPayload;

  const body = JSON.stringify(payload);

  const response = await fetch(url, { method, headers, body });

  if (!response.ok) {
    const reason = await response.text();
    throw new Error(reason);
  }

  return response.json();
}

export { login };
