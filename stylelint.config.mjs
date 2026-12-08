// Keeps CSS on the DESIGN.md tokens. Colors, font sizes, font families, and
// corner radii must come from a --pt-* variable. The generated token files are
// the only place where raw values live.
export default {
  plugins: ["stylelint-declaration-strict-value"],
  ignoreFiles: ["assets/tokens.css", "site/tokens.css", "dist/**", ".output/**", ".wxt/**", "node_modules/**"],
  rules: {
    "color-no-hex": true,
    "color-named": "never",
    "function-disallowed-list": ["rgb", "rgba", "hsl", "hsla", "hwb", "lab", "lch", "oklab", "oklch"],
    "unit-disallowed-list": ["rem"],
    "scale-unlimited/declaration-strict-value": [
      ["/color$/", "fill", "stroke", "font-size", "font-family", "border-radius"],
      { ignoreValues: ["currentColor", "transparent", "inherit", "initial", "unset", "none", "0", "50%"] },
    ],
  },
};
