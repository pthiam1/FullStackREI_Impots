import { useState } from "react";
import ScatterPlot from "../components/charts/ScatterPlot";
import { DEPARTEMENTS_CODES, DEPARTEMENTS_MAP, getDepartementName } from "../utils/departements";

export default function CorrelationPage() {
  const [annee, setAnnee] = useState<number>(2017);
  const [departement, setDepartement] = useState<string>("76");
  const [impot, setImpot] = useState("TFPB");

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      padding: "40px 20px"
    }}>
      <div style={{
        maxWidth: "1200px",
        margin: "0 auto"
      }}>
        {/* Header */}
        <div style={{
          textAlign: "center",
          marginBottom: "20px"
        }}>
          <h1 style={{
            fontSize: "42px",
            fontWeight: "800",
            color: "white",
            marginBottom: "10px",
            textShadow: "0 2px 10px rgba(0,0,0,0.2)"
          }}>
            Analyse de Corrélation
          </h1>
          <p style={{
            fontSize: "18px",
            color: "rgba(255,255,255,0.9)",
            fontWeight: "300"
          }}>
            Taux d&apos;imposition vs Volume collecté
          </p>
        </div>

        {/* Contrôles */}
        <div style={{
          backgroundColor: "rgba(255,255,255,0.95)",
          backdropFilter: "blur(10px)",
          padding: "30px",
          borderRadius: "20px",
          boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
          marginBottom: "30px"
        }}>
          <div style={{
            display: "flex",
            gap: "30px",
            alignItems: "center",
            justifyContent: "center",
            flexWrap: "wrap"
          }}>
            {/* Type d'impôt */}
            <div style={{
              display: "flex",
              flexDirection: "column",
              gap: "8px"
            }}>
              <label htmlFor="impot-select" style={{
                fontSize: "13px",
                fontWeight: "600",
                color: "#4a5568",
                textTransform: "uppercase",
                letterSpacing: "0.5px"
              }}>
                Type d&apos;impôt
              </label>
              <select
                id="impot-select"
                value={impot}
                onChange={e => setImpot(e.target.value)}
                style={{
                  padding: "12px 40px 12px 16px",
                  border: "2px solid #e2e8f0",
                  borderRadius: "12px",
                  fontSize: "15px",
                  fontWeight: "500",
                  backgroundColor: "white",
                  cursor: "pointer",
                  transition: "all 0.3s",
                  outline: "none",
                  appearance: "none",
                  backgroundImage: "url('data:image/svg+xml;charset=UTF-8,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27currentColor%27 stroke-width=%272%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27%3e%3cpolyline points=%276 9 12 15 18 9%27%3e%3c/polyline%3e%3c/svg%3e')",
                  backgroundRepeat: "no-repeat",
                  backgroundPosition: "right 12px center",
                  backgroundSize: "20px"
                }}
                onMouseOver={e => e.currentTarget.style.borderColor = "#667eea"}
                onMouseOut={e => e.currentTarget.style.borderColor = "#e2e8f0"}
              >
                <option value="TFPB">TFPB - Taxe Foncière Propriétés Bâties</option>
                <option value="TFPNB">TFPNB - Taxe Foncière Propriétés Non Bâties</option>
                <option value="TH">TH - Taxe d&apos;Habitation</option>
                <option value="CFE">CFE - Cotisation Foncière des Entreprises</option>
              </select>
            </div>

            {/* Séparateur visuel */}
            <div style={{
              width: "2px",
              height: "60px",
              background: "linear-gradient(to bottom, transparent, #e2e8f0, transparent)"
            }} />

            {/* Année */}
            <div style={{
              display: "flex",
              flexDirection: "column",
              gap: "8px"
            }}>
              <label htmlFor="annee-input" style={{
                fontSize: "13px",
                fontWeight: "600",
                color: "#4a5568",
                textTransform: "uppercase",
                letterSpacing: "0.5px"
              }}>
                Année
              </label>
              <input
                id="annee-input"
                type="number"
                value={annee}
                onChange={e => setAnnee(Number(e.target.value))}
                style={{
                  padding: "12px 16px",
                  border: "2px solid #e2e8f0",
                  borderRadius: "12px",
                  fontSize: "15px",
                  fontWeight: "500",
                  width: "120px",
                  backgroundColor: "white",
                  transition: "all 0.3s",
                  outline: "none"
                }}
                onFocus={e => e.target.style.borderColor = "#667eea"}
                onBlur={e => e.target.style.borderColor = "#e2e8f0"}
              />
            </div>

            {/* Séparateur visuel */}
            <div style={{
              width: "2px",
              height: "60px",
              background: "linear-gradient(to bottom, transparent, #e2e8f0, transparent)"
            }} />

            {/* Département - LISTE DÉROULANTE */}
            <div style={{
              display: "flex",
              flexDirection: "column",
              gap: "8px"
            }}>
              <label htmlFor="departement-select" style={{
                fontSize: "13px",
                fontWeight: "600",
                color: "#4a5568",
                textTransform: "uppercase",
                letterSpacing: "0.5px"
              }}>
                Département
              </label>
              <select
                id="departement-select"
                value={departement}
                onChange={e => setDepartement(e.target.value)}
                style={{
                  padding: "12px 40px 12px 16px",
                  border: "2px solid #e2e8f0",
                  borderRadius: "12px",
                  fontSize: "15px",
                  fontWeight: "500",
                  backgroundColor: "white",
                  cursor: "pointer",
                  transition: "all 0.3s",
                  outline: "none",
                  appearance: "none",
                  backgroundImage: "url('data:image/svg+xml;charset=UTF-8,%3csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27currentColor%27 stroke-width=%272%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27%3e%3cpolyline points=%276 9 12 15 18 9%27%3e%3c/polyline%3e%3c/svg%3e')",
                  backgroundRepeat: "no-repeat",
                  backgroundPosition: "right 12px center",
                  backgroundSize: "20px",
                  minWidth: "280px"
                }}
                onMouseOver={e => e.currentTarget.style.borderColor = "#667eea"}
                onMouseOut={e => e.currentTarget.style.borderColor = "#e2e8f0"}
              >
                {DEPARTEMENTS_CODES.map((code) => (
                  <option key={code} value={code}>
                    {code} - {getDepartementName(code)}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Graphique */}
        <div style={{
          display: "flex",
          justifyContent: "center"
        }}>
          <ScatterPlot annee={annee} departement={departement} impot={impot} />
        </div>
      </div>
    </div>
  );
}
