import { useState } from "react";
import PieChart from "../components/charts/PieChart";

export default function RepartitionPage() {
  const [annee, setAnnee] = useState(2022);
  const [impot, setImpot] = useState("TFPB");

  return (
    <div style={{
      minHeight: "calc(100vh - 70px)",
      background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      padding: "40px 20px"
    }}>
      <div style={{
        maxWidth: "1400px",
        margin: "0 auto"
      }}>
        {/* Header */}
        <div style={{
          textAlign: "center",
          marginBottom: "40px"
        }}>
          <h1 style={{
            fontSize: "42px",
            fontWeight: "800",
            color: "white",
            marginBottom: "10px",
            textShadow: "0 2px 10px rgba(0,0,0,0.2)"
          }}>
            🗺️ Répartition Régionale
          </h1>
          <p style={{
            fontSize: "18px",
            color: "rgba(255,255,255,0.9)",
            fontWeight: "300"
          }}>
            Distribution des taux d&apos;imposition par région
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
                  outline: "none"
                }}
              >
                <option value="TFPB">TFPB - Taxe Foncière Propriétés Bâties</option>
                <option value="TFPNB">TFPNB - Taxe Foncière Propriétés Non Bâties</option>
                <option value="TH">TH - Taxe d&apos;Habitation</option>
                <option value="CFE">CFE - Cotisation Foncière des Entreprises</option>
              </select>
            </div>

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
                  outline: "none"
                }}
              />
            </div>
          </div>
        </div>

        {/* Graphique */}
        <div style={{
          display: "flex",
          justifyContent: "center"
        }}>
          <PieChart annee={annee} impot={impot} />
        </div>
      </div>
    </div>
  );
}