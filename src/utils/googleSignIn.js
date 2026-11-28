// Google's own "Sign in with Google" button (Google Identity Services). Shown only when
// REACT_APP_GOOGLE_CLIENT_ID is set at build time; it must be the same client id the server uses.
export const GOOGLE_CLIENT_ID = process.env.REACT_APP_GOOGLE_CLIENT_ID || "";

let loading = null;

function loadScript() {
  if (window.google?.accounts?.id) return Promise.resolve();
  if (!loading) {
    loading = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.onload = resolve;
      script.onerror = () => {
        loading = null;
        reject(new Error("Google sign in could not load"));
      };
      document.head.appendChild(script);
    });
  }
  return loading;
}

// draws the button into `element`; calls onCredential with the ID token after the user picks an account
export async function renderGoogleButton(element, onCredential) {
  await loadScript();
  window.google.accounts.id.initialize({
    client_id: GOOGLE_CLIENT_ID,
    callback: (response) => onCredential(response.credential),
    ux_mode: "popup",
  });
  window.google.accounts.id.renderButton(element, {
    theme: "outline",
    size: "large",
    shape: "pill",
    text: "continue_with",
    width: Math.min(400, element.offsetWidth || 320),
  });
}
