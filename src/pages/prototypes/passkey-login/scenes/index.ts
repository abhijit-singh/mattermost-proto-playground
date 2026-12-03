import type { ComponentType } from 'react';
import AdminBarScene from './AdminBarScene';
import AdminUserScene from './AdminUserScene';
import ConsolePasskeysScene from './ConsolePasskeysScene';
import DesktopAppScene from './DesktopAppScene';
import EmailScene from './EmailScene';
import LoginDesktopScene from './LoginDesktopScene';
import LoginMobileScene from './LoginMobileScene';
import LoginWebScene from './LoginWebScene';
import MobileAppScene from './MobileAppScene';
import NotifyEmailScene from './NotifyEmailScene';
import PhoneBrowserScene from './PhoneBrowserScene';
import ProfileSecurityScene from './ProfileSecurityScene';
import SetupPageScene from './SetupPageScene';
import SiteUrlScene from './SiteUrlScene';
import WebSetupScene from './WebSetupScene';
import type { SceneProps } from './types';

/**
 * Scene id → component. Ids match `SCENES` in `passkeyLogin.scenes.ts`.
 * Sets B ("Get in") and C ("Run it") add their entries here.
 */
export const SCENE_COMPONENTS: Record<string, ComponentType<SceneProps>> = {
  // Set A, "Get ready"
  'web-setup': WebSetupScene,
  'setup-page': SetupPageScene,
  'phone-browser': PhoneBrowserScene,
  'desktop-app': DesktopAppScene,
  'mobile-app': MobileAppScene,
  'profile-security': ProfileSecurityScene,
  email: EmailScene,
  // Set B, "Get in"
  'login-web': LoginWebScene,
  'login-desktop': LoginDesktopScene,
  'login-mobile': LoginMobileScene,
  // Set C, "Run it"
  'console-passkeys': ConsolePasskeysScene,
  'admin-bar': AdminBarScene,
  'admin-user': AdminUserScene,
  'notify-email': NotifyEmailScene,
  'site-url-warning': SiteUrlScene,
};
