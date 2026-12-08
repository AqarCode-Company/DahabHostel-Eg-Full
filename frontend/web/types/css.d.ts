// TypeScript 6 rejects side-effect imports of files it has no declaration for.
// Next handles CSS imports itself, so a bare module declaration is enough.
declare module "*.css";
