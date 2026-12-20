import { useState } from "react";
import type { AxiosError } from "axios";
import { Link } from "react-router-dom";
import { userService } from "../../services/userService";
import type { ICreateUser } from "../../interfaces/IUser";
import Alert from "../../components/Alert";
import Loading from "../../components/Loading";
import {
  useAppNavigate,
  useAuthActions,
  useBodyBackground,
  useField,
  useHttpError,
} from "../../hooks";
import { Button, Input, RequiredFieldsNote, TramaHeader } from "../../components/ui";
import { isConflictResponse } from "../../utils/typeGuards";
import {
  validateField,
  validateEmail,
  validatePassword,
  validateConfirmPassword,
} from "../../utils/validations";
import { USER_NAME_MAX_LENGTH } from "../../utils/userName";
/** Formulario de registro de usuario. */
export default function Register() {
  useBodyBackground("bg-secondary");
  const navigate = useAppNavigate();
  const { login: authLogin } = useAuthActions();

  const {
    error,
    errorMessage,
    clearError,
    handleError,
    setError,
    setErrorMessage,
  } = useHttpError();

  const [loading, setLoading] = useState(false);

  const [nameError, setNameError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [confirmPasswordError, setConfirmPasswordError] = useState("");

  // Usar el custom hook useField para cada campo
  const name = useField("text");
  const email = useField("email");
  const password = useField("password");
  const confirmPassword = useField("password");

  /** Valida los campos y devuelve los errores, o `null` si son válidos. */
  const validar = (): {
    name?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
  } | null => {
    const errors: {
      name?: string;
      email?: string;
      password?: string;
      confirmPassword?: string;
    } = {};

    const nameValidation = validateField("El nombre", name.value, 2);
    if (nameValidation) errors.name = nameValidation;

    const emailValidation = validateEmail(email.value);
    if (emailValidation) errors.email = emailValidation;

    const passwordValidation = validatePassword(password.value);
    if (passwordValidation) errors.password = passwordValidation;

    const confirmPasswordValidation = validateConfirmPassword(
      password.value,
      confirmPassword.value,
    );
    if (confirmPasswordValidation)
      errors.confirmPassword = confirmPasswordValidation;

    return Object.keys(errors).length > 0 ? errors : null;
  };

  const handleNameBlur = () => {
    setNameError(validateField("El nombre", name.value, 2) || "");
  };

  const handleEmailBlur = () => {
    setEmailError(validateEmail(email.value) || "");
  };

  const handlePasswordBlur = () => {
    setPasswordError(validatePassword(password.value) || "");
  };

  const handleConfirmPasswordBlur = () => {
    setConfirmPasswordError(
      validateConfirmPassword(password.value, confirmPassword.value) || "",
    );
  };

  /** Valida los datos, crea la cuenta e inicia sesión; informa si el email ya está registrado. */
  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    // VALIDAR formulario
    const errorValidacion = validar();
    if (errorValidacion) {
      setNameError(errorValidacion.name || "");
      setEmailError(errorValidacion.email || "");
      setPasswordError(errorValidacion.password || "");
      setConfirmPasswordError(errorValidacion.confirmPassword || "");
      return;
    }

    // Limpiar errores si la validación pasa
    setNameError("");
    setEmailError("");
    setPasswordError("");
    setConfirmPasswordError("");
    clearError();

    // ACTIVAR loading
    setLoading(true);

    try {
      // Preparar datos del usuario
      const userData: ICreateUser = {
        name: name.value,
        email: email.value,
        password: password.value,
      };

      const { emailSent } = await userService.createUser(userData);

      const authResponse = await userService.login({
        email: email.value,
        password: password.value,
      });
      authLogin(authResponse.user);
      navigate(emailSent ? "/" : "/verify-email-pending", { replace: true });
    
    } catch (err: unknown) {
      console.error("Error en registro:", err);
      const data = (err as AxiosError | undefined)?.response?.data;
      if (isConflictResponse(data) && data.meta?.conflict.field === "email") {
        setError(true);
        setErrorMessage(
          "Este email ya tiene una cuenta. ¿Querés iniciar sesión?",
        );
      } else {
        handleError(err);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="min-h-screen flex flex-col bg-secondary">
      {loading && <Loading />}

      <TramaHeader />

      <div className="relative flex-1 px-8 pt-6 pb-10 flex flex-col">
        <div className="mb-6 text-center">
          <h1 className="text-3xl font-heading font-bold text-neutral mb-2">
            Crear Cuenta
          </h1>
          <p className="text-neutral font-bold text-sm">
            Ingresá tus datos para registrarte
          </p>
        </div>

        <form onSubmit={onSubmit} className="space-y-4" method="post">
          <RequiredFieldsNote darkMode />
          <Input
            {...name}
            id="name"
            name="name"
            label="¿Cómo te gustaría que te llamemos?"
            placeholder="José"
            required
            autoComplete="given-name"
            maxLength={USER_NAME_MAX_LENGTH}
            helperText={`Máximo ${USER_NAME_MAX_LENGTH} caracteres`}
            disabled={loading}
            error={nameError}
            onBlur={handleNameBlur}
            darkMode
          />

          <Input
            {...email}
            id="email"
            name="email"
            label="Correo electrónico"
            placeholder="tuemail@email.com"
            required
            autoComplete="username email"
            disabled={loading}
            error={emailError}
            onBlur={handleEmailBlur}
            darkMode
          />

          <Input
            {...password}
            id="password"
            name="password"
            label="Contraseña"
            placeholder="**********"
            required
            autoComplete="new-password"
            disabled={loading}
            error={passwordError}
            onBlur={handlePasswordBlur}
            helperText="Mínimo 6 caracteres"
            darkMode
          />

          <Input
            {...confirmPassword}
            id="confirm_password"
            name="confirm_password"
            label="Confirmar Contraseña"
            placeholder="**********"
            required
            autoComplete="new-password"
            disabled={loading}
            error={confirmPasswordError}
            onBlur={handleConfirmPasswordBlur}
            darkMode
          />

          {error &&
            !nameError &&
            !emailError &&
            !passwordError &&
            !confirmPasswordError && (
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
            {loading ? "Creando cuenta" : "Crear Cuenta"}
          </Button>

          <div className="text-center mt-4">
            <p className="text-neutral font-bold text-sm">
              ¿Ya tenés una cuenta?{" "}
              <Link
                to="/login"
                className="text-primary text-sm font-bold transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary/50 rounded px-1"
              >
                Iniciá sesión aquí
              </Link>
            </p>
          </div>
        </form>
      </div>
    </section>
  );
}
