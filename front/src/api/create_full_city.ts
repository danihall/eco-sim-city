type CreateCityPayload = {
  email: string;
  password: string;
  city_name: string;
  mayor_name: string;
};

async function createCity(form_data: FormData): Promise<LoginResponse> {
  const method = "POST";
  const headers = { "Content-Type": "application/json" };
  const url = `/city`;

  const payload = Object.fromEntries(form_data) as CreateCityPayload;
  const body = JSON.stringify(payload);

  const response = await fetch(url, { method, headers, body });

  if (!response.ok) {
    if (response.status === 409) {
      throw new Error(`${response.status}\ncette adresse mail: ${payload.email} existe déjà.`);
    }

    const reason = await response.text();
    throw new Error(`${response.status}\n${reason}`);
  }

  if (response.status !== 201) {
    throw new Error(`${response.status}\nShould be 201 Created.`);
  }

  const data = await response.json();

  if (!Object.hasOwn(data, "city_id")) {
    throw new Error(`Missing "city_id" field`);
  }

  return data;
}

export type { CreateCityPayload };
export { createCity };
