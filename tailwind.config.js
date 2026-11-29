/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{html,js}"],
  theme: {
    extend: {
      colors: {
        crt: {
          screen: "#06170B",
          deep: "#030C06",
          phosphor: "#4DFF77",
          bright: "#B6FFCB",
          dim: "#7FBF90",
          amber: "#FFB000"
        },
        bezel: {
          light: "#E6E0CC",
          base: "#D6CFB8",
          shade: "#BDB49C",
          dark: "#9A917A",
          plate: "#C9C1A8"
        },
        led: {
          off: "#6B2A22",
          on: "#FF4A36"
        }
      },
      fontFamily: {
        mono: ['"IBM Plex Mono"', "ui-monospace", "SFMono-Regular", "Menlo", "monospace"]
      },
      fontSize: {
        xs: ["0.75rem", { lineHeight: "1.35" }],
        sm: ["0.875rem", { lineHeight: "1.45" }],
        base: ["1rem", { lineHeight: "1.6" }],
        lg: ["1.125rem", { lineHeight: "1.7" }],
        xl: ["1.375rem", { lineHeight: "1.35" }],
        "2xl": ["1.75rem", { lineHeight: "1.25" }]
      },
      maxWidth: {
        prose: "68ch",
        monitor: "72rem"
      },
      spacing: {
        screen: "1.5rem"
      }
    }
  },
  plugins: []
};
