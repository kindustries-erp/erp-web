/**
 * Màu theme là `var(--x)`; Tailwind không tự thêm độ mờ cho dạng này nên class như
 * `border-border/50`, `bg-primary/10` không sinh CSS, và `border` rơi về xám mặc định
 * (#e5e7eb, thành viền trắng trên nền tối). `alpha` gói màu bằng `color-mix` để Tailwind
 * điền `<alpha-value>` (không có độ mờ thì là 1, ra đúng màu gốc).
 */
const alpha = (color) =>
  `color-mix(in srgb, ${color} calc(<alpha-value> * 100%), transparent)`;
const withAlpha = (value) =>
  typeof value === "string"
    ? alpha(value)
    : Object.fromEntries(
        Object.entries(value).map(([key, v]) => [key, withAlpha(v)]),
      );

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      borderColor: { DEFAULT: "var(--border)" },
      colors: withAlpha({
        /* V1 Core Tokens (Giữ nguyên 100%) */
        background: "var(--background)",
        surface: "var(--surface)",
        "surface-hover": "var(--surface-hover)",
        border: "var(--border)",
        "border-light": "var(--border-light)",
        foreground: "var(--foreground)",
        muted: {
          DEFAULT: "var(--muted)",
          foreground: "var(--muted-fg)",
        },
        "muted-fg": "var(--muted-fg)",
        faint: "var(--faint)",
        "sidebar-label": "var(--sidebar-label, var(--muted-fg))",
        primary: {
          DEFAULT: "var(--primary)",
          foreground: "var(--primary-fg)",
        },
        "primary-fg": "var(--primary-fg)",
        "primary-foreground": "var(--primary-fg)",
        "on-primary": "var(--primary-fg)",

        /* Semantic indicators V1 */
        "up-bg": "var(--up-bg)",
        "up-fg": "var(--up-fg)",
        "down-bg": "var(--down-bg)",
        "down-fg": "var(--down-fg)",
        "warn-bg": "var(--warn-bg)",
        "warn-fg": "var(--warn-fg)",
        "approve-bg": "var(--approve-bg)",
        "approve-fg": "var(--approve-fg)",

        /* Semantic indicators V2 */
        success: {
          DEFAULT: "var(--approve-fg, #10b981)",
          foreground: "#ffffff",
          bg: "var(--approve-bg, rgba(16, 185, 129, 0.1))",
        },
        warning: {
          DEFAULT: "var(--warn-fg, #f59e0b)",
          foreground: "#ffffff",
          bg: "var(--warn-bg, rgba(245, 158, 11, 0.1))",
        },

        /* V2 & Shadcn UI Primitives Compatibility Tokens */
        card: {
          DEFAULT: "var(--surface)",
          foreground: "var(--foreground)",
        },
        popover: {
          DEFAULT: "var(--surface)",
          foreground: "var(--foreground)",
        },
        secondary: {
          DEFAULT: "var(--secondary, var(--muted))",
          foreground: "var(--secondary-fg, var(--foreground))",
        },
        accent: {
          DEFAULT: "var(--surface-hover)",
          foreground: "var(--foreground)",
        },
        destructive: {
          DEFAULT: "var(--destructive, #ef4444)",
          foreground: "var(--destructive-fg, #ffffff)",
        },
        input: "var(--border)",
        ring: "var(--primary)",

        /* Card & Item Context Tokens (Đồng nhất toàn UI & Match Light/Dark Theme) */
        "item-border": "var(--item-border, var(--border))",
        "item-border-subtle": "var(--item-border-subtle, var(--border-light))",
        "item-border-unread": "var(--item-border-unread, var(--border))",
        "item-bg-unread": "var(--item-bg-unread, transparent)",

        /* Kanban Semantic Tokens với Fallback chuẩn ERP Theme */
        "kanban-lane": "var(--kanban-lane-bg, var(--surface-hover))",
        "kanban-lane-border": "var(--kanban-lane-border, var(--border))",
        "kanban-card": "var(--kanban-card-bg, var(--surface))",
        "kanban-card-border": "var(--kanban-card-border, var(--item-border))",
        "kanban-drag": "var(--kanban-card-drag-bg, var(--surface))",
        "kanban-drag-border":
          "var(--kanban-card-drag-border, var(--item-border))",
        "kanban-over": "var(--kanban-lane-over-bg, var(--approve-bg))",
        "kanban-over-border":
          "var(--kanban-lane-over-border, var(--approve-fg))",
        "kanban-over-ring":
          "var(--kanban-lane-over-ring, rgba(20, 184, 166, 0.25))",
        "kanban-placeholder":
          "var(--kanban-placeholder-bg, rgba(255, 255, 255, 0.02))",
        "kanban-placeholder-border":
          "var(--kanban-placeholder-border, var(--border))",
      }),
      boxShadow: {
        "2xs": "0 1px 2px rgba(0, 0, 0, 0.05)",
        xs: "0 1px 3px rgba(0, 0, 0, 0.08)",
        panel: "0 4px 16px rgba(0, 0, 0, 0.08)",
        "card-item": "var(--item-shadow, 0 1px 3px rgba(0, 0, 0, 0.08))",
        "card-item-hover":
          "var(--item-shadow-hover, 0 4px 12px rgba(0, 0, 0, 0.12))",
        "kanban-drag": "var(--kanban-card-drag-shadow)",
      },
      borderRadius: {
        xs: "4px",
        sm: "6px",
        md: "8px",
        lg: "10px",
        xl: "12px",
      },
      fontFamily: {
        sans: ["-apple-system", "BlinkMacSystemFont", "Segoe UI", "sans-serif"],
      },
      fontSize: {
        "3xs": [
          "calc(10px * var(--app-font-scale, 1))",
          { lineHeight: "calc(13px * var(--app-font-scale, 1))" },
        ],
        "2xs": [
          "calc(11px * var(--app-font-scale, 1))",
          { lineHeight: "calc(15px * var(--app-font-scale, 1))" },
        ],
        caption: [
          "calc(12px * var(--app-font-scale, 1))",
          { lineHeight: "calc(16px * var(--app-font-scale, 1))" },
        ],
        xs: [
          "calc(12px * var(--app-font-scale, 1))",
          { lineHeight: "calc(17px * var(--app-font-scale, 1))" },
        ],
        sm: [
          "calc(13px * var(--app-font-scale, 1))",
          { lineHeight: "calc(19px * var(--app-font-scale, 1))" },
        ],
        base: [
          "calc(14px * var(--app-font-scale, 1))",
          { lineHeight: "calc(21px * var(--app-font-scale, 1))" },
        ],
        md: [
          "calc(15px * var(--app-font-scale, 1))",
          { lineHeight: "calc(22px * var(--app-font-scale, 1))" },
        ],
        lg: [
          "calc(17px * var(--app-font-scale, 1))",
          { lineHeight: "calc(25px * var(--app-font-scale, 1))" },
        ],
        xl: [
          "calc(19px * var(--app-font-scale, 1))",
          { lineHeight: "calc(27px * var(--app-font-scale, 1))" },
        ],
        "2xl": [
          "calc(21px * var(--app-font-scale, 1))",
          { lineHeight: "calc(29px * var(--app-font-scale, 1))" },
        ],
      },
      keyframes: {
        slideDownAndFade: {
          from: { opacity: 0, transform: "translateY(-8px)" },
          to: { opacity: 1, transform: "translateY(0)" },
        },
        "fade-in": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        "fade-out": {
          from: { opacity: "1" },
          to: { opacity: "0" },
        },
        "slide-in-from-left-2": {
          from: { transform: "translateX(-8px)", opacity: "0" },
          to: { transform: "translateX(0)", opacity: "1" },
        },
        "slide-in-from-right-2": {
          from: { transform: "translateX(8px)", opacity: "0" },
          to: { transform: "translateX(0)", opacity: "1" },
        },
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "slide-in-from-right": {
          from: { transform: "translateX(100%)" },
          to: { transform: "translateX(0)" },
        },
        "slide-out-to-right": {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(100%)" },
        },
        "slide-in-from-bottom": {
          from: { transform: "translateY(100%)" },
          to: { transform: "translateY(0)" },
        },
        "slide-out-to-bottom": {
          from: { transform: "translateY(0)" },
          to: { transform: "translateY(100%)" },
        },
        "v2-pop": {
          "0%": { transform: "scale(0.6)", opacity: "0" },
          "60%": { transform: "scale(1.15)", opacity: "1" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
        "v2-ring": {
          // Màu lấy từ token theme (--destructive), không viết cứng rose.
          "0%": {
            boxShadow:
              "0 0 0 0 color-mix(in srgb, var(--destructive) 55%, transparent)",
          },
          "100%": { boxShadow: "0 0 0 7px transparent" },
        },
      },
      animation: {
        slideDownAndFade: "slideDownAndFade 300ms ease-out forwards",
        "fade-in-0": "fade-in 200ms ease-out forwards",
        "fade-out-0": "fade-out 100ms ease-in forwards",
        "slide-in-from-left-2": "slide-in-from-left-2 200ms ease-out both",
        "slide-in-from-right-2": "slide-in-from-right-2 200ms ease-out both",
        "animate-in": "fade-in 200ms ease-out both",
        "animate-out": "fade-out 100ms ease-in both",
        "accordion-down": "accordion-down 200ms ease-out",
        "accordion-up": "accordion-up 200ms ease-out",
        "slide-in-from-right":
          "slide-in-from-right 300ms cubic-bezier(0.16, 1, 0.3, 1) forwards",
        "slide-out-to-right":
          "slide-out-to-right 200ms cubic-bezier(0.16, 1, 0.3, 1) forwards",
        "slide-in-from-bottom":
          "slide-in-from-bottom 300ms cubic-bezier(0.16, 1, 0.3, 1) forwards",
        "slide-out-to-bottom":
          "slide-out-to-bottom 200ms cubic-bezier(0.16, 1, 0.3, 1) forwards",
        "v2-pop": "v2-pop 360ms cubic-bezier(0.34, 1.56, 0.64, 1) both",
        "v2-ring": "v2-ring 700ms ease-out 2",
      },
    },
  },
  plugins: [],
};
