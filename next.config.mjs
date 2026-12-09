/** @type {import('next').NextConfig} */
const nextConfig = {
  // 共通テンプレ方針: 原則は静的書き出し。API が要るサービスだけ別扱いにする。
  output: "export",
  images: { unoptimized: true },
};

export default nextConfig;
