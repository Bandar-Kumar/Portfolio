import type { NextConfig } from "next";

// Every page is static, so the build output in `out/` can be hosted anywhere.
const config: NextConfig = { output: "export", trailingSlash: true };
export default config;
