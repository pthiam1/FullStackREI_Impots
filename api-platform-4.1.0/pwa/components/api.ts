const API_URL = "https://localhost";

// ================== CACHES MEMOIRE ==================
const cache: Record<string, any[]> = {};

// ================== UTILS ==================
function buildKey(parts: (string | number)[]) {
  return parts.join("|");
}

// ================== SERIE TEMPORELLE ==================
export async function fetchSerie(
  anneeDebut: number,
  anneeFin: number,
  impot: string
) {
  const key = buildKey(["serie", anneeDebut, anneeFin, impot]);
  if (cache[key]) return cache[key];

  const r = await fetch(
    `${API_URL}/vue_serie_temporelles?annee[gte]=${anneeDebut}&annee[lte]=${anneeFin}&typeImpot=${impot}`
  );

  const json = await r.json();
  return (cache[key] = json["member"] || []);
}

// ================== REPARTITION ==================
export async function fetchRepartition(annee: number, impot: string) {
  const key = buildKey(["repartition", annee, impot]);
  if (cache[key]) return cache[key];

  const r = await fetch(
    `${API_URL}/vue_repartition_regions?typeImpot=${impot}&annee=${annee}`
  );

  const json = await r.json();
  return (cache[key] = json["member"] || []);
}

// ================== CORRELATION ==================
export async function fetchCorrelation(
  departement: string,
  annee: number,
  typeImpot: string
) {
  const key = buildKey(["correlation", departement, annee, typeImpot]);
  
  if (cache[key]) {
    // Retourner une NOUVELLE référence du tableau
    return [...cache[key]];
  }
  
  const r = await fetch(
    `${API_URL}/vue_correlations?collectivite=COMMUNE&codeDepartement=${departement}&annee=${annee}&typeImpot=${typeImpot}`
  );
  if (!r.ok) throw new Error("Erreur nuage de points");
  const json = await r.json();
  const data = json["member"] || [];
  cache[key] = data;
  return [...data];
}