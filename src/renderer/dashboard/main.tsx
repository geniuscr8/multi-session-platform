import { render } from 'preact';
import { useEffect, useState } from 'preact/hooks';

function App() {
  const [version, setVersion] = useState<string>('');

  useEffect(() => {
    let cancelled = false;
    void window.api.app.getVersion().then((result) => {
      if (!cancelled) {
        setVersion(result.ok ? result.data.version : 'unknown');
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main>
      <h1>Multi-Session Platform</h1>
      <p>{version !== '' ? `Version ${version}` : 'Loading…'}</p>
    </main>
  );
}

const root = document.getElementById('root');
if (root !== null) {
  render(<App />, root);
}
