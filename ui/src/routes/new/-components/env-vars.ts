// Environment variable rows for the import form, and .env parsing.
export type EnvVar = { id: number; key: string; value: string };

let nextId = 1;
export const newEnvVar = (key = "", value = ""): EnvVar => ({ id: nextId++, key, value });

// Parses KEY=value lines (as in a .env file), skipping blanks and # comments.
export function parseDotenv(text: string): EnvVar[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#") && line.includes("="))
    .map((line) => {
      const eq = line.indexOf("=");
      const key = line
        .slice(0, eq)
        .replace(/^export\s+/, "")
        .trim();
      const value = line
        .slice(eq + 1)
        .trim()
        .replace(/^(['"])(.*)\1$/, "$2");
      return newEnvVar(key, value);
    });
}
