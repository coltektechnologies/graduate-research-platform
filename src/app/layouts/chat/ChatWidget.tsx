import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { PATHS } from '@/app/router/paths';
import { APP_CONFIG } from '@/shared/config/app';
import { showsChat } from './chatPages';

const SCRIPT_ID = 'gale-chat-script';

interface GaleChatApi {
  setVisible: (visible: boolean) => void;
}

/** What the current page wants; read again when the script finishes loading. */
let wanted = false;

function applyVisibility() {
  (window as Window & { GaleChat?: GaleChatApi }).GaleChat?.setVisible(wanted);
}

function loadScript(src: string) {
  if (document.getElementById(SCRIPT_ID)) return;
  const { origin } = window.location;
  const script = document.createElement('script');
  script.id = SCRIPT_ID;
  script.src = src;
  script.defer = true;
  script.dataset.apiUrl = `${origin}${APP_CONFIG.chat.apiPath}`;
  script.dataset.privacyPolicyUrl = `${origin}${PATHS.website.security}`;
  document.addEventListener('gale-chat:ready', applyVisibility, { once: true });
  document.body.appendChild(script);
}

/**
 * The Gale Assistant chat button. Loaded the first time a public page is shown, then
 * hidden on every other page. Nothing happens when VITE_CHAT_WIDGET_URL is empty.
 */
export function ChatWidget() {
  const { pathname } = useLocation();
  const src = APP_CONFIG.chat.widgetUrl;
  const visible = Boolean(src) && showsChat(pathname);

  useEffect(() => {
    wanted = visible;
    if (visible) loadScript(src);
    applyVisibility();
  }, [visible, src]);

  return null;
}
