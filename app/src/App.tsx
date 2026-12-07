import { Route, Routes } from 'react-router-dom';
import KitPreview from './pages/KitPreview';
import KitPublicPreview from './pages/KitPublicPreview';

function Placeholder() {
  return <p style={{ padding: 20 }}>Bank Studio · Luminos</p>;
}

export default function App() {
  return (
    <Routes>
      <Route path="/__kit" element={<KitPreview />} />
      <Route path="/__kit/public" element={<KitPublicPreview />} />
      <Route path="*" element={<Placeholder />} />
    </Routes>
  );
}
