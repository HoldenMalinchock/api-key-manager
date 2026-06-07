import { useEffect, useState } from "preact/hooks";

const MoonIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="currentColor"
    class="w-5 h-5"
  >
    <path d="M21.64 15.95c-.18-.8-.46-1.55-.82-2.25a6.009 6.009 0 0 0-6.82-3.9 6.781 6.781 0 0 0-3.4 2.45 4.265 4.265 0 0 1-.64-1.6 5.4 5.4 0 0 1 7.6-5.6 5.581 5.581 0 0 1 1.6 3.68c0 .92-.23 1.78-.64 2.54a2.857 2.857 0 0 1-.79-.03 5.404 5.404 0 0 0-5.84 5.86c0 1.62.7 3.08 1.82 4.07a5.514 5.514 0 0 0 8.33-5.15z" />
  </svg>
);

const SunIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
    class="w-5 h-5"
  >
    <circle cx="12" cy="12" r="5" />
    <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
  </svg>
);

export default function ThemeToggle() {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains("dark"));
  }, []);

  const toggleTheme = () => {
    const html = document.documentElement;
    const newIsDark = !isDark;
    html.classList.toggle("dark", newIsDark);
    localStorage.setItem("theme", newIsDark ? "dark" : "light");
    setIsDark(newIsDark);
  };

  return (
    <button
      type="button"
      onClick={toggleTheme}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      class="p-2 rounded-lg bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-yellow-300 hover:bg-gray-300 dark:hover:bg-gray-600 transition"
    >
      {isDark ? <SunIcon /> : <MoonIcon />}
    </button>
  );
}
