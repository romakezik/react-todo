import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import LoginForm from "./LoginForm";
import { AuthContext } from "../hooks/useAuth";
import type { AuthContextValue } from "../types/types";

const login = vi.fn();
const register = vi.fn();

function renderForm() {
  const mockAuth: AuthContextValue = {
    user: null,
    loading: false,
    login,
    register,
    logout: vi.fn(),
    deleteProfile: vi.fn(),
  };
  return render(
    <MemoryRouter>
      <AuthContext.Provider value={mockAuth}>
        <LoginForm />
      </AuthContext.Provider>
    </MemoryRouter>,
  );
}

describe("LoginForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("Демо-вход логинится под демо-аккаунтом", async () => {
    login.mockResolvedValueOnce(undefined);
    renderForm();

    await act(async () => {
      fireEvent.click(screen.getByText("Демо-вход"));
    });

    expect(login).toHaveBeenCalledWith("demo@todo.app", "demo1234");
    expect(register).not.toHaveBeenCalled();
  });

  it("Демо-вход создаёт аккаунт, если его ещё нет", async () => {
    login.mockRejectedValueOnce(new Error("401"));
    register.mockResolvedValueOnce(undefined);
    renderForm();

    await act(async () => {
      fireEvent.click(screen.getByText("Демо-вход"));
    });

    expect(login).toHaveBeenCalledWith("demo@todo.app", "demo1234");
    expect(register).toHaveBeenCalledWith("Демо", "demo@todo.app", "demo1234");
  });

  it("не отправляет форму с коротким паролем", async () => {
    renderForm();

    fireEvent.change(screen.getByLabelText("Почта"), {
      target: { value: "user@mail.com" },
    });
    fireEvent.change(screen.getByLabelText("Пароль"), {
      target: { value: "123" },
    });
    await act(async () => {
      fireEvent.click(screen.getByText("Войти"));
    });

    expect(screen.getByText("Минимум 8 символов")).toBeInTheDocument();
    expect(login).not.toHaveBeenCalled();
  });
});
