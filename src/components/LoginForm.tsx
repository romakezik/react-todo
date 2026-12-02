import { useAuth } from "../hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { useState } from "react";

const DEMO_EMAIL = "demo@todo.app";
const DEMO_PASSWORD = "demo1234";

type FieldErrors = { email?: string; password?: string };

function LoginForm() {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [busy, setBusy] = useState(false);
  const [demoBusy, setDemoBusy] = useState(false);

  const validate = (): boolean => {
    const e: FieldErrors = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
      e.email = "Введите корректную почту";
    if (password.length < 8) e.password = "Минимум 8 символов";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    if (!validate() || busy) return;
    setBusy(true);
    try {
      await login(email.trim(), password);
      navigate("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Неизвестная ошибка");
    } finally {
      setBusy(false);
    }
  };

  const demoLogin = async () => {
    setError("");
    if (demoBusy) return;
    setDemoBusy(true);
    try {
      await login(DEMO_EMAIL, DEMO_PASSWORD);
      navigate("/");
    } catch {
      try {
        await register("Демо", DEMO_EMAIL, DEMO_PASSWORD);
        navigate("/");
      } catch (err) {
        setError(err instanceof Error ? err.message : "Неизвестная ошибка");
      }
    } finally {
      setDemoBusy(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-group">
        <label htmlFor="login-email">Почта</label>
        <input
          id="login-email"
          className="form-input"
          required
          type="email"
          value={email}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
            setEmail(e.target.value);
            setError("");
          }}
        />
        {errors.email && <p className="form-hint">{errors.email}</p>}
      </div>
      <div className="form-group">
        <label htmlFor="login-password">Пароль</label>
        <input
          id="login-password"
          className="form-input"
          required
          type="password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            setError("");
          }}
        />
        {errors.password && <p className="form-hint">{errors.password}</p>}
      </div>
      <p className="form-error">{error}</p>
      <button className="btn btn-primary" type="submit" disabled={busy}>
        Войти
      </button>
      <div className="demo-separator">или</div>
      <button
        className="btn btn-outline"
        type="button"
        onClick={demoLogin}
        disabled={demoBusy}
      >
        {demoBusy ? "Входим…" : "Демо-вход"}
      </button>
    </form>
  );
}

export default LoginForm;
