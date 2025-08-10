// postcss.config.js
const generateScopedName = require("postcss-class-rename")({
  generate: (name, filename, css) => {
    // Custom hash function (e.g., using a simple hash or a library like `crypto`)
    const hash = require("crypto")
      .createHash("md5")
      .update(name + filename + css)
      .digest("hex")
      .substring(0, 8);
    return `tw-${hash}`; // Prefix with 'tw-' for clarity
  }
});

module.exports = {
  plugins: {
    "tailwindcss": {},
    "autoprefixer": {},
    "postcss-class-rename": generateScopedName
  }
};
