/** @type {import('next').NextConfig} */
const nextConfig = {
  // monorepo 内部 TS 源码包直接编译
  transpilePackages: ["@resume/schema", "@resume/ai", "@resume/ats"],
};

export default nextConfig;
