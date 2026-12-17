import { useState } from "react";
import { Link } from "react-router-dom";
import { useGoogleLogin } from "@react-oauth/google";
import { userService } from "../../services/userService";
import type { IAuthUser, ILoginUser } from "../../interfaces/IUser";
import Alert from "../../components/Alert";
import Loading from "../../components/Loading";
import { useAppNavigate, useField, useHttpError, useAuthActions } from "../../hooks";
import { Button, Input, RequiredFieldsNote, TramaHeader } from "../../components/ui";
import { validateEmail, validatePassword } from "../../utils/validations";
import GoogleIcon from "../../assets/icons/google.svg";

/** Formulario de inicio de sesión con email y contraseña o con Google. */
export default function Login() {
  const navigate = useAppNavigate();
  const { login } = useAuthActions();

  const { error, errorMessage, handleError, clearError } = useHttpError();

  const [loading, setLoading] = useState(false);

  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const email = useField("email");
  const password = useField("password");

  /** Redirige al onboarding o al inicio según si el usuario ya lo completó. */
  const handleSuccessfulLogin = (user: IAuthUser) => {
    const destination = user.onboardingCompleted ? "/" : "/onboarding";
    navigate(destination, { replace: true });
  };

  /** Valida el email y la contraseña y devuelve los errores, o `null` si son válidos. */
  const validar = (): { email?: string; password?: string } | null => {
    const errors: { email?: string; password?: string } = {};

    const emailValidation = validateEmail(email.value);
    if (emailValidation) errors.email = emailValidation;

    const passwordValidation = validatePassword(password.value);
    if (passwordValidation) errors.password = passwordValidation;

    return Object.keys(errors).length > 0 ? errors : null;
  };

  const handleEmailBlur = () => {
    setEmailError(validateEmail(email.value) || "");
  };

  const handlePasswordBlur = () => {
    setPasswordError(validatePassword(password.value) || "");
  };

  /** Inicio de sesión con Google mediante código de autorización. */
  const googleLogin = useGoogleLogin({
    onSuccess: async (codeResponse) => {
      clearError();
      setLoading(true);
      try {
        const authResponse = await userService.googleLogin(codeResponse.code);
        login(authResponse.user);
        handleSuccessfulLogin(authResponse.user);
      } catch (error: unknown) {
        console.error("Error en login con Google:", error);
        handleError(error);
      } finally {
        setLoading(false);
      }
    },
    onError: () => {
      handleError(
        new Error("No pudimos conectar con Google, intentá de nuevo"),
      );
    },
    flow: "auth-code",
  });

  /** Valida los datos e inicia sesión con email y contraseña. */
  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    const errorValidacion = validar();
    if (errorValidacion) {
      setEmailError(errorValidacion.email || "");
      setPasswordError(errorValidacion.password || "");
      return;
    }

    setEmailError("");
    setPasswordError("");
    clearError();

    setLoading(true);

    try {
      const loginData: ILoginUser = {
        email: email.value,
        password: password.value,
      };
      const authResponse = await userService.login(loginData);
      login(authResponse.user);
      handleSuccessfulLogin(authResponse.user);
    } catch (error: unknown) {
      console.error("Error en login:", error);
      handleError(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="min-h-screen flex flex-col bg-background">
      {loading && <Loading />}

      <TramaHeader variant="white" />

      <div className="relative flex-1 bg-secondary rounded-t-[2.5rem] px-8 pt-20 pb-10 flex flex-col">
        <div className="mb-6 text-center">
          <h1 className="text-3xl font-heading font-bold text-neutral mb-2">
            Iniciar Sesión
          </h1>
          <p className="text-neutral font-bold text-sm">
            Ingresá tus credenciales para acceder a tu cuenta
          </p>
        </div>

        <form onSubmit={onSubmit} className="space-y-5 w-full" noValidate>
          <RequiredFieldsNote darkMode />
          <Input
            {...email}
            id="email"
            name="email"
            type="email"
            label="Correo electrónico"
            placeholder="tuemail@email.com"
            required
            autoComplete="email"
            disabled={loading}
            error={emailError}
            onBlur={handleEmailBlur}
            darkMode
          />

          <Input
            {...password}
            id="password"
            name="password"
            type="password"
            label="Contraseña"
            placeholder="**********"
            required
            autoComplete="current-password"
            disabled={loading}
            error={passwordError}
            onBlur={handlePasswordBlur}
            darkMode
          />

          <div className="flex justify-end">
            <Link
              to="/forgot-password"
              className="text-sm text-primary font-bold transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary/50 rounded px-1"
            >
              ¿Olvidaste tu contraseña?
            </Link>
          </div>

          {error && !emailError && !passwordError && (
            <div className="animate-shake">
              <Alert msg={errorMessage} />
            </div>
          )}

          <Button
            type="submit"
            loading={loading}
            disabled={loading}
            variant="primary"
            size="md"
            fullWidth
          >
            {loading ? "Iniciando sesión" : "Iniciar Sesión"}
          </Button>
        </form>

        <div className="text-center mt-6">
          <p className="text-neutral font-bold text-sm">
            ¿No tenés una cuenta?{" "}
            <Link
              to="/register"
              className="text-primary text-sm font-bold transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary/50 rounded px-1"
            >
              Creala aquí
            </Link>
          </p>
        </div>

        <div className="flex items-center justify-center gap-3 my-4">
          <hr
            className="flex-1 h-1 m-0 border-0 bg-primary rounded"
            aria-hidden="true"
          />
          <p className="text-neutral font-bold font-body text-sm">
            O continuá con
          </p>
          <hr
            className="flex-1 h-1 m-0 border-0 bg-primary rounded"
            aria-hidden="true"
          />
        </div>

        <div className="flex items-center justify-center">
          <button
            type="button"
            onClick={() => googleLogin()}
            disabled={loading}
            aria-label="Iniciar sesión con Google"
            className="flex items-center justify-center rounded-full bg-white shadow-lg w-14 h-14 hover:shadow-xl transition-shadow duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <img className="w-7 h-7" src={GoogleIcon} alt="" />
          </button>
        </div>
      </div>
    </section>
  );
}
