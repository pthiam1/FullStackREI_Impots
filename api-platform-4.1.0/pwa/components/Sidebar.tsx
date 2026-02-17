import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";

export default function Sidebar() {
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();

  const menuItems = [
    { label: "Accueil", href: "/", icon: "🏠" },
    { label: "Évolution des taux", href: "/serie", icon: "📈" },
    { label: "Corrélation", href: "/correlation", icon: "📊" },
    { label: "Répartition", href: "/repartition", icon: "🗺️" },
  ];

  const isActive = (path: string) => router.pathname === path;

  return (
    <>
      {/* Bouton burger fixé en haut à gauche */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          position: "fixed",
          top: "25px",
          left: "25px",
          zIndex: 2000,
          width: "50px",
          height: "50px",
          borderRadius: "12px",
          background: isOpen
            ? "rgba(255, 255, 255, 0.95)"
            : "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          backdropFilter: "blur(10px)",
          border: "none",
          cursor: "pointer",
          boxShadow: isOpen
            ? "0 4px 20px rgba(0,0,0,0.15)"
            : "0 8px 25px rgba(102, 126, 234, 0.4)",
          transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          gap: "5px",
          padding: "0"
        }}
        aria-label="Menu"
      >
        <div style={{
          width: "24px",
          height: "3px",
          background: isOpen ? "#667eea" : "#ffffff",
          borderRadius: "3px",
          transition: "all 0.3s",
          transform: isOpen ? "rotate(45deg) translateY(8px)" : "rotate(0)"
        }} />
        <div style={{
          width: "24px",
          height: "3px",
          background: isOpen ? "#667eea" : "#ffffff",
          borderRadius: "3px",
          opacity: isOpen ? 0 : 1,
          transition: "all 0.3s"
        }} />
        <div style={{
          width: "24px",
          height: "3px",
          background: isOpen ? "#667eea" : "#ffffff",
          borderRadius: "3px",
          transition: "all 0.3s",
          transform: isOpen ? "rotate(-45deg) translateY(-8px)" : "rotate(0)"
        }} />
      </button>

      {/* Menu latéral gauche */}
      <div style={{
        position: "fixed",
        top: 0,
        left: 0,
        bottom: 0,
        width: "320px",
        background: "linear-gradient(180deg, rgba(255,255,255,0.98) 0%, rgba(250,250,255,0.98) 100%)",
        backdropFilter: "blur(20px)",
        boxShadow: isOpen ? "4px 0 30px rgba(0,0,0,0.15)" : "none",
        transform: isOpen ? "translateX(0)" : "translateX(-100%)",
        transition: "transform 0.4s cubic-bezier(0.4, 0, 0.2, 1)",
        zIndex: 1999,
        overflowY: "auto",
        borderRight: "1px solid rgba(102, 126, 234, 0.1)"
      }}>
        {/* Header du menu */}
        <div style={{
          padding: "30px 25px",
          borderBottom: "2px solid rgba(102, 126, 234, 0.1)",
          marginBottom: "10px"
        }}>
          <div style={{
            fontSize: "26px",
            fontWeight: "800",
            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
            marginTop: "50px"
          }}>
            Impôts Locaux
          </div>
          <div style={{
            fontSize: "13px",
            color: "#6b7280",
            marginTop: "8px",
            fontWeight: "500"
          }}>
            Plateforme d&apos;analyse fiscale
          </div>
        </div>

        {/* Items du menu */}
        <nav style={{ padding: "10px 15px" }}>
          {menuItems.map((item, index) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setIsOpen(false)}
              style={{
                textDecoration: "none",
                display: "flex",
                alignItems: "center",
                gap: "15px",
                padding: "16px 20px",
                marginBottom: "6px",
                borderRadius: "12px",
                fontSize: "16px",
                fontWeight: "600",
                color: isActive(item.href) ? "#667eea" : "#1f2937",
                background: isActive(item.href)
                  ? "linear-gradient(135deg, rgba(102, 126, 234, 0.15) 0%, rgba(118, 75, 162, 0.1) 100%)"
                  : "transparent",
                border: isActive(item.href) ? "2px solid rgba(102, 126, 234, 0.2)" : "2px solid transparent",
                transition: "all 0.3s",
                animation: isOpen ? `slideInLeft 0.3s ease-out ${index * 0.08}s both` : "none",
                position: "relative",
                overflow: "hidden"
              }}
            >
              {/* Barre de couleur à gauche pour l'item actif */}
              {isActive(item.href) && (
                <div style={{
                  position: "absolute",
                  left: 0,
                  top: 0,
                  bottom: 0,
                  width: "4px",
                  background: "linear-gradient(180deg, #667eea 0%, #764ba2 100%)",
                  borderRadius: "0 4px 4px 0"
                }} />
              )}

              <span style={{
                fontSize: "32px",
                filter: isActive(item.href) ? "none" : "grayscale(0.3)",
                transition: "all 0.3s"
              }}>
                {item.icon}
              </span>
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        {/* Footer du menu */}
        <div style={{
          position: "absolute",
          bottom: "20px",
          left: "25px",
          right: "25px",
          padding: "15px",
          background: "rgba(102, 126, 234, 0.05)",
          borderRadius: "12px",
          border: "1px solid rgba(102, 126, 234, 0.1)"
        }}>
          <div style={{
            fontSize: "12px",
            color: "#6b7280",
            fontWeight: "500",
            textAlign: "center"
          }}>
            Données fiscales françaises
          </div>
        </div>
      </div>

      {/* Overlay pour fermer le menu en cliquant à l'extérieur */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0, 0, 0, 0.4)",
            zIndex: 1998,
            animation: "fadeIn 0.3s ease-out",
            backdropFilter: "blur(2px)"
          }}
        />
      )}

      {/* Animations CSS */}
      <style jsx>{`
        @keyframes slideInLeft {
          from {
            opacity: 0;
            transform: translateX(-30px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }
      `}</style>
    </>
  );
}
