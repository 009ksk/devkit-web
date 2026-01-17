import { Clock, Link2, FileCode, KeyRound, Fingerprint, Home, type LucideIcon } from "lucide-react";

export interface Tool {
  id: string;
  name: string;
  description: string;
  path: string;
  icon: LucideIcon;
  gradient: string;
  shadowColor: string;
}

export const TOOLS: Tool[] = [
  {
    id: "unix-converter",
    name: "Unix時間変換",
    description: "UnixタイムスタンプとRFC3339/ISO 8601形式を相互変換",
    path: "/unix-converter",
    icon: Clock,
    gradient: "from-violet-500 to-purple-500",
    shadowColor: "shadow-violet-500/25",
  },
  {
    id: "url-encoder",
    name: "URLエンコード",
    description: "URLエンコード（パーセントエンコーディング）の変換",
    path: "/url-encoder",
    icon: Link2,
    gradient: "from-emerald-500 to-teal-500",
    shadowColor: "shadow-emerald-500/25",
  },
  {
    id: "base64",
    name: "Base64",
    description: "Base64形式でのエンコード・デコード変換",
    path: "/base64",
    icon: FileCode,
    gradient: "from-amber-500 to-orange-500",
    shadowColor: "shadow-amber-500/25",
  },
  {
    id: "jwt",
    name: "JWT",
    description: "JSON Web Tokenのヘッダーとペイロードを確認",
    path: "/jwt",
    icon: KeyRound,
    gradient: "from-rose-500 to-pink-500",
    shadowColor: "shadow-rose-500/25",
  },
  {
    id: "uuid",
    name: "UUID生成",
    description: "各バージョンのUUIDを生成",
    path: "/uuid",
    icon: Fingerprint,
    gradient: "from-cyan-500 to-blue-500",
    shadowColor: "shadow-cyan-500/25",
  },
];

export const HOME_NAV = {
  name: "ホーム",
  path: "/",
  icon: Home,
};

export function getToolByPath(path: string): Tool | undefined {
  return TOOLS.find((tool) => tool.path === path);
}
