# Emails de la cuenta (Supabase Auth + Resend)

## Envío (SMTP de Resend)
Supabase → Authentication → Emails → SMTP Settings → Enable custom SMTP:

| Campo | Valor |
|---|---|
| Sender email | una dirección de un dominio verificado en Resend (p. ej. `hola@<dominio>` (con triwod.com: `hola@triwod.com`)) |
| Sender name | Triwod |
| Host | smtp.resend.com |
| Port | 465 |
| Username | resend |
| Password | una clave API de Resend (mejor una nueva, solo de envío y limitada a ese dominio) |

La clave solo se escribe en el panel de Supabase; nunca en el repositorio ni en el chat.
Con SMTP propio, Supabase limita los emails por hora (Authentication → Rate Limits); se puede subir ahí.

## Plantillas (Authentication → Emails → Templates)
| Plantilla de Supabase | Asunto | Archivo |
|---|---|---|
| Confirm signup | Confirma tu cuenta · Confirm your account | `confirmar_cuenta.html` |
| Change email address | Confirma tu email · Confirm your email | `cambio_email.html` |
| Magic link | Tu enlace para entrar · Your sign-in link | `enlace_magico.html` |

El registro desde la partida añade el email a la sesión anónima; según la versión de Supabase llega con la plantilla
«Change email address» o «Confirm signup», así que las dos están preparadas. El idioma sale de `user_metadata.idioma`.
