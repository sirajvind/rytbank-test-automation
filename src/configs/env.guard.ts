export function throwMissingEnv(name: string): never {
  throw new Error(
    `Missing required environment variable "${name}". ` +
      `Copy .env.example to .env and set a value locally, or configure it as a GitHub Actions secret in CI.`,
  );
}

export function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throwMissingEnv(name);
  }
  return value;
}
