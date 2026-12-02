import useTodos from "../hooks/useTodos";
import { useAuth } from "../hooks/useAuth";
import { useState, useRef } from "react";
import TextareaAutosize from "react-textarea-autosize";
import ChatPanel from "../components/ChatPanel";

function Home() {
  const { user } = useAuth();
  const {
    todos,
    loading,
    error,
    actionError,
    pendingId,
    addTodo,
    toggleTodo,
    deleteTodo,
    editTodo,
    moveTodo,
    clearCompleted,
  } = useTodos();

  const [text, setText] = useState("");
  const [filter, setFilter] = useState<"all" | "active" | "completed">("all");
  const [query, setQuery] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [dragId, setDragId] = useState<string | null>(null);
  const [overId, setOverId] = useState<string | null>(null);
  const [chatOpen, setChatOpen] = useState(false);
  const escapeRef = useRef(false);

  const q = query.trim().toLowerCase();
  const filteredTodos =
    filter === "all"
      ? todos
      : filter === "active"
        ? todos.filter((t) => !t.completed)
        : todos.filter((t) => t.completed);
  const visibleTodos = q
    ? filteredTodos.filter((t) => t.text.toLowerCase().includes(q))
    : filteredTodos;

  const total = todos.length;
  const completed = todos.filter((t) => t.completed).length;
  const remaining = total - completed;

  return (
    <div className={`container${chatOpen ? " chat-open" : ""}`}>
      <section className="todo-main">
        <h1 className="page-title">Ваши задачи</h1>

        <form
          className="add-form"
          onSubmit={(e) => {
            e.preventDefault();
            addTodo(text);
            setText("");
          }}
        >
          <input
            className="add-input"
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            required
            placeholder="Что нужно сделать?"
            aria-label="Новая задача"
          />
          <button
            className="btn btn-primary"
            type="submit"
            disabled={pendingId !== null || !text.trim()}
          >
            Добавить
          </button>
        </form>

        <div className="filters-wrapper">
          <div className="filter-group">
            <button
              type="button"
              className={`filter-btn ${filter === "all" ? "active" : ""}`}
              onClick={() => setFilter("all")}
            >
              Все
              <span className="filter-count">{total}</span>
            </button>
            <button
              type="button"
              className={`filter-btn ${filter === "active" ? "active" : ""}`}
              onClick={() => setFilter("active")}
            >
              Активные
              <span className="filter-count">{remaining}</span>
            </button>
            <button
              type="button"
              className={`filter-btn ${filter === "completed" ? "active" : ""}`}
              onClick={() => setFilter("completed")}
            >
              Выполненные
              <span className="filter-count">{completed}</span>
            </button>
          </div>
          <input
            className="search-input"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Поиск задач"
            aria-label="Поиск задач"
          />
        </div>

        {actionError && (
          <div className="form-error">Не удалось сохранить: {actionError}</div>
        )}

        {loading ? (
          <div className="empty-message">Загружаем задачи…</div>
        ) : error ? (
          <div className="empty-message">Ошибка загрузки: {error}</div>
        ) : todos.length === 0 ? (
          <div className="empty-message">Пока ничего нет</div>
        ) : filteredTodos.length === 0 ? (
          <div className="empty-message">В этой категории пусто</div>
        ) : visibleTodos.length === 0 ? (
          <div className="empty-message">Ничего не найдено</div>
        ) : (
          <ul className="todo-list">
            {visibleTodos.map((todo) => (
              <li
                key={todo.id}
                draggable={editingId !== todo.id}
                onDragStart={(e) => {
                  setDragId(todo.id);
                  e.dataTransfer.effectAllowed = "move";
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  setOverId(todo.id);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  if (dragId && dragId !== todo.id) moveTodo(dragId, todo.id);
                  setDragId(null);
                  setOverId(null);
                }}
                onDragEnd={() => {
                  setDragId(null);
                  setOverId(null);
                }}
                className={`todo-item ${todo.completed ? "is-done" : ""} ${
                  dragId === todo.id ? "dragging" : ""
                } ${
                  overId === todo.id && dragId && dragId !== todo.id
                    ? "drag-over"
                    : ""
                }`}
              >
                <input
                  type="checkbox"
                  className="todo-checkbox"
                  checked={todo.completed}
                  onChange={() => toggleTodo(todo.id)}
                  disabled={pendingId !== null}
                  aria-label={
                    todo.completed ? "Вернуть задачу" : "Отметить задачу"
                  }
                />

                {editingId === todo.id ? (
                  <TextareaAutosize
                    autoFocus
                    className="todo-edit-input"
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    onBlur={() => {
                      if (escapeRef.current) {
                        escapeRef.current = false;
                      } else if (editText.trim()) {
                        editTodo(todo.id, editText);
                      }
                      setEditingId(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        e.currentTarget.blur();
                      }
                      if (e.key === "Escape") {
                        e.preventDefault();
                        escapeRef.current = true;
                        e.currentTarget.blur();
                      }
                    }}
                  />
                ) : (
                  <span
                    className="todo-text"
                    title="Двойной клик — редактировать"
                    onDoubleClick={() => {
                      if (editingId === todo.id) return;
                      setEditingId(todo.id);
                      setEditText(todo.text);
                    }}
                  >
                    {todo.text}
                  </span>
                )}

                <button
                  className="todo-delete"
                  onClick={() => deleteTodo(todo.id)}
                  disabled={pendingId !== null}
                  aria-label="Удалить задачу"
                  title="Удалить"
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        )}

        <div className="list-footer">
          <span className="todo-count">Осталось: {remaining}</span>
          {completed > 0 && (
            <button
              type="button"
              className="clear-completed"
              disabled={pendingId !== null}
              onClick={() => {
                if (
                  window.confirm(`Удалить выполненные задачи? (${completed})`)
                )
                  clearCompleted();
              }}
            >
              Удалить выполненные
            </button>
          )}
        </div>
      </section>

      <ChatPanel
        key={user?.id ?? "anon"}
        todos={todos}
        onAddTodo={addTodo}
        onToggleTodo={toggleTodo}
        onDeleteTodo={deleteTodo}
        onOpenChange={setChatOpen}
      />
    </div>
  );
}

export default Home;