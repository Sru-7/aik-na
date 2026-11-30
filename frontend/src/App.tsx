import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home        from './pages/Home';
import HospitalApp from './pages/HospitalApp';
import EmailApp    from './pages/EmailApp';
import Layout      from './components/Layout';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index          element={<Home />} />
          <Route path="hospital" element={<HospitalApp />} />
          <Route path="email"    element={<EmailApp />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
