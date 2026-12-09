
"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import {
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowLeft,
  ArrowRight,
  LoaderCircle,
} from "lucide-react";

import {
  signInAction,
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

export default function LoginPage() {
  const [state, formAction, pending] = useActionState(
    signInAction,
    initialState
  );

  const [showPassword, setShowPassword] = useState(false);

  return (
    <main className="flex min-h-screen items-center justify-center bg-char px-4 py-24 text-bone sm:px-8">

      <div className="grid w-full max-w-6xl overflow-hidden rounded-3xl border border-white/10 bg-[#211D19] shadow-2xl lg:grid-cols-2">

        {/* SECCIÓN IZQUIERDA: PUBLICIDAD */}

        <section
          className="relative hidden min-h-[700px] flex-col justify-between overflow-hidden bg-black bg-cover bg-center p-10 lg:flex"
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
              EL SABOR QUE
              <br />
              <span className="text-[#FFC52F]">
                TE HACE VOLVER.
              </span>
            </h2>

            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/70">
              Disfruta tus hamburguesas favoritas, realiza tus
              pedidos y accede a promociones y beneficios
              exclusivos.
            </p>

            <div className="mt-8 h-1 w-20 rounded-full bg-[#FFC52F]" />
          </div>
        </section>

        {/* SECCIÓN DERECHA: FORMULARIO */}

        <section className="flex flex-col justify-center px-6 py-10 sm:px-12 lg:px-16">

          <Link
            href="/"
            className="mb-9 flex w-fit items-center gap-2 text-sm text-white/50 transition-colors hover:text-[#FFC52F]"
          >
            <ArrowLeft size={17} />
            Volver al inicio
          </Link>

          {/* ENCABEZADO */}

          <div className="mb-8">
            <p className="mb-3 text-xs font-semibold tracking-[0.25em] text-[#FFC52F]">
              MI CUENTA
            </p>

            <h1 className="font-display text-4xl tracking-wide text-white sm:text-5xl">
              Bienvenido de vuelta
            </h1>

            <p className="mt-3 text-sm leading-relaxed text-white/50">
              Inicia sesión para acceder a tus pedidos,
              favoritos y beneficios exclusivos.
            </p>
          </div>

          {/* FORMULARIO DE LOGIN */}

          <form action={formAction} className="space-y-5">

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
                  placeholder="nombre@correo.com"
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
                  autoComplete="current-password"
                  required
                  placeholder="Ingresa tu contraseña"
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
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 transition-colors hover:text-[#FFC52F]"
                >
                  {showPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>
            </label>

            {/* MENSAJE DE ERROR */}

            {state.error && (
              <div
                role="alert"
                className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300"
              >
                {state.error}
              </div>
            )}

            {/* BOTÓN DE INICIO DE SESIÓN */}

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
                  Ingresando...
                </>
              ) : (
                <>
                  Iniciar sesión
                  <ArrowRight size={19} />
                </>
              )}
            </button>
          </form>

          {/* SEPARADOR */}

          <div className="my-7 flex items-center gap-4">
            <div className="h-px flex-1 bg-white/10" />

            <span className="text-xs text-white/40">
              O continúa con
            </span>

            <div className="h-px flex-1 bg-white/10" />
          </div>

          {/* BOTÓN DE GOOGLE */}

          <button
            type="button"
            disabled
            title="Pendiente de configurar Google en Supabase"
            className="flex w-full items-center justify-center gap-3 rounded-xl border border-white/10 bg-white px-5 py-3.5 text-sm font-semibold text-[#242424] transition-colors hover:bg-gray-100 disabled:cursor-not-allowed"
          >
            <GoogleIcon />
            Continuar con Google
          </button>

          {/* CREAR CUENTA */}

          <p className="mt-8 text-center text-sm text-white/50">
            ¿Todavía no tienes una cuenta?{" "}
            <Link
              href="/register"
              className="font-semibold text-[#FFC52F] hover:underline"
            >
              Crear cuenta
            </Link>
          </p>

          <div className="mt-8 border-t border-white/10 pt-6">
            <p className="text-center text-xs text-white/30">
              Big Boy Burgers · Mi cuenta
            </p>
          </div>

        </section>
      </div>
    </main>
  );
}
