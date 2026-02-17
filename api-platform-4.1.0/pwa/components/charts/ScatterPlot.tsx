import React, { useEffect, useState, useRef } from "react";
import * as d3 from "d3";
import { fetchCorrelation } from "../api";

interface ScatterPlotProps {
  annee: number;
  departement: string;
  impot: string;
}

interface CorrelationData {
  taux: number;
  produit: number;
  commune: string;
}

export default function ScatterPlot({ annee, departement, impot }: ScatterPlotProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [data, setData] = useState<CorrelationData[]>([]);
  const [loading, setLoading] = useState(true);
  const [hoveredPoint, setHoveredPoint] = useState<CorrelationData | null>(null);
  const [mousePos, setMousePos] = useState<{ x: number; y: number } | null>(null);

  const drawCanvas = React.useCallback((dataPoints: CorrelationData[]) => {
    if (!canvasRef.current || dataPoints.length === 0) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const width = 900;
    const height = 600;

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.scale(dpr, dpr);

    // NETTOYER LE CANVAS
    ctx.clearRect(0, 0, width, height);

    const margin = { top: 40, right: 40, bottom: 80, left: 100 };

    // Filtrer outliers PLUS AGRESSIVEMENT (90e percentile au lieu de 95e)
    const produits = dataPoints.map(d => d.produit).sort((a, b) => a - b);
    const p90 = d3.quantile(produits, 0.90) || d3.max(produits) || 1;
    const filteredData = dataPoints.filter(d => d.produit <= p90 * 1.2);

    console.log(`Affichage de ${filteredData.length} communes sur ${dataPoints.length}`);

    // Échelles
    const xScale = d3.scaleLinear()
      .domain([0, d3.max(filteredData, d => d.taux) || 50])
      .range([margin.left, width - margin.right])
      .nice();

    const yScale = d3.scaleLinear()
      .domain([0, d3.max(filteredData, d => d.produit) || 1])
      .range([height - margin.bottom, margin.top])
      .nice();

    // Fond dégradé
    const bgGradient = ctx.createLinearGradient(0, 0, 0, height);
    bgGradient.addColorStop(0, "#fafbff");
    bgGradient.addColorStop(1, "#f0f4ff");
    ctx.fillStyle = bgGradient;
    ctx.fillRect(0, 0, width, height);

    // Zone graphique avec fond blanc
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(margin.left, margin.top, width - margin.left - margin.right, height - margin.top - margin.bottom);

    // Grille PLUS VISIBLE
    ctx.strokeStyle = "#d1d5db";
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 5]);

    // Grille verticale
    xScale.ticks(10).forEach(tick => {
      ctx.beginPath();
      ctx.moveTo(xScale(tick), margin.top);
      ctx.lineTo(xScale(tick), height - margin.bottom);
      ctx.stroke();
    });

    // Grille horizontale
    yScale.ticks(10).forEach(tick => {
      ctx.beginPath();
      ctx.moveTo(margin.left, yScale(tick));
      ctx.lineTo(width - margin.right, yScale(tick));
      ctx.stroke();
    });

    ctx.setLineDash([]);

    // Axes PLUS ÉPAIS
    ctx.strokeStyle = "#1f2937";
    ctx.lineWidth = 3;

    // Axe X
    ctx.beginPath();
    ctx.moveTo(margin.left, height - margin.bottom);
    ctx.lineTo(width - margin.right, height - margin.bottom);
    ctx.stroke();

    // Axe Y
    ctx.beginPath();
    ctx.moveTo(margin.left, margin.top);
    ctx.lineTo(margin.left, height - margin.bottom);
    ctx.stroke();

    // Labels et ticks axe X
    ctx.fillStyle = "#1f2937";
    ctx.font = "600 14px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.lineWidth = 2;

    xScale.ticks(10).forEach(tick => {
      ctx.fillText(tick.toFixed(1), xScale(tick), height - margin.bottom + 30);

      ctx.beginPath();
      ctx.moveTo(xScale(tick), height - margin.bottom);
      ctx.lineTo(xScale(tick), height - margin.bottom + 10);
      ctx.stroke();
    });

    // Labels et ticks axe Y
    ctx.textAlign = "right";
    ctx.fillStyle = "#374151";

    yScale.ticks(10).forEach(tick => {
      ctx.fillText(tick.toLocaleString(), margin.left - 15, yScale(tick) + 5);

      ctx.beginPath();
      ctx.moveTo(margin.left - 10, yScale(tick));
      ctx.lineTo(margin.left, yScale(tick));
      ctx.stroke();
    });

    // Titre axe X
    ctx.fillStyle = "#111827";
    ctx.font = "700 17px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Taux d'imposition (%)", width / 2, height - 15);

    // Titre axe Y
    ctx.save();
    ctx.translate(25, height / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.textAlign = "center";
    ctx.fillText("Volume collecté (€)", 0, 0);
    ctx.restore();

    // Points BEAUCOUP PLUS GROS ET VISIBLES
    filteredData.forEach(point => {
      const x = xScale(point.taux);
      const y = yScale(point.produit);
      const isHovered = hoveredPoint?.commune === point.commune;
      const radius = isHovered ? 12 : 7;

      // Ombre PLUS FORTE pour tous les points
      if (isHovered) {
        ctx.shadowColor = "rgba(102, 126, 234, 0.8)";
        ctx.shadowBlur = 20;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 0;
      } else {
        ctx.shadowColor = "rgba(102, 126, 234, 0.3)";
        ctx.shadowBlur = 8;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 2;
      }

      // Cercle de fond blanc pour contraste
      ctx.fillStyle = "#ffffff";
      ctx.globalAlpha = 0.8;
      ctx.beginPath();
      ctx.arc(x, y, radius + 2, 0, Math.PI * 2);
      ctx.fill();

      // Dégradé radial PLUS SATURÉ
      const gradient = ctx.createRadialGradient(x - radius / 3, y - radius / 3, 0, x, y, radius);
      gradient.addColorStop(0, "#8b5cf6");
      gradient.addColorStop(0.5, "#667eea");
      gradient.addColorStop(1, "#5a67d8");

      // Point principal
      ctx.fillStyle = gradient;
      ctx.globalAlpha = isHovered ? 1 : 0.85;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();

      // Bordure blanche PLUS ÉPAISSE
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = isHovered ? 4 : 2.5;
      ctx.globalAlpha = 1;
      ctx.stroke();

      // Bordure colorée externe pour plus de contraste
      ctx.strokeStyle = "#4c51bf";
      ctx.lineWidth = isHovered ? 2 : 1;
      ctx.beginPath();
      ctx.arc(x, y, radius + (isHovered ? 2 : 1.5), 0, Math.PI * 2);
      ctx.stroke();

      // Reset shadow
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
    });
  }, [hoveredPoint]);

  useEffect(() => {
    setLoading(true);

    fetchCorrelation(departement, annee, impot)
      .then((res: any[]) => {
        const parsed = res.map((d: any) => ({
          taux: +d.tauxNet,
          produit: +d.produitNet,
          commune: d.libelleCommune || d.codeCommune || "Inconnu"
        })).filter((d: CorrelationData) => !isNaN(d.taux) && !isNaN(d.produit));

        setData(parsed);

        // setTimeout(() => drawCanvas(parsed), 0);
      })
      .catch(err => {
        console.error("Erreur lors du chargement:", err);
        setData([]);
      })
      .finally(() => setLoading(false));
  }, [annee, departement, impot]);

  // Redessiner quand hoveredPoint change
  useEffect(() => {
    if (data.length > 0) {
      drawCanvas(data);
    }
  }, [data, drawCanvas]);

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current || data.length === 0) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const margin = { top: 40, right: 40, bottom: 80, left: 100 };
    const width = 900;
    const height = 600;

    const produits = data.map(d => d.produit).sort((a, b) => a - b);
    const p90 = d3.quantile(produits, 0.90) || d3.max(produits) || 1;
    const filteredData = data.filter(d => d.produit <= p90 * 1.2);
    // chaque point est dessiné à partir de xScale(d.taux) et yScale(d.produit), on doit donc utiliser les mêmes échelles pour trouver le point le plus proche
    const xScale = d3.scaleLinear()
      .domain([0, d3.max(filteredData, d => d.taux) || 50])
      .range([margin.left, width - margin.right])
      .nice();

    const yScale = d3.scaleLinear()
      .domain([0, d3.max(filteredData, d => d.produit) || 1])
      .range([height - margin.bottom, margin.top])
      .nice();

    let closestPoint: CorrelationData | null = null;
    let minDist = Infinity;

    // Trouver le point le plus proche de la souris 
    filteredData.forEach(point => {
      const px = xScale(point.taux);
      const py = yScale(point.produit);
      const dist = Math.sqrt((x - px) ** 2 + (y - py) ** 2);

      if (dist < 15 && dist < minDist) {
        minDist = dist;
        closestPoint = point;
      }
    });

    setHoveredPoint(closestPoint);
    setMousePos(closestPoint ? { x: e.clientX, y: e.clientY } : null);
  };

  const handleMouseLeave = () => {
    setHoveredPoint(null);
    setMousePos(null);
  };

  if (loading) {
    return (
      <div style={{
        backgroundColor: "rgba(255,255,255,0.95)",
        backdropFilter: "blur(10px)",
        padding: "80px",
        borderRadius: "24px",
        boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
        textAlign: "center"
      }}>
        <div style={{
          width: "60px",
          height: "60px",
          border: "4px solid #e2e8f0",
          borderTopColor: "#667eea",
          borderRadius: "50%",
          animation: "spin 1s linear infinite",
          margin: "0 auto 20px"
        }} />
        <p style={{ fontSize: "18px", color: "#4a5568", fontWeight: "500" }}>
          Chargement des données...
        </p>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div style={{
        backgroundColor: "rgba(255,255,255,0.95)",
        backdropFilter: "blur(10px)",
        padding: "60px",
        borderRadius: "24px",
        boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
        textAlign: "center"
      }}>
        <p style={{ fontSize: "18px", color: "#4a5568" }}>Aucune donnée disponible</p>
      </div>
    );
  }

  const avgTaux = d3.mean(data, d => d.taux) || 0;
  const avgProduit = d3.mean(data, d => d.produit) || 0;

  return (
    <div style={{
      backgroundColor: "rgba(255,255,255,0.95)",
      backdropFilter: "blur(10px)",
      padding: "40px",
      borderRadius: "24px",
      boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
      border: "1px solid rgba(255,255,255,0.5)",
      position: "relative"
    }}>
      <canvas
        ref={canvasRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{ cursor: hoveredPoint ? "pointer" : "crosshair" }}
      />

      {/* Tooltip AMÉLIORÉ */}
      {hoveredPoint && mousePos && (
        <div style={{
          position: "fixed",
          left: mousePos.x + 15,
          top: mousePos.y - 70,
          backgroundColor: "rgba(17, 24, 39, 0.95)",
          color: "white",
          padding: "14px 18px",
          borderRadius: "14px",
          boxShadow: "0 10px 40px rgba(0,0,0,0.3)",
          border: "2px solid rgba(139, 92, 246, 0.5)",
          pointerEvents: "none",
          zIndex: 1000,
          minWidth: "200px"
        }}>
          <div style={{ fontWeight: "700", fontSize: "15px", marginBottom: "8px", color: "#a78bfa" }}>
            {hoveredPoint.commune}
          </div>
          <div style={{ fontSize: "14px", lineHeight: "1.8" }}>
            <div>Taux : <strong style={{ color: "#c4b5fd" }}>{hoveredPoint.taux.toFixed(2)}%</strong></div>
            <div>Produit : <strong style={{ color: "#c4b5fd" }}>{hoveredPoint.produit.toLocaleString('fr-FR')} €</strong></div>
          </div>
        </div>
      )}

      {/* Statistiques */}
      <div style={{
        position: "absolute",
        top: "40px",
        right: "40px",
        backgroundColor: "rgba(255,255,255,0.95)",
        backdropFilter: "blur(10px)",
        borderRadius: "16px",
        padding: "22px",
        boxShadow: "0 10px 40px rgba(0,0,0,0.15)",
        border: "2px solid rgba(139, 92, 246, 0.2)",
        minWidth: "220px"
      }}>
        <div style={{
          fontSize: "13px",
          fontWeight: "700",
          color: "#6b7280",
          marginBottom: "14px",
          textTransform: "uppercase",
          letterSpacing: "1px"
        }}>
          Statistiques
        </div>
        <div style={{ fontSize: "14px", color: "#1f2937", lineHeight: "2" }}>
          <div><strong>Communes :</strong> <span style={{ color: "#8b5cf6", fontWeight: "700" }}>{data.length}</span></div>
          <div><strong>Taux moyen :</strong> <span style={{ color: "#8b5cf6", fontWeight: "700" }}>{avgTaux.toFixed(2)}%</span></div>
          <div><strong>Produit moyen :</strong> <span style={{ color: "#8b5cf6", fontWeight: "700" }}>{avgProduit.toLocaleString('fr-FR', { maximumFractionDigits: 0 })} €</span></div>
        </div>
      </div>
    </div>
  );
}