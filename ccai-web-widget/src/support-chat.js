// Support chat widget bootstrap.
//
// Loads the Google Cloud Contact Center AI Platform Web SDK and mounts the
// floating chat launcher in the bottom-right corner of every marketing page.
// Configuration (deployment id + region) comes from the data attributes on the
// <script> tag that includes this file.

const SDK_SRC = 'https://web-sdk.contact-center.cloud.google.com/v2/ccai-widget.js';

function readConfig() {
  const el = document.currentScript || document.querySelector('script[data-ccai-deployment]');
  return {
    deploymentId: el?.dataset.ccaiDeployment ?? '',
    region: el?.dataset.ccaiRegion ?? 'us-east1',
    locale: el?.dataset.ccaiLocale ?? 'en-US',
  };
}

function loadSdk() {
  return new Promise((resolve, reject) => {
    if (window.CCAIWebSDK) {
      resolve(window.CCAIWebSDK);
      return;
    }
    const script = document.createElement('script');
    script.src = SDK_SRC;
    script.async = true;
    script.onload = () => resolve(window.CCAIWebSDK);
    script.onerror = () => reject(new Error('Failed to load CCAI Web SDK'));
    document.head.appendChild(script);
  });
}

export async function mountSupportChat() {
  const config = readConfig();
  if (!config.deploymentId) {
    console.warn('[support-chat] missing data-ccai-deployment; widget disabled');
    return;
  }

  const sdk = await loadSdk();

  sdk.init({
    apiVersion: 'v2',
    deploymentId: config.deploymentId,
    region: config.region,
    locale: config.locale,
    launcher: {
      position: 'bottom-right',
      title: 'Chat with us',
    },
  });
}

if (typeof window !== 'undefined') {
  window.addEventListener('DOMContentLoaded', () => {
    mountSupportChat().catch((err) => console.error('[support-chat]', err));
  });
}
