const API_URL = "https://localhost";

export async function fetchSerie(anneeDebut: number, anneeFin: number, impot: string) {
  const r = await fetch(
    `${API_URL}/vue_serie_temporelles?annee[gte]=${anneeDebut}&annee[lte]=${anneeFin}&typeImpot=${impot}`
  );
  const json = await r.json();
  return json["member"] || [];
}

export async function fetchRepartition(annee: number, impot: string) {
  const r = await fetch(
    `${API_URL}/vue_repartition_regions?typeImpot=${impot}&annee=${annee}`
  );
  const json = await r.json();
  return json["member"] || [];
}
export async function fetchCorrelation(
  departement: string,
  annee: number,
  typeImpot: string
) {
  const r = await fetch(
    `${API_URL}/vue_correlations?collectivite=COMMUNE&codeDepartement=${departement}&annee=${annee}&typeImpot=${typeImpot}`
  );

  if (!r.ok) {
    throw new Error("Erreur lors du chargement du nuage de points");
  }

  const json = await r.json();

  return json["member"] || [];
}
