import Link from "next/link";
import { useState } from "react";

export default function Home() {
  const [hoveredCard, setHoveredCard] = useState<number | null>(null);

  const menuItems = [
    {
      id: 1,
      title: "Évolution des taux",
      description: "Analysez l’évolution des taux d’imposition par région au fil des années.",
      icon: "📈",
      href: "/serie",
      color: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    },
    {
      id: 2,
      title: "Relation impôts / volume",
      description: "Comparez taux d’imposition et volume collecté pour chaque commune.",
      icon: "📊",
      href: "/correlation",
      color: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
    },
    {
      id: 3,
      title: "Répartition Régionale",
      description: "Voyez comment les volumes collectés se répartissent entre les régions.",
      icon: "🗺️",
      href: "/repartition",
      color: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
    }
  ];

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      position: "relative",
      overflow: "hidden"
    }}>
      <div style={{
        position: "absolute",
        top: "-10%",
        right: "-5%",
        width: "500px",
        height: "500px",
        borderRadius: "50%",
        background: "rgba(255,255,255,0.1)",
        filter: "blur(60px)"
      }} />
      <div style={{
        position: "absolute",
        bottom: "-10%",
        left: "-5%",
        width: "400px",
        height: "400px",
        borderRadius: "50%",
        background: "rgba(255,255,255,0.1)",
        filter: "blur(60px)"
      }} />

      <div style={{
        position: "relative",
        zIndex: 1,
        maxWidth: "1400px",
        margin: "0 auto",
        padding: "60px 20px"
      }}>
        {/* En-tête */}
        <header style={{
          textAlign: "center",
          marginBottom: "80px",
          animation: "fadeInDown 0.8s ease-out"
        }}>
          <div style={{
            display: "inline-block",
            padding: "12px 30px",
            backgroundColor: "rgba(255,255,255,0.2)",
            backdropFilter: "blur(10px)",
            borderRadius: "50px",
            marginBottom: "20px",
            border: "1px solid rgba(255,255,255,0.3)"
          }}>
            <span style={{
              fontSize: "14px",
              color: "white",
              fontWeight: "600",
              letterSpacing: "1px",
              textTransform: "uppercase"
            }}>
              Plateforme d&apos;analyse fiscale
            </span>
          </div>

          <h1 style={{
            fontSize: "64px",
            fontWeight: "900",
            color: "white",
            marginBottom: "20px",
            textShadow: "0 4px 20px rgba(0,0,0,0.2)",
            lineHeight: "1.2"
          }}>
            Impôts Locaux
          </h1>
        </header>

        {/* Grille de cartes */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(350px, 1fr))",
          gap: "30px",
          marginBottom: "60px"
        }}>
          {menuItems.map((item) => {
            const isHovered = hoveredCard === item.id;

            return (
              <Link
                key={item.id}
                href={item.href}
                style={{ textDecoration: "none" }}
              >
                <div
                  style={{
                    backgroundColor: "rgba(255,255,255,0.95)",
                    backdropFilter: "blur(20px)",
                    borderRadius: "24px",
                    padding: "40px",
                    cursor: "pointer",
                    transition: "all 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
                    transform: isHovered ? "translateY(-12px) scale(1.02)" : "translateY(0) scale(1)",
                    boxShadow: isHovered
                      ? "0 30px 60px rgba(0,0,0,0.3)"
                      : "0 10px 30px rgba(0,0,0,0.15)",
                    border: "1px solid rgba(255,255,255,0.5)",
                    position: "relative",
                    overflow: "hidden"
                  }}
                  onMouseEnter={() => setHoveredCard(item.id)}
                  onMouseLeave={() => setHoveredCard(null)}
                >
                  {/* Barre de couleur en haut */}
                  <div style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    background: item.color,
                    transition: "height 0.3s",
                    height: isHovered ? "8px" : "6px"
                  }} />

                  {/* Icône */}
                  <div style={{
                    fontSize: "64px",
                    marginBottom: "20px",
                    transition: "transform 0.3s",
                    transform: isHovered ? "scale(1.1) rotate(5deg)" : "scale(1) rotate(0deg)"
                  }}>
                    {item.icon}
                  </div>

                  {/* Titre */}
                  <h2 style={{
                    fontSize: "28px",
                    fontWeight: "700",
                    color: "#1a202c",
                    marginBottom: "12px"
                  }}>
                    {item.title}
                  </h2>

                  {/* Description */}
                  <p style={{
                    fontSize: "16px",
                    color: "#4a5568",
                    lineHeight: "1.6",
                    marginBottom: "20px"
                  }}>
                    {item.description}
                  </p>

                  {/* Flèche */}
                  <div style={{
                    position: "absolute",
                    bottom: "30px",
                    right: "30px",
                    fontSize: "24px",
                    transition: "transform 0.3s",
                    transform: isHovered ? "translateX(8px)" : "translateX(0)"
                  }}>
                    →
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Footer */}
        <footer style={{
          textAlign: "center",
          marginTop: "80px",
          paddingTop: "40px",
          borderTop: "1px solid rgba(255,255,255,0.2)"
        }}>
          <p style={{
            fontSize: "14px",
            color: "rgba(255,255,255,0.7)"
          }}>
            Données fiscales françaises
          </p>
        </footer>
      </div>

      {/* Animations CSS */}
      <style jsx>{`
        @keyframes fadeInDown {
          from {
            opacity: 0;
            transform: translateY(-30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}