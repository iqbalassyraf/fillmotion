import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export type TailwindMode = "v4" | "v3" | "none";

export type ScaffoldPlan = {
  targetRoot: string;
  videosDir: string;
  reactVersion: string;
  tailwindMode: TailwindMode;
  aliasBase: string;
  remotionVersion: string;
  fonts: string[];
  filesToCreate: string[];
};

function readJsonSafe(path: string): Record<string, any> | null {
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch {
    return null;
  }
}

export function detectProjectConfig(targetRoot: string, opts?: { remotion?: string; tailwind?: string; fonts?: string }): Omit<ScaffoldPlan, "filesToCreate"> {
  const pkg = readJsonSafe(join(targetRoot, "package.json")) ?? {};
  const deps = { ...(pkg.dependencies ?? {}), ...(pkg.devDependencies ?? {}) };

  const rawReact: string = String(deps.react ?? "^19.2.0");
  const reactVersion = rawReact.replace(/^[~^]/, "") || "19.2.0";

  let tailwindMode: TailwindMode = "none";
  if (opts?.tailwind === "v4" || opts?.tailwind === "v3" || opts?.tailwind === "none") {
    tailwindMode = opts.tailwind;
  } else if (deps.tailwindcss) {
    const ver = String(deps.tailwindcss);
    tailwindMode = /(^|[~^>=])4\./.test(ver) ? "v4" : "v3";
  }

  let aliasBase = "src";
  const tsconfig = readJsonSafe(join(targetRoot, "tsconfig.json"));
  const paths = tsconfig?.compilerOptions?.paths as Record<string, string[]> | undefined;
  const atTarget = paths?.["@/*"]?.[0];
  if (atTarget) {
    const cleaned = atTarget.replace(/^\.\//, "").replace(/\/?\*$/, "");
    if (cleaned) aliasBase = cleaned;
  } else if (!existsSync(join(targetRoot, "src")) && existsSync(join(targetRoot, "apps/web/src"))) {
    aliasBase = "apps/web/src";
  }

  const fonts = (opts?.fonts ?? "manrope,dm-sans,ibm-plex-mono")
    .split(",")
    .map((f) => f.trim().toLowerCase())
    .filter(Boolean);

  return {
    targetRoot,
    videosDir: join(targetRoot, "videos"),
    reactVersion,
    tailwindMode,
    aliasBase,
    remotionVersion: opts?.remotion ?? "4.0.548",
    fonts,
  };
}

export function scaffoldProject(
  targetRoot: string,
  opts?: { remotion?: string; tailwind?: string; fonts?: string; dryRun?: boolean; overwrite?: boolean }
): ScaffoldPlan {
  const scriptDir = dirname(fileURLToPath(import.meta.url));
  const skillDir = resolve(scriptDir, "..");
  const kitSrc = join(skillDir, "templates", "kit");
  const scriptsSrc = join(skillDir, "scripts");

  const config = detectProjectConfig(resolve(targetRoot), opts);
  const { videosDir, reactVersion, tailwindMode, aliasBase, remotionVersion, fonts } = config;

  const fontDeps: Record<string, string> = {};
  const fontImports: string[] = [];
  if (fonts.includes("manrope")) {
    fontDeps["@fontsource-variable/manrope"] = "^5.2.0";
    fontImports.push(`@import "@fontsource-variable/manrope";`);
  }
  if (fonts.includes("dm-sans")) {
    fontDeps["@fontsource-variable/dm-sans"] = "^5.2.0";
    fontImports.push(`@import "@fontsource-variable/dm-sans";`);
  }
  if (fonts.includes("ibm-plex-mono")) {
    fontDeps["@fontsource/ibm-plex-mono"] = "^5.2.0";
    fontImports.push(`@import "@fontsource/ibm-plex-mono/400.css";`);
    fontImports.push(`@import "@fontsource/ibm-plex-mono/500.css";`);
    fontImports.push(`@import "@fontsource/ibm-plex-mono/600.css";`);
  }

  const packageJson = {
    name: "videos",
    private: true,
    type: "module",
    scripts: {
      studio: "remotion studio src/index.ts",
      render: "tsx scripts/render.ts",
      stills: "tsx scripts/stills.ts",
      sheets: "tsx scripts/sheets.ts",
      vo: "tsx scripts/vo.ts",
      doctor: "tsx scripts/doctor.ts",
    },
    dependencies: {
      "@remotion/bundler": remotionVersion,
      "@remotion/cli": remotionVersion,
      "@remotion/renderer": remotionVersion,
      ...(tailwindMode === "v4" ? { "@remotion/tailwind-v4": remotionVersion } : {}),
      remotion: remotionVersion,
      react: reactVersion,
      "react-dom": reactVersion,
      ...fontDeps,
    },
    devDependencies: {
      "@types/node": "^22.0.0",
      "@types/react": reactVersion.startsWith("19") ? "^19.0.0" : "^18.3.0",
      "@types/react-dom": reactVersion.startsWith("19") ? "^19.0.0" : "^18.3.0",
      tsx: "^4.19.2",
      typescript: "^5.7.0",
    },
  };

  const relAlias = `../${aliasBase}`;
  const webpackOverride = `import path from "node:path";
import type { WebpackOverrideFn } from "@remotion/bundler";
${tailwindMode === "v4" ? 'import { enableTailwind } from "@remotion/tailwind-v4";\n' : ""}
export const webpackOverride: WebpackOverrideFn = (currentConfiguration) => {
  const base = ${tailwindMode === "v4" ? "enableTailwind(currentConfiguration)" : "currentConfiguration"};
  return {
    ...base,
    resolve: {
      ...base.resolve,
      alias: {
        ...base.resolve?.alias,
        "@": path.resolve(process.cwd(), ${JSON.stringify(relAlias)}),
      },
    },
  };
};
`;

  const remotionConfig = `import { Config } from "@remotion/cli/config";
import { webpackOverride } from "./webpack-override";

Config.overrideWebpackConfig(webpackOverride);
`;

  const tsconfigJson = {
    compilerOptions: {
      target: "ES2022",
      module: "ESNext",
      moduleResolution: "bundler",
      jsx: "react-jsx",
      strict: true,
      skipLibCheck: true,
      noEmit: true,
      baseUrl: ".",
      paths: {
        "@/*": [`${relAlias}/*`],
      },
    },
    include: ["src", "scripts", "webpack-override.ts", "remotion.config.ts"],
  };

  const stylesCss = `${fontImports.join("\n")}
${tailwindMode === "v4" ? `@import "tailwindcss";\n@source "../${aliasBase}";\n` : ""}
/* Copy brand :root / @theme CSS tokens from ${aliasBase}/app/globals.css below so Remotion stays self-contained. */

/* Determinism rule: kill all CSS animations and transitions — every frame is strictly a pure function of t. */
*, *::before, *::after {
  animation: none !important;
  transition: none !important;
}
`;

  const indexTs = `import { registerRoot } from "remotion";
import { RemotionRoot } from "./Root";

registerRoot(RemotionRoot);
`;

  const rootTsx = `import "./styles.css";
import { Composition } from "remotion";

export const RemotionRoot = () => {
  return (
    <>
      {/* Register film compositions here with calculateMetadata scaling fps + durationInFrames */}
    </>
  );
};
`;

  const gitignore = `node_modules/
out/
.remotion/
public/fonts/
public/audio/
`;

  const stateJson = {
    version: 2,
    stage: "scaffolded",
    targetRoot: config.targetRoot,
    tailwindMode,
    updatedAt: new Date().toISOString(),
    notes: "Tracks Fillmotion discovery, interview decisions, measured target boxes, active vN renders, and delivery URLs across compactions.",
  };

  const generatedFiles: Array<[string, string]> = [
    [join(videosDir, "package.json"), `${JSON.stringify(packageJson, null, 2)}\n`],
    [join(videosDir, "webpack-override.ts"), webpackOverride],
    [join(videosDir, "remotion.config.ts"), remotionConfig],
    [join(videosDir, "tsconfig.json"), `${JSON.stringify(tsconfigJson, null, 2)}\n`],
    [join(videosDir, ".gitignore"), gitignore],
    [join(videosDir, "src", "styles.css"), stylesCss],
    [join(videosDir, "src", "index.ts"), indexTs],
    [join(videosDir, "src", "Root.tsx"), rootTsx],
    [join(videosDir, ".fillmotion-state.json"), `${JSON.stringify(stateJson, null, 2)}\n`],
  ];

  const filesToCreate = generatedFiles.map(([p]) => relative(config.targetRoot, p));

  if (!opts?.dryRun) {
    for (const [dest, content] of generatedFiles) {
      if (!opts?.overwrite && existsSync(dest)) continue;
      mkdirSync(dirname(dest), { recursive: true });
      writeFileSync(dest, content, "utf8");
    }

    const kitDest = join(videosDir, "src", "kit");
    if (existsSync(kitSrc)) {
      mkdirSync(kitDest, { recursive: true });
      cpSync(kitSrc, kitDest, { recursive: true });
      for (const f of readdirSync(kitSrc)) filesToCreate.push(relative(config.targetRoot, join(kitDest, f)));
    }

    const scriptsDest = join(videosDir, "scripts");
    if (existsSync(scriptsSrc)) {
      mkdirSync(scriptsDest, { recursive: true });
      cpSync(scriptsSrc, scriptsDest, { recursive: true });
      for (const f of readdirSync(scriptsSrc)) filesToCreate.push(relative(config.targetRoot, join(scriptsDest, f)));
    }
  }

  return { ...config, filesToCreate };
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  const args = process.argv.slice(2);
  const flag = (name: string) => {
    const idx = args.indexOf(name);
    return idx === -1 ? undefined : args[idx + 1];
  };
  const target = flag("--target") ?? process.cwd();
  const plan = scaffoldProject(target, {
    remotion: flag("--remotion"),
    tailwind: flag("--tailwind"),
    fonts: flag("--fonts"),
    dryRun: args.includes("--dry-run"),
    overwrite: args.includes("--overwrite"),
  });
  console.log(
    `${args.includes("--dry-run") ? "[dry-run] " : ""}Scaffolded ${plan.videosDir} (react=${plan.reactVersion}, tailwind=${plan.tailwindMode}, alias=${plan.aliasBase})`
  );
  console.log(`Files (${plan.filesToCreate.length}): ${plan.filesToCreate.slice(0, 8).join(", ")}${plan.filesToCreate.length > 8 ? ", ..." : ""}`);
  console.log(`Next: cd videos && npm install && ./node_modules/.bin/remotion browser ensure`);
}
