import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./pages/Home";
import Materi from "./pages/Materi";
import MateriDetail from "./pages/MateriDetail";
import Video from "./pages/Video";
import Profil from "./pages/Profil";
import Admin from "./pages/Admin";
import Login from "./pages/Login";
import EtikaPrivasi from "./pages/EtikaPrivasi";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/materi" element={<Materi />} />
          <Route path="/materi/:slug" element={<MateriDetail />} />
          <Route path="/video" element={<Video />} />
          <Route
            path="/profil"
            element={
              <ProtectedRoute>
                <Profil />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute roles={["admin", "penyuluh"]}>
                <Admin />
              </ProtectedRoute>
            }
          />
          <Route path="/login" element={<Login />} />
          <Route path="/etika-privasi" element={<EtikaPrivasi />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
