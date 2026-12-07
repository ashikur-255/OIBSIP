import { BrowserRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from '@/store';
import { SocketProvider, ThemeProvider, ToastProvider } from '@/context';
import { AppRoutes } from '@/routes';

export function App() {
  return (
    <Provider store={store}>
      <ThemeProvider>
        <ToastProvider>
          <SocketProvider>
            <BrowserRouter>
              <AppRoutes />
            </BrowserRouter>
          </SocketProvider>
        </ToastProvider>
      </ThemeProvider>
    </Provider>
  );
}

export default App;
