import { useAuth } from "../hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { useState } from "react";

type FieldErrors = { name?: string; email?: string; password?: string };

function RegisterForm() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [busy, setBusy] = useState(false);

  const validate = (): boolean => {
    const e: FieldErrors = {};
    if (name.trim().length < 2) e.name = "Минимум 2 символа";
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
      await register(name.trim(), email.trim(), password);
      navigate("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Неизвестная ошибка");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-group">
        <label htmlFor="reg-name">Имя</label>
        <input
          id="reg-name"
          className="form-input"
          required
          type="text"
          value={name}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
            setName(e.target.value);
            setError("");
          }}
        />
        {errors.name && <p className="form-hint">{errors.name}</p>}
      </div>
      <div className="form-group">
        <label htmlFor="reg-email">Почта</label>
        <input
          id="reg-email"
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
        <label htmlFor="reg-password">Пароль</label>
        <input
          id="reg-password"
          className="form-input"
          required
          type="password"
          value={password}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
            setPassword(e.target.value);
            setError("");
          }}
        />
        {errors.password && <p className="form-hint">{errors.password}</p>}
      </div>
      <p className="form-error">{error}</p>
      <button className="btn btn-primary" type="submit" disabled={busy}>
        Зарегистрироваться
      </button>
    </form>
  );
}

export default RegisterForm;
