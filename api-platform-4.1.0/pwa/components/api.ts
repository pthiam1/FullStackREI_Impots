const API_URL = "https://localhost";

export async function fetchSerie(anneeDebut: number, anneeFin: number, impot: string) {
  const r = await fetch(
    `${API_URL}/vue_serie_temporelles?annee[gte]=${anneeDebut}&annee[lte]=${anneeFin}&typeImpot=${impot}`
  );
  const json = await r.json();
  return json["member"] || [];
}
