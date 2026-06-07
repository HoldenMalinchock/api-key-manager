import { page } from "fresh";
import { define } from "../utils.ts";
import { getAllKeys, getExpiringKeys } from "../utils/db.ts";
import Dashboard from "../islands/Dashboard.tsx";
import ThemeToggle from "../islands/ThemeToggle.tsx";

export const handler = define.handlers({
  async GET() {
    const [keys, expiringKeys] = await Promise.all([
      getAllKeys(),
      getExpiringKeys(7),
    ]);
    return page({ keys, expiringKeys });
  },
});

export default define.page<typeof handler>(function Home({ data }) {
  return (
    <div class="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors">
      <header class="bg-white dark:bg-gray-800 shadow border-b border-gray-200 dark:border-gray-700">
        <div class="max-w-7xl mx-auto px-4 py-6 flex justify-between items-start">
          <div>
            <h1 class="text-3xl font-bold text-gray-900 dark:text-white">
              API Key Manager
            </h1>
            <p class="text-gray-600 dark:text-gray-400 text-sm mt-1">
              Track and manage API key expirations
            </p>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main class="max-w-7xl mx-auto px-4 py-8">
        {data.expiringKeys.length > 0 && (
          <div class="mb-8 bg-yellow-50 dark:bg-yellow-900/20 border-l-4 border-yellow-400 p-4 rounded">
            <h2 class="text-lg font-semibold text-red-600 dark:text-red-400 mb-3">
              ⚠️ {data.expiringKeys.length} keys expiring soon
            </h2>
            <div class="space-y-2">
              {data.expiringKeys.map((key) => (
                <div key={key.id} class="text-gray-700 dark:text-gray-300">
                  <div class="font-semibold">{key.serviceName}</div>
                  <div class="text-sm opacity-90">
                    Expires: {new Date(key.expirationDate).toDateString()}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <Dashboard initialKeys={data.keys} />
      </main>
    </div>
  );
});
