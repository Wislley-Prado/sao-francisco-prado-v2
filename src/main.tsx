import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import ErrorBoundary from '@/components/ErrorBoundary'
import { initGlobalErrorHandlers } from '@/lib/globalErrorHandler'
import { initWebMcpTools } from '@/lib/webMcp'
import './index.css'
import './i18n'

// Inicializar captura de erros globais (window.onerror e window.onunhandledrejection)
initGlobalErrorHandlers();
// Expor ferramentas WebMCP para agentes de IA no navegador
initWebMcpTools();

createRoot(document.getElementById("root")!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);

