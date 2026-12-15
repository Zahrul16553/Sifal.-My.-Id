      /* Konfigurasi Tailwind CSS Forest Cream & Tipografi Poppins */
      tailwind.config = {
        darkMode: "class",
        theme: {
          extend: {
            fontFamily: {
              heading: ["Poppins", "sans-serif"],
              sans: ['"Plus Jakarta Sans"', "Poppins", "system-ui", "sans-serif"],
              mono: ['"JetBrains Mono"', "ui-monospace", "SFMono-Regular", "monospace"],
            },
            colors: {
              forestBg: "#0F2A24",
              forestSurface: "#173B32",
              creamText: "#F2EEE3",
              creamAccent: "#D8C28A",
              forestMuted: "#8FA39B",
            },
          },
        },
      };
