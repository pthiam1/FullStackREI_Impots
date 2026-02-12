import React, { useEffect, useState } from "react";
import * as d3 from "d3";
import { fetchSerie } from "../api";
import { getRegionName } from "../../utils/regions";

interface TimeSeriesChartProps {
  anneeDebut: number;
  anneeFin: number;
  impot: string;
}

interface SerieData {
  annee: number;
  region: string;
  tauxMoyen: number;
}

export default function TimeSeriesChart({ anneeDebut, anneeFin, impot }: TimeSeriesChartProps) {
  const [data, setData] = useState<SerieData[]>([]);
  const [loading, setLoading] = useState(true);
  const [hoveredRegion, setHoveredRegion] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    fetchSerie(anneeDebut, anneeFin, impot)
      .then((res: any[]) => {
        const parsed = res.map((d: any) => ({
          annee: +d.annee,
          region: getRegionName(d.codeRegion),
          tauxMoyen: +d.tauxMoyen
        }));

        // MODIFICATION : Tri des données par année pour assurer une courbe continue
        parsed.sort((a, b) => a.annee - b.annee);

        setData(parsed);
      })
      .finally(() => setLoading(false));
  }, [anneeDebut, anneeFin, impot]);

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

  const width = 1100;
  const height = 600;
  const margin = { top: 40, right: 280, bottom: 80, left: 80 };

  const x = d3.scaleLinear()
    .domain([anneeDebut, anneeFin])
    .range([margin.left, width - margin.right]);

  const y = d3.scaleLinear()
    .domain([0, d3.max(data, (d: SerieData) => d.tauxMoyen)! * 1.1])
    .nice()
    .range([height - margin.bottom, margin.top]);

  const dataByRegion = d3.group(data, (d: SerieData) => d.region);
  const regions = Array.from(dataByRegion.keys()).sort();

  // Palette de couleurs vibrantes
  const colorPalette = [
    "#667eea", "#f093fb", "#4facfe", "#fa709a", "#43e97b",
    "#feca57", "#ff6b6b", "#5f27cd", "#00d2d3", "#ff9ff3",
    "#54a0ff", "#48dbfb", "#10ac84", "#ee5a6f", "#c44569"
  ];

  const color = d3.scaleOrdinal<string>()
    .domain(regions)
    .range(colorPalette);

  const line = d3.line<SerieData>()
    .x((d: SerieData) => x(d.annee))
    .y((d: SerieData) => y(d.tauxMoyen))
    .curve(d3.curveCardinal.tension(0.5));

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
      <svg width={width} height={height}>
        {/* Dégradé de fond */}
        <defs>
          <linearGradient id="gridGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#f7fafc" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#edf2f7" stopOpacity="0.8" />
          </linearGradient>
          
          {/* Ombre pour les lignes */}
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>

        {/* Zone de fond */}
        <rect
          x={margin.left}
          y={margin.top}
          width={width - margin.left - margin.right}
          height={height - margin.top - margin.bottom}
          fill="url(#gridGradient)"
          rx="12"
        />

        {/* Grille verticale */}
        {x.ticks(anneeFin - anneeDebut + 1).map((tick: number) => (
          <line
            key={`v-${tick}`}
            x1={x(tick)}
            x2={x(tick)}
            y1={margin.top}
            y2={height - margin.bottom}
            stroke="#cbd5e0"
            strokeWidth={1}
            strokeOpacity={0.3}
            strokeDasharray="4,4"
          />
        ))}

        {/* Grille horizontale */}
        {y.ticks(8).map((tick: number) => (
          <g key={tick}>
            <line
              x1={margin.left}
              x2={width - margin.right}
              y1={y(tick)}
              y2={y(tick)}
              stroke="#cbd5e0"
              strokeWidth={1}
              strokeOpacity={0.3}
              strokeDasharray="4,4"
            />
          </g>
        ))}

        {/* Lignes par région */}
        {Array.from(dataByRegion.entries()).map(([region, values]) => {
          const isHovered = hoveredRegion === region;
          const isDimmed = hoveredRegion !== null && !isHovered;
          // TRI PAR ANNÉE 
          const sortedValues = values.sort((a, b) => a.annee - b.annee);

          return (
            <g key={region}>
              {/* Ligne */}
              <path
                d={line(sortedValues) || undefined}
                stroke={color(region)}
                fill="none"
                strokeWidth={isHovered ? 4 : 3}
                opacity={isDimmed ? 0.2 : 1}
                filter={isHovered ? "url(#glow)" : undefined}
                style={{
                  transition: "all 0.3s",
                  cursor: "pointer"
                }}
                onMouseEnter={() => setHoveredRegion(region)}
                onMouseLeave={() => setHoveredRegion(null)}
              />
              
              {/* Points */}
              {sortedValues.map((point: SerieData) => (
                <circle
                  key={`${region}-${point.annee}`}
                  cx={x(point.annee)}
                  cy={y(point.tauxMoyen)}
                  r={isHovered ? 6 : 5}
                  fill="white"
                  stroke={color(region)}
                  strokeWidth={isHovered ? 3 : 2.5}
                  opacity={isDimmed ? 0.2 : 1}
                  style={{
                    transition: "all 0.3s",
                    cursor: "pointer"
                  }}
                  onMouseEnter={() => setHoveredRegion(region)}
                  onMouseLeave={() => setHoveredRegion(null)}
                />
              ))}
            </g>
          );
        })}

        {/* Axe X */}
        <line
          x1={margin.left}
          x2={width - margin.right}
          y1={height - margin.bottom}
          y2={height - margin.bottom}
          stroke="#2d3748"
          strokeWidth={2}
        />
        {x.ticks(anneeFin - anneeDebut + 1).map((tick: number) => (
          <g key={tick} transform={`translate(${x(tick)},0)`}>
            <line
              y1={height - margin.bottom}
              y2={height - margin.bottom + 8}
              stroke="#2d3748"
              strokeWidth={2}
            />
            <text
              y={height - margin.bottom + 26}
              textAnchor="middle"
              fontSize={15}
              fill="#2d3748"
              fontWeight="600"
            >
              {tick}
            </text>
          </g>
        ))}

        {/* Axe Y */}
        <line
          x1={margin.left}
          x2={margin.left}
          y1={margin.top}
          y2={height - margin.bottom}
          stroke="#2d3748"
          strokeWidth={2}
        />
        {y.ticks(8).map((tick: number) => (
          <g key={tick}>
            <line
              x1={margin.left - 8}
              x2={margin.left}
              y1={y(tick)}
              y2={y(tick)}
              stroke="#2d3748"
              strokeWidth={2}
            />
            <text
              x={margin.left - 15}
              y={y(tick) + 5}
              textAnchor="end"
              fontSize={13}
              fill="#4a5568"
              fontWeight="500"
            >
              {tick.toFixed(1)}
            </text>
          </g>
        ))}

        {/* Label axe Y */}
        <text
          transform={`translate(${30}, ${height / 2}) rotate(-90)`}
          textAnchor="middle"
          fontSize={16}
          fill="#2d3748"
          fontWeight="700"
        >
          Taux moyen (%)
        </text>
      </svg>

      {/* Légende*/}
      <div style={{
        position: "absolute",
        right: "40px",
        top: "40px",
        width: "230px",
        maxHeight: "520px",
        backgroundColor: "rgba(255,255,255,0.9)",
        backdropFilter: "blur(10px)",
        borderRadius: "16px",
        padding: "20px",
        boxShadow: "0 8px 32px rgba(0,0,0,0.1)",
        border: "1px solid rgba(255,255,255,0.8)",
        overflowY: "auto",
        overflowX: "hidden"
      }}>
        <style>{`
          .legend-container::-webkit-scrollbar {
            width: 6px;
          }
          .legend-container::-webkit-scrollbar-track {
            background: rgba(226, 232, 240, 0.3);
            border-radius: 10px;
          }
          .legend-container::-webkit-scrollbar-thumb {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            border-radius: 10px;
          }
          .legend-container::-webkit-scrollbar-thumb:hover {
            background: linear-gradient(135deg, #764ba2 0%, #667eea 100%);
          }
        `}</style>
        
        <div className="legend-container">
          {regions.map((region: string, i: number) => {
            const isHovered = hoveredRegion === region;
            const isDimmed = hoveredRegion !== null && !isHovered;

            return (
              <div
                key={region}
                style={{
                  display: "flex",
                  alignItems: "center",
                  padding: "10px 8px",
                  marginBottom: "4px",
                  borderRadius: "8px",
                  cursor: "pointer",
                  opacity: isDimmed ? 0.3 : 1,
                  backgroundColor: isHovered ? `${color(region)}15` : "transparent",
                  transition: "all 0.3s",
                  transform: isHovered ? "translateX(4px)" : "translateX(0)"
                }}
                onMouseEnter={() => setHoveredRegion(region)}
                onMouseLeave={() => setHoveredRegion(null)}
              >
                {/* Ligne et point */}
                <svg width="32" height="20" style={{ marginRight: "12px", flexShrink: 0 }}>
                  <line
                    x1={0}
                    x2={28}
                    y1={10}
                    y2={10}
                    stroke={color(region)}
                    strokeWidth={isHovered ? 4 : 3}
                  />
                  <circle
                    cx={14}
                    cy={10}
                    r={isHovered ? 6 : 5}
                    fill="white"
                    stroke={color(region)}
                    strokeWidth={isHovered ? 3 : 2.5}
                  />
                </svg>
                
                {/* Nom de la région */}
                <span style={{
                  fontSize: "13px",
                  color: "#2d3748",
                  fontWeight: isHovered ? "600" : "500",
                  lineHeight: "1.2"
                }}>
                  {region}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}