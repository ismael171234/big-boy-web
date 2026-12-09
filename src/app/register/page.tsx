
"use client";

import { useActionState, useState, type FormEvent } from "react";
import Link from "next/link";

import {
  UserRound,
  Mail,
  Phone,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowLeft,
  ArrowRight,
  LoaderCircle,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";

import {
  signUpAction,
  type AuthFormState,
} from "@/actions/auth";

const initialState: AuthFormState = {};

const inputStyle =
  "w-full rounded-xl border border-white/10 bg-white/5 py-3.5 pl-12 pr-12 text-sm text-white outline-none transition-all placeholder:text-white/30 focus:border-[#FFC52F] focus:ring-2 focus:ring-[#FFC52F]/10";

function GoogleIcon() {
  return (
    <svg width="21" height="21" viewBox="0 0 48 48" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6C44.4 38.04 46.98 31.96 46.98 24.55z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59A14.41 14.41 0 0 1 9.75 24c0-1.59.27-3.13.77-4.59l-7.98-6.19A23.91 23.91 0 0 0 0 24c0 3.87.93 7.53 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.9-5.8l-7.73-6c-2.15 1.45-4.92 2.3-8.17 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  );
}

export default function RegisterPage() {

  const [state, formAction, pending] = useActionState(
    signUpAction,
    initialState
  );

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState("");
  const [validationError, setValidationError] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {

    const formData = new FormData(event.currentTarget);
    const password = String(formData.get("password") ?? "");

    if (password !== confirmPassword) {
      event.preventDefault();
      setValidationError("Las contraseñas no coinciden.");
      return;
    }

    setValidationError("");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-char px-4 py-24 text-bone sm:px-8">

      <div className="grid w-full max-w-6xl overflow-hidden rounded-3xl border border-white/10 bg-[#211D19] shadow-2xl lg:grid-cols-2">

        {/* SECCIÓN IZQUIERDA: PUBLICIDAD */}

        <section
          className="relative hidden min-h-[800px] flex-col justify-between overflow-hidden bg-black bg-cover bg-center p-10 lg:flex"
          style={{
            backgroundImage:
              "linear-gradient(180deg, rgba(0,0,0,0.75), rgba(0,0,0,0.05) 45%, rgba(0,0,0,0.9)), url('/images/login-burger.jpg')",
          }}
        >

          <div>
            <h2 className="font-display text-5xl tracking-wide text-[#FFC52F]">
              BIG BOY
            </h2>

            <p className="mt-1 text-xs font-semibold tracking-[0.65em] text-white">
              BURGERS
            </p>
          </div>

          <div>

            <span className="mb-5 inline-block rounded-full border border-[#FFC52F]/40 bg-black/30 px-4 py-2 text-xs font-medium tracking-widest text-[#FFC52F]">
              EXPERIENCIA BIG BOY
            </span>

            <h2 className="font-display text-5xl leading-tight text-white">
              TU PRÓXIMA
              <br />
              <span className="text-[#FFC52F]">
                HAMBURGUESA
              </span>
              <br />
              TE ESPERA.
            </h2>

            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/70">
              Acumula tus compras, disfruta de tus hamburguesas
              favoritas y desbloquea un cupón cada 10 pedidos.
            </p>

            <div className="mt-8 h-1 w-20 rounded-full bg-[#FFC52F]" />

          </div>

        </section>

        {/* SECCIÓN DERECHA */}

        <section className="flex flex-col justify-center px-6 py-10 sm:px-12 lg:px-16">

          <Link
            href="/"
            className="mb-8 flex w-fit items-center gap-2 text-sm text-white/50 transition-colors hover:text-[#FFC52F]"
          >
            <ArrowLeft size={17} />
            Volver al inicio
          </Link>

          {state.success ? (

            /* CONFIRMACIÓN DE REGISTRO */

            <div className="py-12 text-center">

              <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full border border-[#FFC52F]/30 bg-[#FFC52F]/10">
                <Mail size={42} className="text-[#FFC52F]" />
              </div>

              <div className="mt-6 flex items-center justify-center gap-2 text-sm font-medium text-green-400">
                <CheckCircle2 size={18} />
                Solicitud de registro recibida
              </div>

              <h1 className="mt-5 font-display text-5xl tracking-wide text-white">
                Revisa tu correo
              </h1>

              <p className="mt-4 text-sm leading-7 text-white/60">
                Si el registro requiere confirmación, recibirás un
                enlace en tu correo electrónico. Ábrelo para activar
                tu cuenta y empezar a acumular compras.
              </p>

              <div className="mt-6 rounded-xl border border-white/10 bg-white/5 p-4 text-sm leading-6 text-white/60">
                Si no encuentras el mensaje, revisa también
                tu carpeta de correo no deseado o spam.
              </div>

              <Link
                href="/login"
                className="mt-8 flex w-full items-center justify-center gap-3 rounded-xl bg-[#FFC52F] px-6 py-4 text-sm font-bold text-[#171310] transition-colors hover:bg-[#FFD466]"
              >
                Ir a iniciar sesión
                <ArrowRight size={19} />
              </Link>

            </div>

          ) : (

            <>

              {/* ENCABEZADO */}

              <div className="mb-7">

                <p className="mb-3 text-xs font-semibold tracking-[0.25em] text-[#FFC52F]">
                  ÚNETE A BIG BOY
                </p>

                <h1 className="font-display text-4xl tracking-wide text-white sm:text-5xl">
                  Crea tu cuenta
                </h1>

                <p className="mt-3 text-sm leading-relaxed text-white/50">
                  Regístrate y disfruta de promociones,
                  pedidos y beneficios exclusivos.
                </p>

              </div>

              {/* FORMULARIO DE REGISTRO */}

              <form
                action={formAction}
                onSubmit={handleSubmit}
                className="space-y-4"
              >

                {/* NOMBRE COMPLETO */}

                <label className="block">

                  <span className="mb-2 block text-sm font-medium text-white/80">
                    Nombre completo
                  </span>

                  <div className="relative">

                    <UserRound
                      size={19}
                      className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/35"
                    />

                    <input
                      name="fullName"
                      type="text"
                      autoComplete="name"
                      required
                      placeholder="Nombres y apellidos"
                      className={inputStyle}
                    />

                  </div>

                </label>

                {/* CORREO ELECTRÓNICO */}

                <label className="block">

                  <span className="mb-2 block text-sm font-medium text-white/80">
                    Correo electrónico
                  </span>

                  <div className="relative">

                    <Mail
                      size={19}
                      className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/35"
                    />

                    <input
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      placeholder="nombre@gmail.com"
                      className={inputStyle}
                    />

                  </div>

                </label>

                {/* TELÉFONO */}

                <label className="block">

                  <span className="mb-2 block text-sm font-medium text-white/80">
                    Teléfono
                    <span className="ml-2 text-xs text-white/40">
                      Opcional
                    </span>
                  </span>

                  <div className="relative">

                    <Phone
                      size={19}
                      className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/35"
                    />

                    <input
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      placeholder="+51 999 999 999"
                      className={inputStyle}
                    />

                  </div>

                </label>

                {/* CONTRASEÑA */}

                <label className="block">

                  <span className="mb-2 block text-sm font-medium text-white/80">
                    Contraseña
                  </span>

                  <div className="relative">

                    <LockKeyhole
                      size={19}
                      className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/35"
                    />

                    <input
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      required
                      minLength={6}
                      placeholder="Mínimo 6 caracteres"
                      onChange={() => setValidationError("")}
                      className={inputStyle}
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={
                        showPassword
                          ? "Ocultar contraseña"
                          : "Mostrar contraseña"
                      }
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 hover:text-[#FFC52F]"
                    >
                      {showPassword ? (
                        <EyeOff size={19} />
                      ) : (
                        <Eye size={19} />
                      )}
                    </button>

                  </div>

                </label>

                {/* CONFIRMAR CONTRASEÑA */}

                <label className="block">

                  <span className="mb-2 block text-sm font-medium text-white/80">
                    Confirmar contraseña
                  </span>

                  <div className="relative">

                    <LockKeyhole
                      size={19}
                      className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/35"
                    />

                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      autoComplete="new-password"
                      required
                      minLength={6}
                      value={confirmPassword}
                      onChange={(event) => {
                        setConfirmPassword(event.target.value);
                        setValidationError("");
                      }}
                      placeholder="Repite tu contraseña"
                      className={inputStyle}
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      aria-label={
                        showConfirmPassword
                          ? "Ocultar confirmación"
                          : "Mostrar confirmación"
                      }
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 hover:text-[#FFC52F]"
                    >
                      {showConfirmPassword ? (
                        <EyeOff size={19} />
                      ) : (
                        <Eye size={19} />
                      )}
                    </button>

                  </div>

                </label>

                {/* MENSAJES DE ERROR */}

                {(validationError || state.error) && (

                  <div
                    role="alert"
                    className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300"
                  >
                    {validationError || state.error}
                  </div>

                )}

                {/* BOTÓN CREAR CUENTA */}

                <button
                  type="submit"
                  disabled={pending}
                  className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#FFC52F] px-6 py-4 text-sm font-bold text-[#171310] transition-all hover:bg-[#FFD466] disabled:cursor-not-allowed disabled:opacity-50"
                >

                  {pending ? (

                    <>
                      <LoaderCircle
                        size={19}
                        className="animate-spin"
                      />
                      Creando cuenta...
                    </>

                  ) : (

                    <>
                      Crear cuenta
                      <ArrowRight size={19} />
                    </>

                  )}

                </button>

              </form>

              {/* SEPARADOR */}

              <div className="my-6 flex items-center gap-4">

                <div className="h-px flex-1 bg-white/10" />

                <span className="text-xs text-white/40">
                  O regístrate con
                </span>

                <div className="h-px flex-1 bg-white/10" />

              </div>

              {/* REGISTRO CON GOOGLE */}

              <button
                type="button"
                disabled
                title="Pendiente de configurar Google en Supabase"
                className="flex w-full items-center justify-center gap-3 rounded-xl bg-white px-5 py-3.5 text-sm font-semibold text-[#242424] transition-colors hover:bg-gray-100 disabled:cursor-not-allowed"
              >
                <GoogleIcon />
                Continuar con Google
              </button>

              {/* ENLACE AL LOGIN */}

              <p className="mt-7 text-center text-sm text-white/50">
                ¿Ya tienes una cuenta?{" "}
                <Link
                  href="/login"
                  className="font-semibold text-[#FFC52F] hover:underline"
                >
                  Iniciar sesión
                </Link>
              </p>

              {/* PIE DEL FORMULARIO */}

              <div className="mt-7 border-t border-white/10 pt-5">

                <div className="flex items-center justify-center gap-2 text-xs text-white/40">

                  <ShieldCheck
                    size={16}
                    className="text-[#FFC52F]"
                  />

                  Big Boy Burgers · Registro de clientes

                </div>

              </div>

            </>

          )}

        </section>

      </div>

    </main>
  );
}
