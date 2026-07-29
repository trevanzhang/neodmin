import { createNavigation } from 'next-intl/navigation';
import { routing } from './routing';

// locale 感知的导航 helpers（自动处理 locale 前缀）
// 替换 next/navigation 的 Link / redirect / usePathname / useRouter
export const { Link, redirect, usePathname, useRouter, getPathname } = createNavigation(routing);
