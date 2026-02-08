import React, { useEffect, useState } from "react";
import * as d3 from "d3";
import { fetchRepartition } from "../api";

interface PieChartProps {
  annee: number;
  impot: string;
}

interface RepartitionData {
  codeRegion: string;
  libelleRegion: string;
  totalProduit: number;
  pourcentage?: number;
}

export default function PieChart({ annee, impot }: PieChartProps) {
  const [data, setData] = useState<RepartitionData[]>([]);
  const [loading, setLoading] = useState(true);
  const [hoveredRegion, setHoveredRegion] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    fetchRepartition(annee, impot)
      .then((res: any[]) => {
        const total = res.reduce((sum: number, d: any) => sum + (+d.totalProduit || 0), 0);
        const parsed = res.map((d: any) => ({
          codeRegion: d.codeRegion,
          libelleRegion: d.libelleRegion,
          totalProduit: +d.totalProduit || 0,
          pourcentage: total > 0 ? ((+d.totalProduit || 0) / total) * 100 : 0
        }));
        setData(parsed.filter((d: RepartitionData) => d.totalProduit > 0));
      })
      .finally(() => setLoading(false));
  }, [annee, impot]);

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
        <p style={{ fontSize: "18px", color: "#4a5568" }}>📭 Aucune donnée disponible</p>
      </div>
    );
  }

  const width = 1200;
  const height = 800;
  const centerX = width / 2;
  const centerY = height / 2;
  const radius = 220;

  // Palette de couleurs
  const colorPalette = [
    "#667eea", "#f093fb", "#4facfe", "#fa709a", "#43e97b",
    "#feca57", "#ff6b6b", "#5f27cd", "#00d2d3", "#ff9ff3",
    "#54a0ff", "#48dbfb", "#10ac84", "#ee5a6f", "#c44569"
  ];

  const color = d3.scaleOrdinal<string>()
    .domain(data.map((d: RepartitionData) => d.libelleRegion))
    .range(colorPalette);

  const pie = d3.pie<RepartitionData>()
    .value((d: RepartitionData) => d.totalProduit)
    .sort(null);

  const arc = d3.arc<d3.PieArcDatum<RepartitionData>>()
    .innerRadius(radius * 0.6)
    .outerRadius(radius);

  const arcHover = d3.arc<d3.PieArcDatum<RepartitionData>>()
    .innerRadius(radius * 0.6)
    .outerRadius(radius * 1.08);

  const pieData = pie(data);
  const totalProduit = data.reduce((sum, d) => sum + d.totalProduit, 0);

  // Formater les grands nombres
  const formatNumber = (num: number) => {
    if (num >= 1000000000) return (num / 1000000000).toFixed(1) + "Md€";
    if (num >= 1000000) return (num / 1000000).toFixed(1) + "M€";
    if (num >= 1000) return (num / 1000).toFixed(1) + "K€";
    return num + "€";
  };

  // Calculer les positions des labels avec anti-chevauchement
  const labelPositions = pieData.map((d, i) => {
    const midAngle = (d.startAngle + d.endAngle) / 2;
    const labelRadius = radius * 1.6;
    
    const x = Math.cos(midAngle - Math.PI / 2) * labelRadius;
    const y = Math.sin(midAngle - Math.PI / 2) * labelRadius;
    
    return {
      data: d,
      x,
      y,
      angle: midAngle,
      textAnchor: x > 0 ? "start" : "end"
    };
  });

  // Ajustement simple pour éviter les chevauchements verticaux
  const minSpacing = 35;
  for (let i = 0; i < labelPositions.length; i++) {
    for (let j = i + 1; j < labelPositions.length; j++) {
      const pos1 = labelPositions[i];
      const pos2 = labelPositions[j];
      
      if (Math.sign(pos1.x) === Math.sign(pos2.x)) {
        const distance = Math.abs(pos1.y - pos2.y);
        if (distance < minSpacing) {
          // Écarter les labels
          if (pos1.y < pos2.y) {
            pos2.y += (minSpacing - distance) / 2;
            pos1.y -= (minSpacing - distance) / 2;
          } else {
            pos1.y += (minSpacing - distance) / 2;
            pos2.y -= (minSpacing - distance) / 2;
          }
        }
      }
    }
  }

  return (
    <div style={{
      backgroundColor: "rgba(255,255,255,0.95)",
      backdropFilter: "blur(10px)",
      padding: "50px",
      borderRadius: "24px",
      boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
      border: "1px solid rgba(255,255,255,0.5)"
    }}>
      <svg width={width} height={height}>
        <defs>
          <filter id="shadow">
            <feDropShadow dx="0" dy="4" stdDeviation="6" floodOpacity="0.3"/>
          </filter>
        </defs>

        <g transform={`translate(${centerX}, ${centerY})`}>
          {/* Segments du camembert */}
          {pieData.map((d, i) => {
            const isHovered = hoveredRegion === d.data.libelleRegion;
            const currentArc = isHovered ? arcHover : arc;

            return (
              <g key={i}>
                <path
                  d={currentArc(d) || undefined}
                  fill={color(d.data.libelleRegion)}
                  stroke="white"
                  strokeWidth={3}
                  style={{
                    cursor: "pointer",
                    transition: "all 0.3s",
                    filter: isHovered ? "url(#shadow)" : "none"
                  }}
                  onMouseEnter={() => setHoveredRegion(d.data.libelleRegion)}
                  onMouseLeave={() => setHoveredRegion(null)}
                />
              </g>
            );
          })}

          {/* Labels et lignes autour du donut */}
          {labelPositions.map((pos, i) => {
            const isHovered = hoveredRegion === pos.data.data.libelleRegion;
            const [arcX, arcY] = arc.centroid(pos.data);
            
            return (
              <g key={`label-${i}`}>
                {/* Ligne de connexion */}
                <polyline
                  points={`${arcX},${arcY} ${pos.x},${pos.y}`}
                  stroke={isHovered ? color(pos.data.data.libelleRegion) : "#cbd5e0"}
                  strokeWidth={isHovered ? 2.5 : 1.5}
                  fill="none"
                  style={{
                    transition: "all 0.3s",
                    pointerEvents: "none"
                  }}
                />
                
                {/* Cercle au bout de la ligne */}
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r={isHovered ? 5 : 4}
                  fill={color(pos.data.data.libelleRegion)}
                  style={{
                    transition: "all 0.3s",
                    cursor: "pointer"
                  }}
                  onMouseEnter={() => setHoveredRegion(pos.data.data.libelleRegion)}
                  onMouseLeave={() => setHoveredRegion(null)}
                />
                
                {/* Nom de la région */}
                <text
                  x={pos.x + (pos.textAnchor === "start" ? 10 : -10)}
                  y={pos.y - 5}
                  textAnchor={pos.textAnchor as "start" | "end"}
                  fill="#2d3748"
                  fontSize={isHovered ? "14px" : "12px"}
                  fontWeight={isHovered ? "700" : "600"}
                  style={{
                    transition: "all 0.3s",
                    cursor: "pointer",
                    textTransform: "uppercase",
                    letterSpacing: "0.3px"
                  }}
                  onMouseEnter={() => setHoveredRegion(pos.data.data.libelleRegion)}
                  onMouseLeave={() => setHoveredRegion(null)}
                >
                  {pos.data.data.libelleRegion}
                </text>
                
                {/* Pourcentage */}
                <text
                  x={pos.x + (pos.textAnchor === "start" ? 10 : -10)}
                  y={pos.y + 10}
                  textAnchor={pos.textAnchor as "start" | "end"}
                  fill={color(pos.data.data.libelleRegion)}
                  fontSize={isHovered ? "13px" : "11px"}
                  fontWeight="700"
                  style={{
                    transition: "all 0.3s",
                    cursor: "pointer"
                  }}
                  onMouseEnter={() => setHoveredRegion(pos.data.data.libelleRegion)}
                  onMouseLeave={() => setHoveredRegion(null)}
                >
                  {pos.data.data.pourcentage?.toFixed(1)}%
                </text>
              </g>
            );
          })}

          {/* Texte central */}
          <text
            textAnchor="middle"
            fontSize="18px"
            fill="#4a5568"
            fontWeight="600"
            y="-15"
          >
            Total Produit
          </text>
          <text
            textAnchor="middle"
            fontSize="32px"
            fill="#2d3748"
            fontWeight="800"
            y="20"
          >
            {formatNumber(totalProduit)}
          </text>
        </g>
      </svg>
    </div>
  );
}