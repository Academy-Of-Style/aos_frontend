# AOS sign-in with pond ripple (flow only)

Working sign-in page for the AOS team workspace, built from the "Sign in" screen on the AOS design canvas.
No real authentication yet: any email and password lets you in. Clients never sign in.

## Files

| Path | What it is |
| --- | --- |
| `app/sign-in/page.tsx` | The sign-in page and its flow |
| `app/sign-in/sign-in.module.css` | Its styles (brand colours and the four fonts already loaded in `app/layout.tsx`) |
| `components/auth/pond-ripple.tsx` | The pond ripple: a WebGL water surface over the page |
| `components/auth/sign-in-gate.tsx` | `SignInGate`, `signOut()` and `SESSION_KEY` |
| `public/auth/certificate-cover.jpg` | The certificate cover (left panel) |
| `public/auth/aos-pattern.jpg` | The white geometric pattern |
| `public/brand/aos-logo-green.png` | The green AOS logo |

No new npm packages.

## How the flow works

1. Empty email or password shows "Enter your email and password to continue."
2. Sign in (or Continue with Google) sends a splash ripple out from the button, fades the form, shows "Entering…" and opens the workspace after 0.9 s (or the page the visitor was sent from, via `?next=`).
3. A small session marker is saved: in localStorage with "Keep me signed in", otherwise in sessionStorage.
4. "Forgot password?" shows a note to ask a founder. "Request access" links to `/request-access`.

## The ripple

- Over the certificate cover, the image itself bends like water under the cursor or a finger.
- Over the form, only soft gold-white light rings pass by; text stays readable and every field stays clickable (the canvas ignores clicks).
- The simulation stops when the water is calm, so it costs nothing at rest.
- Off when the device asks for reduced motion, or when WebGL is unavailable: the page is then simply the static design.

Tested: type check passes; sign-in flow, validation, ripple on cover and form, splash on sign-in, phone layout with touch, reduced motion.
